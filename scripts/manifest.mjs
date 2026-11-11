import { readdir, writeFile } from 'node:fs/promises';
const root = new URL('../dist/', import.meta.url), files = [];
async function walk(prefix = '') {
  for (const entry of await readdir(new URL(prefix, root), { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const name = prefix + entry.name;
    if (entry.isDirectory()) await walk(name + '/');
    else if (entry.isFile() && name !== 'site-files.json') files.push(name);
  }
}
await walk(); files.push('site-files.json'); files.sort();
await writeFile(new URL('site-files.json', root), JSON.stringify({ version: 1, files }, null, 2));
console.log(`Prepared website manifest: ${files.length} files.`);
