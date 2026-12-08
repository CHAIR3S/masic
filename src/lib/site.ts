/**
 * Datos públicos de Masic.
 *
 * Los canales de contacto solo se muestran si están configurados en las
 * variables de entorno (ver .env.example). Nunca se inventan.
 */

const clean = (v?: string) => (v ?? "").trim();

export const site = {
  name: "Masic",
  url: clean(process.env.NEXT_PUBLIC_SITE_URL) ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  /** <title>: la categoría primero, la marca al final (≤ 60 caracteres). */
  title: "Desarrollo de software a medida en España | Masic",
  /** Título para redes sociales: más descriptivo. */
  shareTitle: "Masic — Webs, sistemas de gestión y automatizaciones con IA a medida",
  /** Meta description (~155 caracteres). */
  description:
    "Estudio de software a medida en España: webs que consiguen clientes, sistemas de gestión y automatizaciones con IA. Haz el diagnóstico gratis, sin dar datos.",
  /** Descripción larga para datos estructurados y llms.txt. */
  summary:
    "Masic es un estudio de desarrollo de software a medida en España. Diseña y desarrolla landing pages y webs de empresa, sistemas de gestión (inventario, ventas, citas y clientes) y automatizaciones con inteligencia artificial a partir de cómo trabaja cada negocio, sin paquetes cerrados.",
  locale: "es_ES",
  lang: "es-ES",
  themeColor: "#070d1d",
  contact: {
    /** Correo público de contacto, p. ej. hola@tudominio.es */
    email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
    /** Número de WhatsApp en formato internacional sin "+" ni espacios, p. ej. 34600000000 */
    whatsapp: clean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER).replace(/[^\d]/g, ""),
  },
} as const;

export function whatsappLink(text: string) {
  if (!site.contact.whatsapp) return null;
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const projects = [
  {
    id: "aldeco",
    name: "Aldeco",
    url: "https://aldeco-landing-page.vercel.app/",
    host: "aldeco-landing-page.vercel.app",
  },
  {
    id: "retrosense",
    name: "RetroSense",
    url: "https://retrosense-landing-page.vercel.app/",
    host: "retrosense-landing-page.vercel.app",
  },
] as const;
