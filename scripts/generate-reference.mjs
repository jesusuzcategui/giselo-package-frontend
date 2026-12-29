// Genera la referencia de componentes de la skill (.agents/skills/giselo-package-frontend/references/components.md)
// a partir del código: las propiedades reales de cada clase de Lit + los datos del catálogo de site/.
//   npm run skill:reference
import { Window } from 'happy-dom';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const window = new Window({ url: 'http://localhost/' });

// Los componentes usan APIs del navegador: se exponen como globales antes de importarlos
const GLOBALS = [
  'window',
  'document',
  'customElements',
  'Document',
  'DocumentFragment',
  'ShadowRoot',
  'HTMLElement',
  'HTMLSlotElement',
  'HTMLInputElement',
  'HTMLButtonElement',
  'HTMLDialogElement',
  'HTMLFormElement',
  'HTMLAnchorElement',
  'HTMLImageElement',
  'HTMLTemplateElement',
  'Element',
  'Node',
  'NodeFilter',
  'Text',
  'SVGElement',
  'CSS',
  'CSSStyleSheet',
  'StyleSheet',
  'CustomEvent',
  'Event',
  'MutationObserver',
  'IntersectionObserver',
  'ResizeObserver',
  'getComputedStyle',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'matchMedia',
  'navigator',
  'localStorage',
  'location',
  'history',
];
const BOUND = new Set(['requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'matchMedia']);

for (const key of GLOBALS) {
  const value = window[key];
  if (value === undefined) continue;
  try {
    // Algunos globales de Node (navigator, location…) son solo lectura: se redefinen
    Object.defineProperty(globalThis, key, { value: BOUND.has(key) ? value.bind(window) : value, configurable: true, writable: true });
  } catch {
    // sin ese global, el componente que lo use fallará al importarse
  }
}

await import('../test/setup/element-internals.js'); // happy-dom no trae ElementInternals
const { CATALOG } = await import('../site/catalog.es.js'); // la skill se documenta en español
const { apiRows } = await import('../site/api.js');
await import('../src/index.js');

const cell = (value) => String(value).replaceAll('|', '\\|');

const lines = [
  '<!-- Generado por `npm run skill:reference` a partir de src/ y site/catalog.js. No editar a mano. -->',
  '',
  '# Referencia de componentes',
  '',
  'Cada componente es un custom element de Lit: se usa como etiqueta HTML y sus atributos son reactivos.',
  'Los atributos booleanos se activan poniéndolos (`disabled`), y los que son `true` por defecto se apagan con `="false"`.',
  '',
];

let total = 0;
for (const group of CATALOG) {
  lines.push(`## ${group.title}`, '');
  for (const entry of group.components) {
    total += 1;
    lines.push(`### \`${entry.tag}\``, '', entry.description, '');

    for (const block of entry.codes ?? [{ language: 'html', code: entry.code }]) {
      lines.push(`\`\`\`${block.language}`, block.code, '```', '');
    }

    const rows = apiRows(entry);
    if (rows.length) {
      lines.push('| Atributo | Tipo | Por defecto | Valores admitidos |', '|---|---|---|---|');
      for (const row of rows) {
        lines.push(`| \`${cell(row.name)}\` | ${cell(row.type)} | \`${cell(row.default)}\` | ${cell(row.values || '—')} |`);
      }
      lines.push('');
    }

    for (const [title, items] of [['Slots', entry.slots], ['Eventos', entry.events], ['Métodos', entry.methods], ['Notas', entry.notes]]) {
      if (items?.length) lines.push(`**${title}:**`, ...items.map((item) => `- ${item}`), '');
    }
  }
}

// Sin argumentos se escribe en la skill; con una ruta, en ese archivo (lo usa el test de deriva)
const target = process.argv[2] ? resolve(process.argv[2]) : join(root, '.agents', 'skills', 'giselo-package-frontend', 'references', 'components.md');
await mkdir(dirname(target), { recursive: true });
await writeFile(target, `${lines.join('\n')}`);
console.log(`${target.replace(`${root}/`, '')}: ${total} componentes`);
