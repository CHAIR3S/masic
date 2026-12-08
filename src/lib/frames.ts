/**
 * Secuencia de fotogramas del hero, pensada para que el scroll nunca se trabe.
 *
 * Descarga: los .webp comprimidos (~45 KB) se piden con prioridad baja y se
 * guardan como Blob. Primero los fotogramas clave (uno de cada 16), para que
 * el giro funcione casi de inmediato; después, el resto empezando por los más
 * cercanos a donde está el visitante.
 *
 * Decodificación: solo se mantienen como ImageBitmap (decodificados fuera del
 * hilo principal y listos para pintar) los fotogramas clave y una ventana
 * alrededor del fotograma actual, con más margen en la dirección del scroll.
 * Lo que sale de la ventana se libera. Así la memoria queda acotada (unas
 * decenas de mapas de bits, no 310 imágenes decodificadas) y drawImage nunca
 * tiene que decodificar mientras se hace scroll.
 */

const KEY_STRIDE = 16;
const AHEAD = 18;
const BEHIND = 8;
const MAX_DECODES = 3;
const MAX_FETCHES = 4;

type Fetched = 0 | 1 | 2; // 0 pendiente, 1 en curso, 2 listo (o fallido)

export type Frame = { index: number; bitmap: ImageBitmap };

export class FrameSequence {
  private readonly blobs: (Blob | null)[];
  private readonly bitmaps: (ImageBitmap | null)[];
  private readonly fetched: Fetched[];
  private readonly decoding = new Set<number>();
  private readonly ctrl = new AbortController();
  private fetching = 0;
  private center = 0;
  private direction = 1;
  private started = false;
  private dead = false;

  /**
   * @param step 1 descarga todos los fotogramas; 2 solo uno de cada dos (ahorro de datos).
   */
  constructor(
    private readonly dir: string,
    readonly count: number,
    private readonly onFrame: (index: number) => void,
    private readonly step: 1 | 2 = 1,
  ) {
    this.blobs = new Array(count).fill(null);
    this.bitmaps = new Array(count).fill(null);
    this.fetched = new Array(count).fill(0);
  }

  private src(i: number) {
    return `${this.dir}${String(i).padStart(3, "0")}.webp`;
  }

  private isKey(i: number) {
    return i % KEY_STRIDE === 0 || i === this.count - 1;
  }

  private loads(i: number) {
    return i % this.step === 0 || i === this.count - 1;
  }

  private window() {
    const ahead = this.direction > 0 ? AHEAD : BEHIND;
    const behind = this.direction > 0 ? BEHIND : AHEAD;
    return [this.center - behind, this.center + ahead] as const;
  }

  private wanted(i: number) {
    const [lo, hi] = this.window();
    return this.isKey(i) || (i >= lo && i <= hi);
  }

  start() {
    if (this.started || this.dead) return;
    this.started = true;
    for (let k = 0; k < MAX_FETCHES; k++) this.fetchNext();
  }

  /** Indica el fotograma que se está mostrando: la ventana de decodificación lo sigue. */
  seek(frame: number) {
    const c = Math.max(0, Math.min(this.count - 1, Math.round(frame)));
    if (c === this.center) return;
    this.direction = c > this.center ? 1 : -1;
    this.center = c;
    this.pump();
  }

  /** El siguiente fotograma a descargar: primero los clave, luego el más cercano al actual. */
  private pickFetch(): number {
    for (let i = 0; i < this.count; i += KEY_STRIDE) if (this.fetched[i] === 0) return i;
    const last = this.count - 1;
    if (this.fetched[last] === 0) return last;
    const d = this.direction;
    for (let r = 0; r < this.count; r++) {
      const a = this.center + r * d;
      if (a >= 0 && a < this.count && this.fetched[a] === 0 && this.loads(a)) return a;
      const b = this.center - r * d;
      if (r > 0 && b >= 0 && b < this.count && this.fetched[b] === 0 && this.loads(b)) return b;
    }
    return -1;
  }

  private fetchNext() {
    if (this.dead || this.fetching >= MAX_FETCHES) return;
    const i = this.pickFetch();
    if (i < 0) return;
    this.fetched[i] = 1;
    this.fetching++;
    const init: RequestInit & { priority?: "low" | "high" | "auto" } = {
      signal: this.ctrl.signal,
      priority: "low",
    };
    fetch(this.src(i), init)
      .then((r) => (r.ok ? r.blob() : null))
      .then((blob) => {
        if (this.dead) return;
        this.blobs[i] = blob;
        this.pump();
      })
      .catch(() => {})
      .finally(() => {
        this.fetched[i] = 2;
        this.fetching--;
        this.fetchNext();
      });
  }

  /** Libera lo que ha salido de la ventana y decodifica lo que falta, por cercanía. */
  private pump() {
    if (this.dead) return;
    const [lo, hi] = this.window();
    for (let i = 0; i < this.count; i++) {
      const b = this.bitmaps[i];
      if (b && !this.isKey(i) && (i < lo || i > hi)) {
        b.close();
        this.bitmaps[i] = null;
      }
    }
    if (this.decoding.size >= MAX_DECODES) return;

    const d = this.direction;
    const reach = Math.max(AHEAD, BEHIND);
    for (let r = 0; r <= reach && this.decoding.size < MAX_DECODES; r++) {
      const a = this.center + r * d;
      if (a <= hi && a >= lo) this.decode(a);
      const b = this.center - r * d;
      if (r > 0 && b >= lo && b <= hi) this.decode(b);
    }
    for (let i = 0; i < this.count && this.decoding.size < MAX_DECODES; i += KEY_STRIDE) this.decode(i);
    if (this.decoding.size < MAX_DECODES) this.decode(this.count - 1);
  }

  private decode(i: number) {
    if (i < 0 || i >= this.count || this.decoding.size >= MAX_DECODES) return;
    const blob = this.blobs[i];
    if (!blob || this.bitmaps[i] || this.decoding.has(i)) return;
    this.decoding.add(i);
    createImageBitmap(blob)
      .then((bmp) => {
        if (this.dead || !this.wanted(i)) {
          bmp.close();
          return;
        }
        this.bitmaps[i] = bmp;
        this.onFrame(i);
      })
      .catch(() => {
        this.blobs[i] = null;
      })
      .finally(() => {
        this.decoding.delete(i);
        this.pump();
      });
  }

  /** El fotograma decodificado más cercano a `i`. */
  nearest(i: number): Frame | null {
    const n = this.count;
    const t = Math.max(0, Math.min(n - 1, Math.round(i)));
    if (this.bitmaps[t]) return { index: t, bitmap: this.bitmaps[t] };
    for (let d = 1; d < n; d++) {
      const a = this.bitmaps[t - d];
      if (a) return { index: t - d, bitmap: a };
      const b = this.bitmaps[t + d];
      if (b) return { index: t + d, bitmap: b };
    }
    return null;
  }

  destroy() {
    this.dead = true;
    this.ctrl.abort();
    for (const b of this.bitmaps) b?.close();
    this.bitmaps.fill(null);
    this.blobs.fill(null);
  }
}
