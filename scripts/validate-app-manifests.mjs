import { access, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifests = [
  'apps/chainsupport/app.manifest.json',
];
const seenIds = new Set();
const seenPorts = new Set();

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

for (const relativePath of manifests) {
  const manifest = JSON.parse(await readFile(resolve(root, relativePath), 'utf8'));
  assert(/^[a-z][a-z0-9-]*$/.test(manifest.id), `${relativePath}: invalid id`);
  assert(!seenIds.has(manifest.id), `${relativePath}: duplicate id ${manifest.id}`);
  assert(Number.isInteger(manifest.defaultPort), `${relativePath}: defaultPort must be an integer`);
  assert(!seenPorts.has(manifest.defaultPort), `${relativePath}: duplicate port ${manifest.defaultPort}`);
  assert(manifest.integration?.mode === 'external-link', `${relativePath}: integration must be external-link`);
  assert(manifest.publicPath?.startsWith('/'), `${relativePath}: publicPath must be absolute`);
  assert(manifest.healthPath?.startsWith('/'), `${relativePath}: healthPath must be absolute`);
  await access(resolve(root, manifest.dockerfile));

  for (const entry of manifest.environment ?? []) {
    assert(/^[A-Z][A-Z0-9_]*$/.test(entry.name), `${relativePath}: invalid environment name`);
    assert(typeof entry.required === 'boolean', `${relativePath}: required must be boolean`);
    assert(typeof entry.secret === 'boolean', `${relativePath}: secret must be boolean`);
  }

  seenIds.add(manifest.id);
  seenPorts.add(manifest.defaultPort);
}

console.log(`Validated ${manifests.length} standalone app manifests.`);
