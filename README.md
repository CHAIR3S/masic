# Masic · landing page

Web oficial de Masic, estudio de software a medida en España.
Next.js 16 (App Router) + TypeScript, GSAP/ScrollTrigger para las escenas ligadas al scroll y Lenis para el desplazamiento suave.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Configuración

Copia `.env.example` como `.env.local` y rellena lo que tengas. Nada se inventa:

| Variable | Qué activa |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL canónica, sitemap y Open Graph |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Correo visible en contacto y pie |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Botones de WhatsApp (contacto y resultado del diagnóstico) |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Envío real del formulario (`/api/contact`) |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Etiquetas de verificación de Google Search Console y Bing Webmaster Tools |

Sin las variables de Resend el formulario valida, pero al enviar dice claramente que no está conectado.

## Estructura

- `src/components/Hero.tsx` y `src/lib/frames.ts`: rostro 3D como secuencia de fotogramas en `<canvas>`, guiada por el scroll (`public/hero/d` escritorio 1440×810, `public/hero/m` móvil 640×640). Los fotogramas se descargan con prioridad baja cuando la página ya ha cargado (primero 1 de cada 16), y solo se mantienen decodificados como `ImageBitmap` los fotogramas clave y una ventana alrededor del actual. El lienzo nunca tiene más resolución que el vídeo. Con ahorro de datos se descarga uno de cada dos.
- `src/components/diagnosis/engine.ts`: lógica del diagnóstico (preguntas por rama, puntuación y recomendación). `Diagnosis.tsx` es la interfaz.
- `src/components/services/*`: las tres demostraciones de servicio (web que se transforma, panel de gestión interactivo, flujo de automatización).
- `src/components/Work.tsx`: proyectos publicados, con capturas reales en `public/work`.
- `src/app/api/contact/route.ts`: recepción del formulario (validación, campo trampa, límite por IP, envío por Resend).
- `src/components/ui/brand.tsx` y `brand-paths.ts`: logotipo de Masic vectorizado (marca con sus degradados y texto). Los mismos vectores están en `public/brand/`.
- `src/lib/faq.ts`: preguntas frecuentes; alimentan la sección visible y los datos estructurados `FAQPage`.

## SEO

- Metadatos en `src/app/layout.tsx` (título, descripción, canonical, Open Graph, Twitter, robots, verificación opcional).
- Datos estructurados JSON-LD en un único grafo: `Organization`, `WebSite`, `WebPage`, tres `Service`, los proyectos y `FAQPage`.
- `robots.ts`, `sitemap.ts` (actualiza `LAST_UPDATE` al cambiar contenidos), `manifest.ts`, iconos (`icon.svg`, `favicon.ico`, `apple-icon.png`, `public/icons`), imagen para redes (`opengraph-image.jpg` + texto alternativo) y `public/llms.txt` para asistentes de IA.
- Tras publicar: dar de alta el dominio en Google Search Console y Bing Webmaster Tools y enviar el sitemap (`/sitemap.xml`).

## Regenerar los fotogramas del hero

Se extrajeron del vídeo original en WebP (310 fotogramas en escritorio, 186 en móvil, recortados en cuadrado). Un ejemplo con ffmpeg:

```bash
ffmpeg -i rostro.mp4 -vf "fps=30,scale=1440:-2" -c:v libwebp -quality 72 -start_number 0 public/hero/d/%03d.webp
```

Los nombres empiezan en `000.webp`; si cambia el número de fotogramas, actualiza `count` en `Hero.tsx`.

## Pendiente antes de publicar

- Páginas de **aviso legal** (LSSI-CE) y **política de privacidad** (RGPD) con los datos de la empresa, enlazadas desde el pie y desde el aviso del formulario.
- Configurar las variables de contacto.
- La web no usa cookies propias ni de terceros, así que no necesita banner de cookies mientras siga así.
