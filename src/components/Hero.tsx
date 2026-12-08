"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { FrameSequence, type Frame } from "@/lib/frames";
import { SplitWords } from "./ui/SplitWords";
import { LinkButton, ArrowDown } from "./ui/Button";
import { Mark } from "./ui/brand";
import s from "./Hero.module.css";

const SETS = {
  desktop: { dir: "/hero/d/", count: 310, w: 1440, h: 810 },
  mobile: { dir: "/hero/m/", count: 186, w: 640, h: 640 },
} as const;

/** Con ahorro de datos o conexión lenta se descarga uno de cada dos fotogramas. */
function frameStep(): 1 | 2 {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return c && (c.saveData || /(^|-)2g$|^3g$/.test(c.effectiveType ?? "")) ? 2 : 1;
}

/** Desplazamiento horizontal del rostro (en fracción del ancho) en el primer capítulo. */
const OX_START = 0.16;

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const canvas = el.querySelector<HTMLCanvasElement>("canvas")!;
      const poster = el.querySelector<HTMLImageElement>(`.${s.poster}`)!;
      const ctx = canvas.getContext("2d", { alpha: true })!;
      const reduce = prefersReducedMotion();
      const isMobile = window.matchMedia("(max-width: 767px)").matches;
      const set = isMobile ? SETS.mobile : SETS.desktop;

      if (reduce) {
        el.dataset.static = "true";
        return;
      }

      const state = { frame: 0, ox: isMobile ? 0 : OX_START, scale: 1, drawn: -1 };
      let cw = 0;
      let ch = 0;
      let raf = 0;
      let painted = "";

      const seq = new FrameSequence(
        set.dir,
        set.count,
        (i) => {
          // Si llega un fotograma más cercano al solicitado, redibuja.
          if (state.drawn < 0 || Math.abs(i - state.frame) < Math.abs(state.drawn - state.frame)) schedule();
        },
        frameStep(),
      );

      /** Ancho en px CSS al que se pinta el rostro (escala 1). */
      function coverWidth() {
        return isMobile ? Math.max(cw * 1.55, ch * 0.68) : set.w * Math.max(cw / set.w, ch / set.h);
      }

      function resize() {
        cw = canvas.clientWidth;
        ch = canvas.clientHeight;
        // El lienzo nunca tiene más píxeles que el propio vídeo: en pantallas retina
        // pintar a 2x no añade detalle y multiplica el trabajo por cuatro.
        const density = set.w / Math.max(1, coverWidth());
        const dpr = Math.max(0.6, Math.min(window.devicePixelRatio || 1, 2, density));
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        state.drawn = -1;
        painted = "";
        draw();
      }

      function rectFor(img: ImageBitmap) {
        const iw = img.width;
        const ih = img.height;
        let dw: number, dh: number, dx: number, dy: number;
        if (isMobile) {
          const side = coverWidth() * state.scale;
          dw = side;
          dh = side * (ih / iw);
          dx = (cw - dw) / 2;
          dy = ch * 0.38 - dh * 0.42;
        } else {
          const k = Math.max(cw / iw, ch / ih) * state.scale;
          dw = iw * k;
          dh = ih * k;
          dx = (cw - dw) / 2 + state.ox * cw;
          dy = (ch - dh) / 2;
        }
        return { dx, dy, dw, dh };
      }

      function draw() {
        raf = 0;
        seq.seek(state.frame);
        const f: Frame | null = seq.nearest(state.frame);
        if (!f) return;
        // Solo se pinta si cambia algo visible (el scrub interpola muchos valores intermedios).
        const key = `${f.index}|${state.ox.toFixed(4)}|${state.scale.toFixed(4)}`;
        if (key === painted) return;
        painted = key;
        const { dx, dy, dw, dh } = rectFor(f.bitmap);
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(f.bitmap, dx, dy, dw, dh);
        state.drawn = f.index;
        if (poster.style.opacity !== "0" && state.frame > 0.6) poster.style.opacity = "0";
      }

      function schedule() {
        if (!raf) raf = requestAnimationFrame(draw);
      }

      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      // Los fotogramas esperan a que la página haya cargado (el póster ya cubre el
      // primer pantallazo), o empiezan antes si el visitante hace scroll.
      const begin = () => seq.start();
      const idle = (cb: () => void) =>
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(cb, { timeout: 1500 })
          : window.setTimeout(cb, 300);
      const onLoad = () => idle(begin);
      if (document.readyState === "complete") onLoad();
      else window.addEventListener("load", onLoad, { once: true });
      window.addEventListener("scroll", begin, { once: true, passive: true });

      // --- Coreografía: una sola línea de tiempo ligada al scroll ---
      const q = gsap.utils.selector(el);
      const ch1Words = q(`.${s.ch1} .wi`);
      const ch1Rest = q(`.${s.ch1} [data-fade]`);
      const ch2Words = q(`.${s.ch2} .wi`);
      const ch2Rest = q(`.${s.ch2} [data-fade]`);
      const ch3Lines = q(`.${s.line}`);

      gsap.set(ch2Words, { yPercent: 112 });
      gsap.set(ch2Rest, { autoAlpha: 0, y: 24 });
      ch3Lines.forEach((line) => {
        gsap.set(line.querySelectorAll(".wi"), { yPercent: 112 });
        gsap.set(line.querySelectorAll("[data-fade]"), { autoAlpha: 0, y: 18 });
      });
      // Los capítulos 2 y 3 están ocultos por CSS hasta que GSAP ha fijado su estado inicial.
      el.dataset.anim = "on";

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });

      // Rostro y cámara
      tl.to(state, { frame: set.count - 1, duration: 0.88, onUpdate: schedule }, 0);
      if (!isMobile) {
        tl.to(state, { ox: 0.19, duration: 0.3, ease: "sine.inOut", onUpdate: schedule }, 0.1);
        tl.to(state, { ox: 0, duration: 0.16, ease: "power2.inOut", onUpdate: schedule }, 0.46);
      }
      tl.to(state, { scale: 1.12, duration: 0.2, ease: "power1.in", onUpdate: schedule }, 0.8);

      // Luz de la marca: crece con el relato
      tl.fromTo(q(`.${s.light}`), { opacity: 0.5 }, { opacity: 0.8, duration: 0.3 }, 0.1);
      tl.to(q(`.${s.light}`), { opacity: 1, duration: 0.2 }, 0.5);
      tl.to(q(`.${s.cue}`), { autoAlpha: 0, duration: 0.03 }, 0.005);

      // Capítulo 1 sale
      tl.to(ch1Words, { yPercent: -112, stagger: 0.0035, duration: 0.05, ease: "power2.in" }, 0.06);
      tl.to(ch1Rest, { autoAlpha: 0, y: -20, duration: 0.05, ease: "power2.in" }, 0.06);

      // Capítulo 2: el rostro gira de perfil y "mira" el mensaje
      tl.to(ch2Words, { yPercent: 0, stagger: 0.004, duration: 0.07, ease: "power3.out" }, 0.19);
      tl.to(ch2Rest, { autoAlpha: 1, y: 0, duration: 0.06, ease: "power3.out" }, 0.25);
      tl.to(ch2Words, { yPercent: -112, stagger: 0.003, duration: 0.05, ease: "power2.in" }, 0.42);
      tl.to(ch2Rest, { autoAlpha: 0, y: -20, duration: 0.05, ease: "power2.in" }, 0.42);

      // Capítulo 3: de espaldas, las partículas orbitan y aparecen las tres áreas
      ch3Lines.forEach((line, i) => {
        const at = 0.52 + i * 0.065;
        tl.to(line.querySelectorAll(".wi"), { yPercent: 0, stagger: 0.004, duration: 0.06, ease: "power3.out" }, at);
        tl.to(line.querySelectorAll("[data-fade]"), { autoAlpha: 1, y: 0, duration: 0.05, ease: "power3.out" }, at + 0.03);
      });
      tl.to(ch3Lines, { autoAlpha: 0, y: -30, stagger: 0.012, duration: 0.06, ease: "power2.in" }, 0.8);

      // Salida: el rostro se disuelve en la luz violeta que da paso a la siguiente sección
      tl.to(q(`.${s.canvasWrap}`), { opacity: 0.18, duration: 0.12, ease: "power1.in" }, 0.86);
      tl.fromTo(q(`.${s.flood}`), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.14, ease: "power2.out" }, 0.84);
      tl.fromTo(q(`.${s.rail} i`), { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0);
      tl.fromTo(q(`.${s.railTrack}`), { yPercent: 0 }, { yPercent: 100, duration: 1 }, 0);

      // La luz ambiental solo se anima mientras el hero está en pantalla
      const lightTrigger = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => el.classList.toggle(s.paused, !self.isActive),
      });

      return () => {
        window.removeEventListener("load", onLoad);
        window.removeEventListener("scroll", begin);
        seq.destroy();
        ro.disconnect();
        lightTrigger.kill();
        if (raf) cancelAnimationFrame(raf);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="inicio" className={s.hero} aria-labelledby="hero-title">
      <div className={s.stage}>
        <div className={s.light} aria-hidden="true">
          <span className={s.l1} />
          <span className={s.l2} />
          <span className={s.l3} />
        </div>
        <div className={s.canvasWrap} aria-hidden="true">
          <picture>
            <source media="(max-width: 767px)" srcSet="/hero/poster-m.webp" />
            <img className={s.poster} src="/hero/poster-d.webp" alt="" fetchPriority="high" decoding="async" />
          </picture>
          <canvas className={s.canvas} />
        </div>
        <div className={s.shade} aria-hidden="true" />
        <div className={s.flood} aria-hidden="true">
          <div className="grain" />
        </div>

        <div className={`wrap ${s.layer}`}>
          <div className={`${s.ch} ${s.ch1}`}>
            {/* El h1 incluye la categoría (desarrollo de software a medida en España) para buscadores y lectores de pantalla. */}
            <h1 id="hero-title" className={s.h1}>
              <span className={s.kicker} data-fade>
                <Mark className={s.kickerMark} />
                Desarrollo de software a medida en España
              </span>
              <span className="sr-only">. </span>
              <span className={`display ${s.title}`}>
                <SplitWords text="Software que empieza por entender tu negocio." />
              </span>
            </h1>
            <p className={`lead ${s.lead}`} data-fade>
              Diseñamos webs, sistemas de gestión y automatizaciones con IA a partir de cómo trabaja tu empresa de
              verdad. Sin paquetes cerrados.
            </p>
            <div className={s.ctas} data-fade>
              <LinkButton href="#diagnostico">Descubre qué necesita tu negocio</LinkButton>
              <LinkButton href="#proyectos" variant="ghost">
                Ver proyectos
              </LinkButton>
            </div>
          </div>

          <div className={`${s.ch} ${s.ch2}`}>
            <p className={`display ${s.big}`}>
              <SplitWords text="Antes de escribir una línea de código, miramos cómo trabajas." />
            </p>
            <p className={`lead ${s.ch2Lead}`} data-fade>
              Dónde se te escapan clientes, qué tareas se repiten cada día, qué información vive en cinco sitios
              distintos. Ahí empieza cada proyecto.
            </p>
          </div>

          <div className={`${s.ch} ${s.ch3}`}>
            <div className={`${s.line} ${s.lineA}`}>
              <p className={`display ${s.lineTitle}`}>
                <SplitWords text="Webs que consiguen clientes." />
              </p>
              <p className={s.lineText} data-fade>
                Para que quien te busca entienda lo que vales y te escriba.
              </p>
            </div>
            <div className={`${s.line} ${s.lineB}`}>
              <p className={`display ${s.lineTitle}`}>
                <SplitWords text="Sistemas que ordenan tu empresa." />
              </p>
              <p className={s.lineText} data-fade>
                Inventario, clientes, citas y ventas en un mismo sitio.
              </p>
            </div>
            <div className={`${s.line} ${s.lineC}`}>
              <p className={`display ${s.lineTitle}`}>
                <SplitWords text="Automatizaciones que trabajan por ti." />
              </p>
              <p className={s.lineText} data-fade>
                Atención, avisos y tareas repetitivas que se resuelven solas.
              </p>
            </div>
          </div>
        </div>

        <div className={s.cue} aria-hidden="true">
          <span>Desliza para girar</span>
          <ArrowDown className={s.cueIcon} />
        </div>
        <div className={s.rail} aria-hidden="true">
          <i />
          <span className={s.railTrack}>
            <Mark className={s.railMark} />
          </span>
        </div>
      </div>
    </section>
  );
}
