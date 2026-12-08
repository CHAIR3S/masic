import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** Fecha de la última revisión del contenido. Actualízala al cambiar textos o proyectos. */
const LAST_UPDATE = "2026-12-08";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${site.url}/`,
      lastModified: LAST_UPDATE,
      changeFrequency: "monthly",
      priority: 1,
      images: [`${site.url}/opengraph-image.jpg`],
    },
  ];
}
