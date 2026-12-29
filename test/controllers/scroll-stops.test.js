// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';
import { scrollStops, nearestStop } from '../../src/controllers/scroll-stops.js';

// Pista simulada: `visible` px de ancho, elementos de `size` px separados por `gap`
function layout({ count, size = 100, gap = 0, visible = 200, scrollLeft = 0 }) {
  const scrollWidth = count * size + (count - 1) * gap;
  const track = { scrollLeft, scrollWidth, clientWidth: visible, getBoundingClientRect: () => ({ left: 50 }) };
  const items = Array.from({ length: count }, (_, i) => ({
    getBoundingClientRect: () => ({ left: 50 + i * (size + gap) - scrollLeft }),
  }));
  return { track, items };
}

describe('scrollStops', () => {
  it('gives one position per item in a slideshow', () => {
    const { track, items } = layout({ count: 4, size: 200, visible: 200 });

    expect(scrollStops(track, items)).toEqual([0, 200, 400, 600]);
  });

  it('gives items - visible + 1 positions when several are visible', () => {
    const { track, items } = layout({ count: 6, size: 100, visible: 300 }); // 3 visibles

    expect(scrollStops(track, items)).toEqual([0, 100, 200, 300]);
  });

  it('counts the positions with peek (2 visible + part of the next)', () => {
    // 4 elementos de 491px con 15px de separación en 1150px: 2 visibles y un trozo del tercero
    const { track, items } = layout({ count: 4, size: 491, gap: 15, visible: 1150 });

    expect(scrollStops(track, items)).toEqual([0, 506, 859]);
  });

  it('measures from the start of the content even when scrolled', () => {
    const { track, items } = layout({ count: 6, size: 100, visible: 300, scrollLeft: 150 });

    expect(scrollStops(track, items)).toEqual([0, 100, 200, 300]);
  });

  it('has a single position when everything fits', () => {
    const { track, items } = layout({ count: 2, size: 100, visible: 300 });

    expect(scrollStops(track, items)).toEqual([0]);
  });

  it('has a single position without items', () => {
    const { track } = layout({ count: 1 });

    expect(scrollStops(track, [])).toEqual([0]);
  });

  it('never returns a negative stop (rounding at the start of the content)', () => {
    const { track } = layout({ count: 1 });
    const items = [{ getBoundingClientRect: () => ({ left: 49.6 }) }]; // el contenido empieza en 50: -0.4 → -0

    expect(scrollStops(track, items)).toEqual([0]);
  });
});

describe('nearestStop', () => {
  it.each([
    [0, 0],
    [40, 0],
    [60, 1],
    [859, 2],
    [9999, 2],
  ])('scroll %i → position %i', (position, expected) => {
    expect(nearestStop([0, 100, 859], position)).toBe(expected);
  });

  it('is 0 for an empty list', () => {
    expect(nearestStop([], 100)).toBe(0);
  });
});
