const path = require('node:path');
const { realpath, stat } = require('node:fs/promises');
const { pathToFileURL } = require('node:url');

const START_URL = 'app://nebelakten/index.html';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm',
};

function intern(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'app:' && u.hostname === 'nebelakten' && !u.port && !u.username && !u.password;
  } catch { return false; }
}

function extern(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.password;
  } catch { return false; }
}

function innerhalb(root, file) {
  const relativ = path.relative(root, file);
  return relativ !== '' && relativ !== '..' && !relativ.startsWith(`..${path.sep}`) && !path.isAbsolute(relativ);
}

function dateipfad(root, url) {
  if (!intern(url)) return null;
  try {
    const name = decodeURIComponent(new URL(url).pathname);
    // Auch Windows-Trenner, Laufwerke/ADS und kodierte Traversal-Segmente abweisen.
    if (/[\\:\0]/.test(name) || name.split('/').some(s => s === '..' || s === '.')) return null;
    const file = path.resolve(root, `.${name === '/' ? '/index.html' : name}`);
    return innerhalb(root, file) ? file : null;
  } catch { return null; }
}

function handler(root, fetchDatei, onFehler = () => {}) {
  return async request => {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
    const file = dateipfad(root, request.url);
    if (!file) return new Response(null, { status: 403 });
    try {
      // Reale Pfade verhindern auch ein Ausbrechen über versehentlich mitgepackte Symlinks.
      const [realRoot, realFile] = await Promise.all([realpath(root), realpath(file)]);
      if (!innerhalb(realRoot, realFile) || !(await stat(realFile)).isFile()) return new Response(null, { status: 403 });
      const headers = {};
      const range = request.headers.get('range');
      if (range) headers.Range = range;
      const response = await fetchDatei(pathToFileURL(realFile).href, { method: request.method, headers });
      const out = new Headers(response.headers);
      out.set('Content-Type', MIME[path.extname(realFile).toLowerCase()] ?? 'application/octet-stream');
      out.set('X-Content-Type-Options', 'nosniff');
      return new Response(response.body, { status: response.status, headers: out });
    } catch (error) {
      onFehler(`${request.url}: ${error.code ?? error.message}`);
      return new Response(null, { status: 404 });
    }
  };
}

module.exports = { START_URL, MIME, intern, extern, dateipfad, handler };
