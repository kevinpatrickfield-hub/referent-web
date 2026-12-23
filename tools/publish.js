#!/usr/bin/env node
/* Builds the public copy of the app: only the pages it needs, without our notes.

   The working code lives in a private repository; the public one (which serves the web address) holds only what this makes.
     npm install --no-save terser@5.51.4
     node tools/publish.js <empty or existing output folder>
   Then commit the output folder to the public repository. Only the paths in KEEP are ever copied: anything new that should be
   public has to be added there. Code is reprinted without comments, never renamed or restructured, so it behaves the same. */
const fs = require('fs'), path = require('path'), { minify } = require('terser');
const ROOT = path.dirname(__dirname), OUT = path.resolve(process.argv[2] || '');
if (!process.argv[2] || OUT === ROOT || ROOT.startsWith(OUT + path.sep)) { console.error('usage: node tools/publish.js <output folder>'); process.exit(1) }

const KEEP = [
  '.nojekyll', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'home', 'flow', 'dream', 'workshop', 'colour', 'begin', 'look', 'timer', 'site', 'sounds/test',
  'puck/doorway/index.html', 'puck/doorway/fonts', 'puck/progress/index.html', 'puck/day/index.html',
  'puck/arrive/sim/index.html', 'puck/arrive/sim/arrive.wasm', 'puck/doorway/sim/index.html', 'puck/doorway/sim/door.wasm',
];
const TYPES = new Set(['.html', '.js', '.webmanifest', '.svg', '.png', '.wasm', '.m4a', '.flac', '.ttf', '.txt', '.nojekyll']);
const THIRD_PARTY = new Set(['compromise.js']); /* copied as it is, with its licence */

const js = async (code, where) => {
  try { return (await minify(code, { compress: false, mangle: false, format: { comments: /^!|@license/i, quote_style: 3, semicolons: true, max_line_len: 0 } })).code }
  catch (e) { throw new Error(`${where}: ${e.message} (line ${e.line})`) }
};
/* css comments, leaving quoted text and url(...) alone */
const css = s => s.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\))|\/\*[\s\S]*?\*\//g, (m, q) => q || '');
const markup = s => s.replace(/<!--[\s\S]*?-->/g, '');

async function html(s, where) {
  const re = /(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi;
  let out = '', at = 0, m;
  while ((m = re.exec(s))) {
    out += markup(s.slice(at, m.index));
    out += m[1] ? m[1] + (m[2].trim() ? await js(m[2], where) : '') + m[3] : m[4] + css(m[5]) + m[6];
    at = re.lastIndex;
  }
  return out + markup(s.slice(at));
}

const files = [];
const walk = p => { const f = path.join(ROOT, p); if (fs.statSync(f).isDirectory()) fs.readdirSync(f).forEach(n => walk(p + '/' + n)); else files.push(p) };

(async () => {
  KEEP.forEach(walk);
  const odd = files.filter(f => !TYPES.has(path.extname(f) || path.basename(f)));
  if (odd.length) throw new Error('not a kind of file the public copy holds: ' + odd.join(', '));
  const made = [];
  for (const f of files) {
    const b = fs.readFileSync(path.join(ROOT, f)), ext = path.extname(f);
    made.push([f, THIRD_PARTY.has(path.basename(f)) ? b : ext === '.html' ? await html(b.toString(), f) : ext === '.js' ? await js(b.toString(), f) : ext === '.svg' ? markup(b.toString()) : b]);
  }
  /* everything is built before anything is written, so a failure leaves the last good copy alone */
  fs.mkdirSync(OUT, { recursive: true });
  for (const n of fs.readdirSync(OUT)) if (n !== '.git') {
    if (!fs.existsSync(path.join(OUT, '.git')) && !fs.existsSync(path.join(OUT, '.nojekyll'))) throw new Error(OUT + ' holds something else; give an empty folder');
    fs.rmSync(path.join(OUT, n), { recursive: true });
  }
  for (const [f, b] of made) { fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), b) }
  console.log(made.length + ' files written to ' + OUT);
})().catch(e => { console.error('publish: ' + e.message); process.exit(1) });
