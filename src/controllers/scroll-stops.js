// src/controllers/scroll-stops.js

// Posiciones de scroll a las que se puede llegar alineando cada elemento al inicio de la pista.
// Los últimos elementos comparten la posición final cuando ya no queda más por desplazar:
// con 6 elementos y 3 visibles hay 4 posiciones (no 6). Así se calculan los puntos y el swipe.
export function scrollStops(track, items) {
  if (!items.length) return [0];

  const max = Math.max(track.scrollWidth - track.clientWidth, 0);
  const contentLeft = track.getBoundingClientRect().left - track.scrollLeft; // borde izquierdo del contenido
  const stops = [];

  for (const item of items) {
    const offset = Math.round(item.getBoundingClientRect().left - contentLeft);
    const stop = Math.min(Math.max(offset, 0), max); // ni antes del inicio ni pasado el final
    if (!stops.length || stop - stops.at(-1) > 1) stops.push(stop);
  }

  return stops.length ? stops : [0];
}

// Índice de la posición más cercana a `position`
export function nearestStop(stops, position) {
  if (!stops.length) return 0;

  let nearest = 0;
  stops.forEach((stop, index) => {
    if (Math.abs(stop - position) < Math.abs(stops[nearest] - position)) nearest = index;
  });
  return nearest;
}
