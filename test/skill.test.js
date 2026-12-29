// La skill para agentes: frontmatter válido, los dos idiomas con la misma estructura y referencias al día.
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CATALOG as CATALOG_EN } from '../site/catalog.en.js';
import { CATALOG as CATALOG_ES } from '../site/catalog.es.js';

const ROOT = join(import.meta.dirname, '..');
const SKILL = join(ROOT, '.agents', 'skills', 'giselo-package-frontend');

const VERSIONS = [
  { lang: 'en', skill: 'SKILL.md', reference: 'components.md', guides: 'guides.md', catalog: CATALOG_EN },
  { lang: 'es', skill: 'SKILL.es.md', reference: 'components.es.md', guides: 'guides.es.md', catalog: CATALOG_ES },
];

const frontmatterOf = (text) => text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';

describe.each(VERSIONS)('skill ($lang)', ({ skill, reference, guides, catalog }) => {
  const text = readFileSync(join(SKILL, skill), 'utf8');
  const referenceText = readFileSync(join(SKILL, 'references', reference), 'utf8');
  const tags = catalog.flatMap((group) => group.components.map((entry) => entry.tag));

  it('declares its name and a description that says when to use it', () => {
    const frontmatter = frontmatterOf(text);

    expect(frontmatter).toMatch(/^name: giselo-package-frontend$/m);
    // Entre comillas: un ": " en un escalar sin comillas hace que el frontmatter no sea YAML válido
    expect(frontmatter).toMatch(/^description: ".{60,}"$/m);
  });

  it('points to the files it bundles', () => {
    expect(text).toContain(`references/${reference}`);
    expect(text).toContain(`references/${guides}`);
    expect(existsSync(join(SKILL, 'references', guides))).toBe(true);
  });

  it.each(tags)('documents %s', (tag) => {
    expect(referenceText).toContain(`### \`${tag}\``);
  });
});

describe('the two versions of the skill', () => {
  it('link to each other', () => {
    expect(readFileSync(join(SKILL, 'SKILL.md'), 'utf8')).toContain('SKILL.es.md');
    expect(readFileSync(join(SKILL, 'SKILL.es.md'), 'utf8')).toContain('SKILL.md');
  });

  // Si se cambia un componente o el catálogo sin regenerar las referencias, la skill queda desfasada
  it('keep their references up to date with the source', () => {
    const dir = mkdtempSync(join(tmpdir(), 'skill-'));

    execFileSync('node', [join(ROOT, 'scripts', 'generate-reference.mjs'), dir], { cwd: ROOT });

    for (const { reference } of VERSIONS) {
      expect(readFileSync(join(dir, reference), 'utf8'), reference).toBe(readFileSync(join(SKILL, 'references', reference), 'utf8'));
    }
  }, 30_000);
});
