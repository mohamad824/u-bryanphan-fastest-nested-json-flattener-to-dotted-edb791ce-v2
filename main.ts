import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const file = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + file, 'utf8'));

const seen = Object.create(null);
const names = [];
const flat = new Array(rows.length);
const needsQuote = /[",\n\r]/;

function esc(s) {
  if (!needsQuote.test(s)) return s;
  return '"' + (s.indexOf('"') < 0 ? s : s.replaceAll('"', '""')) + '"';
}

function walk(obj, prefix, pairs) {
  for (const key in obj) {
    const v = obj[key];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, prefix + key + '.', pairs);
    } else {
      const name = prefix + key;
      let col = seen[name];
      if (col === undefined) {
        col = names.length;
        seen[name] = col;
        names.push(name);
      }
      let cell;
      if (v === null) cell = '';
      else if (typeof v === 'string') cell = esc(v);
      else if (typeof v === 'object') cell = esc(JSON.stringify(v));
      else cell = String(v);
      pairs.push(col, cell);
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  const pairs = [];
  walk(rows[i], '', pairs);
  flat[i] = pairs;
}

names.sort();
const perm = new Array(names.length);
for (let i = 0; i < names.length; i++) perm[seen[names[i]]] = i;

const out = new Array(rows.length + 1);
const header = new Array(names.length);
for (let i = 0; i < names.length; i++) header[i] = esc(names[i]);
out[0] = header.join(',');

const width = names.length;
for (let i = 0; i < rows.length; i++) {
  const cells = new Array(width).fill('');
  const pairs = flat[i];
  for (let j = 0; j < pairs.length; j += 2) cells[perm[pairs[j]]] = pairs[j + 1];
  out[i + 1] = cells.join(',');
}

const outName = file.endsWith('.in') ? file.slice(0, -3) + '.out' : file + '.out';
writeFileSync(outDir + '/' + outName, out.join('\n') + '\n');
