// src/controllers/motion.js

export const DURATION = 300; // ms, como las transiciones de UIKit
export const EASING = 'cubic-bezier(0.25, 0.1, 0.25, 1)';

export function prefersReducedMotion() {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

// El movimiento se apaga con la preferencia del sistema o con data-motion="off" en <html> o en un ancestro
// del elemento (dentro de su mismo árbol: closest no cruza el Shadow DOM, por eso se mira también <html>).
export function motionDisabled(element) {
  if (prefersReducedMotion()) return true;
  if (globalThis.document?.documentElement?.dataset.motion === 'off') return true;
  return Boolean(element?.closest?.('[data-motion="off"]'));
}

// Inicia una animación (Web Animations API) y la devuelve para poder esperarla o cancelarla.
// Con "reducir movimiento" o data-motion="off" dura 0ms: se aplica el estado final sin movimiento.
// Sin soporte (p. ej. en los tests) devuelve null.
export function play(element, keyframes, options = {}) {
  if (!element?.animate) return null;
  const { duration = DURATION, ...rest } = options;
  return element.animate(keyframes, {
    easing: EASING,
    fill: 'forwards',
    ...rest,
    duration: motionDisabled(element) ? 0 : duration,
  });
}

// Espera a que terminen varias animaciones (las canceladas, nulas o sin `finished` no bloquean)
export async function finished(...animations) {
  await Promise.all(animations.filter(Boolean).map((animation) => Promise.resolve(animation.finished).catch(() => {})));
}

// Bloquea el scroll de la página (con contador: varios componentes pueden pedirlo a la vez).
// Compensa el ancho de la barra de scroll para que la página no "salte".
let locks = 0;
let saved = null;

export function lockScroll() {
  if (locks === 0) {
    const root = document.documentElement;
    const scrollbar = globalThis.innerWidth - root.clientWidth;
    saved = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
  }
  locks += 1; // al final: si el acceso al DOM falla, el contador no queda a medias
}

export function unlockScroll() {
  if (locks === 0) return;
  locks -= 1;
  if (locks > 0 || !saved) return;

  const root = document.documentElement;
  root.style.overflow = saved.overflow;
  root.style.paddingRight = saved.paddingRight;
  saved = null;
}

// Elemento con el foco, atravesando Shadow DOMs (document.activeElement se queda en el host)
export function deepActiveElement(root = document) {
  let active = root.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}
