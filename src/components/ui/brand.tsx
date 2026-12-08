import { useId, type SVGProps } from "react";
import { LOGO_VIEWBOX, MARK_SHAPES, MARK_VIEWBOX, WORD_PATH, WORD_VIEWBOX } from "./brand-paths";

/**
 * Logotipo de Masic en vectores (sin dependencia de fuentes ni de imágenes).
 * La "M" son dos trazos plegados: el primero en azul claro con su pierna en
 * sombra, el segundo en degradado de azul a violeta, que es la paleta de toda la web.
 */

function useGradientIds() {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (key: string) => `masic${raw}${key}`;
}

function MarkShapes({ ids, mono }: { ids: (k: string) => string; mono?: boolean }) {
  return (
    <>
      {mono ? null : (
        <defs>
          {MARK_SHAPES.map((m) => (
            <linearGradient
              key={m.key}
              id={ids(m.key)}
              gradientUnits="userSpaceOnUse"
              x1={m.grad.x1}
              y1={m.grad.y1}
              x2={m.grad.x2}
              y2={m.grad.y2}
            >
              {m.grad.stops.map(([o, c]) => (
                <stop key={o} offset={o} stopColor={c} />
              ))}
            </linearGradient>
          ))}
        </defs>
      )}
      {MARK_SHAPES.map((m) => (
        <path key={m.key} d={m.d} fill={mono ? "currentColor" : `url(#${ids(m.key)})`} />
      ))}
    </>
  );
}

type LogoProps = SVGProps<SVGSVGElement> & { title?: string };

/** Marca + logotipo. El texto toma `currentColor` (blanco en la web). */
export function Logo({ title = "Masic", ...rest }: LogoProps) {
  const ids = useGradientIds();
  return (
    <svg viewBox={LOGO_VIEWBOX} role="img" aria-label={title} {...rest}>
      <MarkShapes ids={ids} />
      <path fill="currentColor" fillRule="evenodd" d={WORD_PATH} />
    </svg>
  );
}

/** Solo el logotipo "Masic". */
export function Wordmark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox={WORD_VIEWBOX} aria-hidden="true" {...props}>
      <path fill="currentColor" fillRule="evenodd" d={WORD_PATH} />
    </svg>
  );
}

/** El símbolo: la "M" de dos trazos. `mono` lo pinta con currentColor. */
export function Mark({ mono, ...props }: SVGProps<SVGSVGElement> & { mono?: boolean }) {
  const ids = useGradientIds();
  return (
    <svg viewBox={MARK_VIEWBOX} aria-hidden="true" {...props}>
      <MarkShapes ids={ids} mono={mono} />
    </svg>
  );
}
