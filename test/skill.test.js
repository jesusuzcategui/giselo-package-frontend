// La skill para agentes: frontmatter válido, todos los componentes documentados y referencia al día con el código.
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CATALOG } from '../site/catalog.es.js';

const ROOT = join(import.meta.dirname, '..');
const SKILL = join(ROOT, '.agents', 'skills', 'giselo-package-frontend');
const tags = CATALOG.flatMap((group) => group.components.map((entry) => entry.tag));

const skill = readFileSync(join(SKILL, 'SKILL.md'), 'utf8');
const reference = readFileSync(join(SKILL, 'references', 'components.md'), 'utf8');

describe('skill giselo-package-frontend', () => {
  it('declares its name and a description that says when to use it', () => {
    const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';

    expect(frontmatter).toMatch(/^name: giselo-package-frontend$/m);
    expect(frontmatter).toMatch(/^description: .{60,}/m);
  });

  it('points to the files it bundles', () => {
    expect(skill).toContain('references/components.md');
    expect(skill).toContain('references/guides.md');
    expect(existsSync(join(SKILL, 'references', 'guides.md'))).toBe(true);
  });

  it.each(tags)('documents %s', (tag) => {
    expect(reference).toContain(`### \`${tag}\``);
  });

  // Si se cambia un componente o el catálogo sin regenerar la referencia, la skill queda desfasada
  it('is up to date with the source', () => {
    const out = join(mkdtempSync(join(tmpdir(), 'skill-')), 'components.md');

    execFileSync('node', [join(ROOT, 'scripts', 'generate-reference.mjs'), out], { cwd: ROOT });

    expect(readFileSync(out, 'utf8')).toBe(reference);
  }, 30_000);
});
