import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/brand";
import { LinkButton, ArrowRight } from "@/components/ui/Button";
import s from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="contenido" className={s.page}>
      <div className={`wrap ${s.inner}`}>
        <Link href="/" className={s.brand} aria-label="Masic, ir al inicio">
          <Logo className={s.logo} aria-hidden="true" />
        </Link>
        <p className={s.code} aria-hidden="true">
          404
        </p>
        <h1 className="h2">Esta página no existe.</h1>
        <p className="lead">Puede que el enlace esté mal escrito o que la página se haya movido.</p>
        <LinkButton href="/" icon={<ArrowRight />}>
          Volver al inicio
        </LinkButton>
      </div>
    </main>
  );
}
