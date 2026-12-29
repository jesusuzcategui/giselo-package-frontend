// Prepara un DOM mínimo (happy-dom) y devuelve lo necesario para leer la API real de los componentes:
// las propiedades de cada clase de Lit (igual que hace la página de documentación) y los catálogos por idioma.
import { Window } from 'happy-dom';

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

await import('../../test/setup/element-internals.js'); // happy-dom no trae ElementInternals
const api = await import('../../src/index.js'); // registra los componentes
const { apiRows } = await import('../../site/api.js');
const { CATALOG: en } = await import('../../site/catalog.en.js');
const { CATALOG: es } = await import('../../site/catalog.es.js');

export const catalogs = { en, es };
export { api, apiRows };
