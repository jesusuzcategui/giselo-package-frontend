// vite-plugins/inline-css.js

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// En el build, mete el CSS global dentro del HTML (<style>) en lugar de enlazarlo con <link>.
// Un <link rel="stylesheet"> bloquea el render hasta que se descarga; el CSS global es pequeño
// (tokens + @font-face), así que incrustarlo elimina esa petición del camino crítico.
// También precarga la fuente principal, que se usa en el texto más grande de la página (LCP).
//
// fontPattern: expresión regular del archivo de fuente a precargar (el subconjunto latino de Geist)
export function inlineCss({ fontPattern = /geist-latin-wght-normal-[\w-]+\.woff2$/ } = {}) {
  // Copia sin /g ni /y: con ellos, test() guarda estado (lastIndex) y alterna los aciertos
  const font = new RegExp(fontPattern.source, fontPattern.flags.replace(/[gy]/g, ''));
  let base = '/';

  return {
    name: 'inline-css',
    apply: 'build',
    configResolved(config) {
      base = config.base; // Vite lo normaliza con barra final ('' si es relativa)
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        if (!bundle) return html;
        let result = html;

        for (const [fileName, asset] of Object.entries(bundle)) {
          if (asset.type !== 'asset' || !fileName.endsWith('.css')) continue;
          // Solo un <link rel="stylesheet"> (un preload con el mismo href no se toca), con cualquier base
          const link = new RegExp(`<link\\b(?=[^>]*\\brel="stylesheet")[^>]*\\bhref="(?:[^"]*/)?${escapeRegExp(fileName)}"[^>]*>`, 'g');
          const source = typeof asset.source === 'string' ? asset.source : Buffer.from(asset.source).toString('utf8');
          // Un </style> dentro del CSS cerraría la etiqueta antes de tiempo
          const inlined = result.replace(link, () => `<style>${source.replace(/<\/style/gi, '<\\/style')}</style>`);
          if (inlined === result) continue;
          result = inlined;
          delete bundle[fileName]; // ya va dentro del HTML
        }

        const fontFile = Object.keys(bundle).find((fileName) => font.test(fileName));
        if (fontFile) {
          const preload = `<link rel="preload" href="${base}${fontFile}" as="font" type="font/woff2" crossorigin>`;
          // Tras el <title>; si la página no tiene, al principio de <head>
          result = result.includes('</title>')
            ? result.replace('</title>', (match) => `${match}\n    ${preload}`)
            : result.replace('<head>', (match) => `${match}\n    ${preload}`);
        }

        return result;
      },
    },
  };
}
