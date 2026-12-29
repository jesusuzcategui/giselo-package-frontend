// Breakpoints del sistema (los de UIKit). El sufijo vacío es la base (móvil primero).
export const BREAKPOINTS = [
  ['', 0],
  ['s', 640],
  ['m', 960],
  ['l', 1200],
  ['xl', 1600],
];

// Genera CSS responsivo: `rules(sufijo)` devuelve las reglas de un breakpoint
// (sufijo '' para la base, '-s', '-m'…) y se envuelven en su media query.
// Los breakpoints van de menor a mayor, así que con igual especificidad gana el mayor.
export function responsiveCss(rules) {
  return BREAKPOINTS.map(([suffix, minWidth]) => {
    const css = rules(suffix ? `-${suffix}` : '');
    return minWidth ? `@media (min-width: ${minWidth}px) {\n${css}\n}` : css;
  }).join('\n');
}
