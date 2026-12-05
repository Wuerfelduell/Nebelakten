import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const desktop = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const exe = resolve(desktop, 'release/win-unpacked/Nebelakten.exe');
// pipes liefern auch bei einer Windows-GUI-Exe die Ausgabe und den tatsächlichen Exit-Code an CI.
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const child = spawn(exe, ['--rauchtest', '--kein-overlay'], { cwd: dirname(exe), env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
let bestanden = false;
child.stdout.on('data', data => {
  process.stdout.write(data);
  if (data.toString().includes('Desktop-Rauchtest bestanden:')) bestanden = true;
});
child.stderr.on('data', data => process.stderr.write(data));
const timer = setTimeout(() => {
  console.error('Desktop-Rauchtest: Prozess nach 60 Sekunden beendet.');
  child.kill();
}, 60000);
child.on('error', error => { clearTimeout(timer); console.error(error.message); process.exitCode = 1; });
child.on('exit', code => { clearTimeout(timer); process.exitCode = code === 0 && bestanden ? 0 : 1; });
