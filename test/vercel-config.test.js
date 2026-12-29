// vercel.json debe servir el HTML con metadatos de cada ruta y no romper el servidor de desarrollo.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PAGES } from '../src/seo/pages.js';

const config = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'vercel.json'), 'utf8'));
const destinationFor = (path) => config.rewrites.find((rule) => rule.source === path)?.destination;

describe('vercel.json', () => {
  it.each(Object.keys(PAGES).filter((path) => path !== '/'))('rewrites %s to the HTML generated for it', (path) => {
    expect(destinationFor(path)).toBe(`${path}.html`);
  });

  it('sends every other route to the SPA, except the API and Vite internals', () => {
    const fallback = config.rewrites.at(-1);
    const pattern = new RegExp(`^${fallback.source}$`);

    expect(fallback.destination).toBe('/index.html');
    expect(pattern.test('/ruta-de-la-app')).toBe(true);
    expect(pattern.test('/api/health')).toBe(false);
    expect(pattern.test('/@vite/client')).toBe(false);
    expect(pattern.test('/src/app-container.js')).toBe(false);
  });

  it('puts the route rewrites before the SPA fallback', () => {
    const fallbackIndex = config.rewrites.findIndex((rule) => rule.destination === '/index.html');

    expect(fallbackIndex).toBe(config.rewrites.length - 1);
  });

  // cleanUrls redirige /index.html?html-proxy… (un script interno de Vite) a "/" y rompe `vercel dev`
  it('does not use cleanUrls', () => {
    expect(config.cleanUrls).toBeUndefined();
  });
});
