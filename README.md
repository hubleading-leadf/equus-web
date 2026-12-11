# Equus Royal Collection – web

Web de equusroyalcollection.com, migrada desde Framer.

- **Framework:** [Astro](https://astro.build) (páginas estáticas, muy rápidas)
- **Panel de edición:** [Keystatic](https://keystatic.com) en `/keystatic` (propiedades, barcos, inversiones, destinos, agentes, blog, FAQ, datos de contacto)
- **Hosting:** Cloudflare (Workers + assets estáticos)
- **Formularios:** `/api/lead` → email por [Resend](https://resend.com) si se configuran los secretos

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm install` | Instala dependencias |
| `npm run dev` | Web en local (http://localhost:4321) |
| `npm run admin` | Web + panel en local, guardando en los archivos (http://localhost:4321/keystatic) |
| `npm run build` | Genera la web para Cloudflare en `dist/` |
| `npm run deploy` | Build + publicar en Cloudflare (requiere `wrangler login`) |

## Dónde está cada cosa

- `src/content/properties/*.yaml` – cada propiedad / barco / inversión
- `src/content/destinations/*.yaml` – destinos (Batumi, Paraguay, Dubai, Bali)
- `src/content/team/*.yaml` – agentes
- `src/content/settings/site.yaml` – teléfono, email, redes, licencia
- `src/content/settings/faq.yaml` – preguntas frecuentes
- `public/images`, `public/video` – fotos y vídeos

## Variables (secretos en Cloudflare)

- `RESEND_API_KEY`, `LEADS_TO_EMAIL` (y opcional `LEADS_FROM_EMAIL`) – para recibir los formularios por email.
- `PUBLIC_KEYSTATIC_GITHUB_REPO` (`usuario/repo`) + las claves de la GitHub App de Keystatic – para editar desde la web publicada.
