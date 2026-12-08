import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { faq } from "@/lib/faq";
import { projects, site } from "@/lib/site";
import "./globals.css";

/**
 * Archivo variable con eje de anchura: ancho expandido para los titulares (eco
 * del logotipo geométrico de Masic), ancho normal para leer y semicondensado
 * para los datos pequeños. Una sola familia, tres voces.
 */
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  keywords: [
    "desarrollo de software a medida",
    "software a medida España",
    "empresa de desarrollo web",
    "diseño de landing pages",
    "diseño web para empresas",
    "sistema de gestión a medida",
    "CRM a medida",
    "software de inventario",
    "sistema de reservas y citas",
    "automatización de procesos",
    "automatización con inteligencia artificial",
    "chatbot de WhatsApp para empresas",
    "Masic",
  ],
  alternates: { canonical: "/" },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: "/",
    siteName: site.name,
    title: site.shareTitle,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.shareTitle,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  appleWebApp: { title: site.name, statusBarStyle: "black-translucent" },
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "dark",
};

/* ---------- Datos estructurados (schema.org) ----------
   Un único grafo enlazado por @id: la organización, la web, esta página, los
   tres servicios, los proyectos publicados y las preguntas frecuentes visibles.
   Solo contiene datos que la página ya muestra; el correo solo si está configurado. */
const id = (frag: string) => `${site.url}/#${frag}`;

const services = [
  {
    key: "web",
    name: "Diseño y desarrollo de webs y landing pages",
    serviceType: "Desarrollo web",
    description:
      "Landing pages, webs de empresa y rediseños con diseño y animación propios, pensados para que quien te busca entienda lo que vales y te escriba.",
  },
  {
    key: "sistemas",
    name: "Sistemas de gestión a medida",
    serviceType: "Desarrollo de software a medida",
    description:
      "Inventario, ventas, citas y clientes conectados en un mismo sistema: cuando vendes, el stock se descuenta solo y el sistema avisa cuando falta algo.",
  },
  {
    key: "automatizacion",
    name: "Automatizaciones con inteligencia artificial",
    serviceType: "Automatización de procesos con IA",
    description:
      "La IA conectada con tus herramientas: entiende lo que te piden, lo apunta donde toca, hace la gestión y solo te avisa cuando hace falta una persona.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": id("organization"),
      name: site.name,
      url: site.url,
      logo: {
        "@type": "ImageObject",
        "@id": id("logo"),
        url: `${site.url}/icons/icon-512.png`,
        contentUrl: `${site.url}/icons/icon-512.png`,
        width: 512,
        height: 512,
        caption: site.name,
      },
      image: { "@id": id("logo") },
      description: site.summary,
      slogan: "Software que empieza por entender tu negocio.",
      areaServed: { "@type": "Country", name: "España" },
      knowsAbout: [
        "Desarrollo de software a medida",
        "Diseño web",
        "Landing pages",
        "Sistemas de gestión",
        "Automatización de procesos",
        "Inteligencia artificial",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Servicios de Masic",
        itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@id": id(`servicio-${s.key}`) } })),
      },
      ...(site.contact.email
        ? {
            email: site.contact.email,
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "customer service",
              email: site.contact.email,
              availableLanguage: ["es"],
              areaServed: "ES",
            },
          }
        : {}),
    },
    {
      "@type": "WebSite",
      "@id": id("website"),
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: site.lang,
      publisher: { "@id": id("organization") },
    },
    {
      "@type": "WebPage",
      "@id": id("webpage"),
      url: site.url,
      name: site.title,
      description: site.description,
      inLanguage: site.lang,
      isPartOf: { "@id": id("website") },
      about: { "@id": id("organization") },
      primaryImageOfPage: { "@type": "ImageObject", url: `${site.url}/opengraph-image.jpg`, width: 1200, height: 630 },
      mainEntity: { "@id": id("faq") },
    },
    ...services.map((s) => ({
      "@type": "Service",
      "@id": id(`servicio-${s.key}`),
      name: s.name,
      serviceType: s.serviceType,
      description: s.description,
      provider: { "@id": id("organization") },
      areaServed: { "@type": "Country", name: "España" },
      availableLanguage: "es",
    })),
    ...projects.map((p) => ({
      "@type": "WebSite",
      "@id": id(`proyecto-${p.id}`),
      name: p.name,
      url: p.url,
      creator: { "@id": id("organization") },
    })),
    {
      "@type": "FAQPage",
      "@id": id("faq"),
      inLanguage: site.lang,
      isPartOf: { "@id": id("webpage") },
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={site.lang} className={archivo.variable}>
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
