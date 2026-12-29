# Ejemplo de Astro

Proyecto mínimo de Astro que consume el paquete desde el propio repositorio (`file:../..`).

```bash
cd astro/example
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run check    # comprueba los tipos de las plantillas (astro check)
```

## Dos páginas, dos formas de importar

- `src/pages/index.astro`: importa la entrada principal (`import '@jesusuzcategui/giselo-package-frontend'`) → registra los 24 componentes.
- `src/pages/about.astro`: importa solo lo que usa, con rutas profundas (`components/atoms/ui-heading.js`, …) y un
  solo icono con `registerIcons`. La propia página comprueba con `customElements.get()` que `ui-modal`, `ui-carousel`
  y `ui-select` **no** están registrados.

Por eso la integración va con `script: false`: solo inyecta los estilos base y el tema, y el registro de componentes
lo decide cada página. Con `script: true` (el valor por defecto) se registran todos en todas las páginas.

Qué enseña:

- `astro.config.mjs`: la integración `giseloPackageFrontend({ theme: 'latte' })` inyecta los estilos base
  (tokens y temas), el módulo del paquete y el script que aplica el tema antes de pintar.
- `src/env.d.ts`: `/// <reference types="@jesusuzcategui/giselo-package-frontend/astro/types" />` da tipos a las etiquetas `ui-*`.
- `src/pages/index.astro`: atributos, JSON en `options` e `icon`, slots con nombre, `data-ui-toggle` para los
  diálogos y un `<script>` para los eventos (`change`, `submit`, `notify`, `setTheme`).
