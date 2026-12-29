# Resumen de validación

## Lighthouse en el servidor de desarrollo (referencia)

Reportes que el usuario sacó el 17-12-2026 sobre `vercel dev` (`http://localhost:3000/docs/atomic-design`) con
Lighthouse 13.5.0. Los JSON originales (`ligthhouse-report.json` y `ligthhouse-report-mobile.json`, 2.5 MB) se
eliminaron del repositorio; aquí quedan sus valores.

**No representan al sitio publicado:** el servidor de desarrollo sirve módulos sin minificar ni empaquetar, más las
Vite DevTools. Sirvieron para encontrar lo que se corrigió después (ver «Qué se hizo con estos resultados»).

| | Escritorio | Móvil |
|---|---|---|
| Rendimiento | 57 | 55 |
| Accesibilidad | 100 | 100 |
| Buenas prácticas | 100 | 100 |
| SEO | 92 | 92 |
| Primer contenido pintado (FCP) | 3.6 s | 20.5 s |
| Contenido más grande pintado (LCP) | 6.8 s | 40.0 s |
| Tiempo total de bloqueo (TBT) | 0 ms | 30 ms |
| Desplazamiento de contenido (CLS) | 0 | 0 |
| Speed Index | 3.6 s | 20.5 s |
| Interactivo | 6.8 s | 40.0 s |
| Peso total | 7108 KiB en 72 peticiones | 7108 KiB en 72 peticiones |

Recursos más pesados (iguales en los dos):

| Recurso | Peso |
|---|---|
| `/node_modules/.vite/deps/lucide.js` (Lucide entero, 2.524 iconos) | 3848 KiB |
| `/__devtools/embedded.js` (Vite DevTools) | 886 KiB |
| `/node_modules/.vite/deps/axios.js` | 532 KiB |
| `/src/pages/atomic-design-page.js` | 268 KiB |

Auditorías fallidas: `first-contentful-paint`, `largest-contentful-paint`, `speed-index`, `interactive`,
`unminified-javascript`, `unused-css-rules`, `unused-javascript`, `total-byte-weight`, `valid-source-maps` y `robots-txt`.

### Qué se hizo con estos resultados

- **Lucide:** se importa icono a icono (`src/icons/lucide.js`). En desarrollo, el peso total pasó de 7.1 MB a 3.4 MB.
- **`robots-txt` (SEO 92):** `robots.txt` y `sitemap.xml` también se sirven en desarrollo. SEO pasó a 100.
- **El resto es propio del servidor de desarrollo** (sin minificar, sin empaquetar, DevTools) y no aplica al build.
- Con esos cambios, en `vercel dev`: escritorio 57 → 78 (LCP 6.8 → 4.0 s) y móvil 55 → 65.

## Lighthouse en producción (build)

Medido sobre `npm run build && npm run preview` (`http://localhost:4173`), que es lo que ve un visitante.

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| `/` (móvil y escritorio) | 100 | 100 | 100 | 100 |
| `/docs` (móvil y escritorio) | 100 | 100 | 100 | 100 |
| `/docs/atomic-design` (móvil y escritorio) | 100 | 100 | 100 | 100 |

- **LCP en móvil:** 0.9 s en `/` y 1.7 s en `/docs/atomic-design`. TBT de 0 ms y CLS de 0.
- **Accesibilidad:** 100 en los 8 temas del catálogo.
