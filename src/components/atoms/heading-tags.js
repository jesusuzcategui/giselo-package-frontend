// src/components/atoms/heading-tags.js
// Etiquetas de título h1…h6, compartidas por ui-heading y ui-display.
import { literal } from 'lit/static-html.js';

export const TAGS = [literal`h1`, literal`h2`, literal`h3`, literal`h4`, literal`h5`, literal`h6`];

// Etiqueta del nivel 1…6. Acepta números y cadenas numéricas (level="3" o level={3});
// cualquier otro valor devuelve `fallback`.
export function tagFor(level, fallback) {
  const numeric = typeof level === 'string' ? Number(level) : level;
  return Number.isInteger(numeric) && numeric >= 1 && numeric <= 6 ? TAGS[numeric - 1] : fallback;
}
