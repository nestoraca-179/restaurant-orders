// Hook Stop de Copilot: si hay cambios y `npm run verify` falla, devuelve el error al agente (máx. 3 veces).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const counter = '.verify-attempts';
const run = (cmd) => spawnSync(cmd, { shell: true, encoding: 'utf8' });
const finish = (output) => {
  console.log(JSON.stringify(output));
  process.exit(0);
};

if (!run('git status --porcelain -- apps packages openspec/specs').stdout.trim()) finish({});
const result = run('npm run verify');
if (result.status === 0) {
  rmSync(counter, { force: true });
  finish({});
}
const attempt = 1 + Number(existsSync(counter) ? readFileSync(counter, 'utf8') : 0);
if (attempt > 3) {
  rmSync(counter, { force: true });
  finish({ systemMessage: 'Verificación en rojo tras 3 intentos: requiere revisión humana.' });
}
writeFileSync(counter, String(attempt));
const reason = `npm run verify falló (intento ${attempt} de 3):\n${`${result.stdout}${result.stderr}`.slice(-4000)}`;
finish({
  decision: 'block',
  reason,
  hookSpecificOutput: { hookEventName: 'Stop', decision: 'block', reason },
});
