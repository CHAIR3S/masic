"use client";

import { goToContact } from "@/lib/contact-store";
import { faq } from "@/lib/faq";
import { Button, ArrowRight } from "./ui/Button";
import s from "./Faq.module.css";

/**
 * Preguntas frecuentes con <details>: funcionan sin JavaScript, se leen bien
 * con lector de pantalla y su texto está en el HTML que reciben los buscadores.
 */
export function Faq() {
  return (
    <section id="preguntas" className={s.faq} aria-labelledby="faq-title">
      <div className={`wrap ${s.grid}`}>
        <div className={s.side}>
          <h2 id="faq-title" className="h2">
            Preguntas frecuentes.
          </h2>
          <p className="lead">Lo que suelen preguntarnos antes de empezar un proyecto.</p>
          <Button variant="ghost" onClick={() => goToContact()} icon={<ArrowRight />}>
            Hacer otra pregunta
          </Button>
        </div>

        <div className={s.list}>
          {faq.map((item) => (
            <details key={item.q} className={s.item}>
              <summary className={s.q}>
                <h3 className={s.qText}>{item.q}</h3>
                <span className={s.icon} aria-hidden="true" />
              </summary>
              <p className={s.a}>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
