import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import config from '../vite.config.js';

const read = (file) => readFileSync(file, 'utf8');
const hash = (js) => "'sha256-" + createHash('sha256').update(js.replace(/\r\n?/g, '\n')).digest('base64') + "'";

test('Pages erlaubt lokale Module und exakt die ausgelieferten Startskripte und Bild-Fallbacks', () => {
  let html = read('index.html');
  for (const plugin of config.plugins) {
    if (plugin.transformIndexHtml) html = plugin.transformIndexHtml.handler(html, { bundle: { 'assets/woerterbuch-test.js': {} } });
  }
  const meta = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(meta && meta.index < html.indexOf('<link'));
  const rules = Object.fromEntries(meta[1].split(';').map((rule) => {
    const [name, ...values] = rule.trim().split(/\s+/);
    return [name, values];
  }));
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, js]) => hash(js));
  assert.equal(inline.length, 3, 'Ladebild, Sammelpakete und englisches Wörterbuch');
  assert.deepEqual(rules['script-src'], ["'self'", ...inline]);
  for (const name of ['object-src', 'base-uri', 'frame-src', 'form-action']) assert.deepEqual(rules[name], ["'none'"]);
  assert.deepEqual(rules['worker-src'], ["'self'"]);
  const fallbacks = ['this.remove()', "this.style.visibility='hidden'", 'this.parentNode.remove()'];
  assert.deepEqual(new Set(rules['script-src-attr']), new Set(["'unsafe-hashes'", ...fallbacks.map(hash)]));
  for (const file of readdirSync('src/ui').filter((name) => name.endsWith('.js'))) {
    for (const [, js] of read('src/ui/' + file).matchAll(/\son\w+="([^"]*)"/g)) {
      assert.ok(fallbacks.includes(js), file + ': neuer Inline-Handler');
    }
  }
});

test('Nur der Deploy-Job darf die Pages-Veröffentlichung autorisieren', () => {
  const [defaults, build, deploy] = read('.github/workflows/deploy.yml').split(/^  (?:build|deploy):$/m);
  assert.match(defaults, /^permissions: \{\}$/m);
  assert.match(build, /^    permissions:\n      contents: read$/m);
  assert.doesNotMatch(build, /:\s*write\b/);
  assert.match(deploy, /^    permissions:\n      pages: write\n      id-token: write$/m);
  assert.match(deploy, /^    if: github.event_name != 'pull_request'$/m);
});

test('Manuelle Durchspielwerte erreichen die Shell nur als einzeln zitierte Argumente', () => {
  const workflow = read('.github/workflows/durchspiel.yml');
  assert.match(workflow, /^      SEED: \$\{\{ inputs\.seed /m);
  assert.match(workflow, /^      PFAD: \$\{\{ inputs\.pfad /m);
  const runs = [...workflow.matchAll(/^        run: (.*(?:\n          [^\n]*)*)/gm)].map(([, run]) => run);
  assert.ok(runs.length > 0);
  assert.ok(runs.every((run) => !/\$\{\{[^}]*\b(inputs|outputs)\b/.test(run)));
  assert.equal(runs.filter((run) => /--seeds? "\$SEED" --pfad "\$PFAD"/.test(run)).length, 2);
});
