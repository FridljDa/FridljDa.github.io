// Fails unless every package version that is new in a package-lock.json was
// published at least MIN_DAYS ago. Dependabot's cooldown covers the package it
// updates; this also covers the packages that one pulls in.
//
// Usage: node check-dependency-age.mjs <old package-lock.json> <new package-lock.json>
import { readFileSync } from 'node:fs';

const MIN_DAYS = 14;
const REGISTRY = 'https://registry.npmjs.org/';

function versions(path) {
  const found = new Map();
  for (const [location, entry] of Object.entries(JSON.parse(readFileSync(path, 'utf8')).packages)) {
    if (!location || entry.link) continue;
    const name = entry.name ?? location.split('node_modules/').pop();
    found.set(`${name}@${entry.version} ${entry.resolved ?? ''} ${entry.integrity ?? ''}`, { name, ...entry });
  }
  return found;
}

const [oldLock, newLock] = process.argv.slice(2);
const before = versions(oldLock);
const added = [...versions(newLock)].filter(([key]) => !before.has(key)).map(([, entry]) => entry);

const problems = [];
await Promise.all(
  added.map(async ({ name, version, resolved, inBundle }) => {
    const id = `${name}@${version}`;
    // A bundled package ships inside its parent, whose age is checked.
    if (inBundle) return;
    if (!resolved?.startsWith(`${REGISTRY}${name}/-/`)) return problems.push(`${id}: not from the npm registry`);
    const response = await fetch(REGISTRY + name.replace('/', '%2F'));
    const published = response.ok && (await response.json()).time?.[version];
    if (!published) return problems.push(`${id}: no publish date found`);
    const days = Math.floor((Date.now() - Date.parse(published)) / 86_400_000);
    console.log(`${id}: ${days} days old`);
    if (!(days >= MIN_DAYS)) problems.push(`${id}: only ${days} days old`);
  })
);

if (problems.length) {
  console.error(`Not merging:\n${problems.join('\n')}`);
  process.exit(1);
}
