// Toda regla RN-xx citada en openspec/specs debe aparecer en alguna prueba.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        if (e.name === 'node_modules') return [];
        const path = join(dir, e.name);
        return e.isDirectory() ? walk(path) : [path];
      })
    : [];
const rules = (files) => new Set(files.flatMap((f) => readFileSync(f, 'utf8').match(/RN-\d{2}/g) ?? []));

const specified = rules(walk('openspec/specs').filter((f) => f.endsWith('.md')));
const tested = rules(['apps', 'packages', 'e2e'].flatMap(walk).filter((f) => /\.(test|spec)\.tsx?$/.test(f)));
const missing = [...specified].filter((r) => !tested.has(r)).sort();
if (missing.length) {
  console.error(`Reglas sin prueba: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`Trazabilidad OK (${specified.size} reglas especificadas)`);
