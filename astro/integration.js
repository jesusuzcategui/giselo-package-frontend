// Integración de Astro: deja el paquete listo en todas las páginas sin escribir imports a mano.
//   astro.config.mjs → integrations: [giseloPackageFrontend({ theme: 'latte' })]
// - styles: inyecta tokens.css y themes.css (los estilos base de los componentes)
// - script: inyecta `import '<paquete>'` (registra los 24 componentes)
// - icons:  inyecta además `import '<paquete>/icons'` (los 41 iconos por nombre). Por defecto, false
// - theme:  inyecta un script inline que aplica el tema antes de pintar (sin parpadeo)
//
// Astro 7 ya no ofrece `injectStyle` en `astro:config:setup`, y el CSS importado desde un script inyectado
// no llega a la hoja de estilos de la página. Por eso los estilos base se inyectan como un <style> en el
// <head> (desde un script inline, antes de pintar). Si prefieres que los procese Vite, impórtalos en tu
// layout y pasa `styles: false`.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from '../src/services/theme.js';

// fileURLToPath + join, y no `new URL(…, import.meta.url)`: Vite reescribe ese patrón y el archivo leído no sería el CSS
const here = dirname(fileURLToPath(import.meta.url));
const style = (name) => readFileSync(join(here, '..', 'src', 'styles', name), 'utf8');

// El nombre del paquete se lee de package.json: si se renombra, la integración sigue funcionando
const PACKAGE = JSON.parse(readFileSync(join(here, '..', 'package.json'), 'utf8')).name;

// Contenido de un <script> inline: el CSS va como cadena JSON (sin "</" para no cerrar la etiqueta antes de tiempo)
const inline = (body) => `(() => {${body}})();`;

const stylesScript = () =>
  inline(`
  const style = document.createElement('style');
  style.textContent = ${JSON.stringify(`${style('tokens.css')}\n${style('themes.css')}`).replaceAll('</', '<\\/')};
  document.head.append(style);`);

// Script inline que aplica el tema guardado (o ?theme=…) antes de pintar; mantiene la lista en sintonía con THEMES
const themeScript = (fallback) =>
  inline(`
  const themes = ${JSON.stringify(THEMES.map((theme) => theme.id))};
  let theme = new URLSearchParams(location.search).get('theme');
  try { theme = themes.includes(theme) ? theme : localStorage.getItem('ui-theme'); } catch {}
  document.documentElement.dataset.theme = themes.includes(theme) ? theme : ${JSON.stringify(fallback)};`);

export default function giseloPackageFrontend({ styles = true, script = true, icons = false, theme } = {}) {
  return {
    name: '@jesusuzcategui/giselo-package-frontend',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        if (theme) injectScript('head-inline', themeScript(theme));
        if (styles) injectScript('head-inline', stylesScript());
        const imports = [
          ...(script ? [`import '${PACKAGE}';`] : []),
          ...(icons ? [`import '${PACKAGE}/icons';`] : []),
        ];
        if (imports.length) injectScript('page', imports.join('\n'));
      },
    },
  };
}
