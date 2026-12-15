import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const REG = 'data/registry';

export const readJson = (p, fallback = null) => {
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return fallback; }
};

export const writeJson = (p, doc) => writeFileSync(p, JSON.stringify(doc, null, 2) + '\n');

export function logFailure(sourceId, message, detail = null) {
  const path = join(REG, 'queue', 'failures.json');
  const doc = readJson(path, { version: '1.0.0', failures: [] });
  doc.failures.push({ ts: new Date().toISOString(), sourceId, message, detail });
  doc.updatedAt = new Date().toISOString();
  writeJson(path, doc);
}

export function touchSource(sourceId, status = 'ok') {
  const path = join(REG, 'sources.json');
  const doc = readJson(path);
  if (!doc) return;
  const s = doc.sources.find((x) => x.id === sourceId);
  if (s) { s.lastChecked = new Date().toISOString(); s.status = status; }
  doc.updatedAt = new Date().toISOString();
  writeJson(path, doc);
}

export function alreadyQueued(kind, uid, key, newValue) {
  const qdir = join(REG, 'queue');
  let files = [];
  try { files = readdirSync(qdir); } catch { return false; }
  for (const f of files) {
    if (!f.startsWith('candidates-') || !f.endsWith('.json')) continue;
    const doc = readJson(join(qdir, f));
    if (doc?.candidates?.some((c) => c.kind === kind && c.uid === uid && c.key === key && JSON.stringify(c.newValue) === JSON.stringify(newValue))) return true;
  }
  return false;
}

export function writeCandidates(sourceId, candidates) {
  mkdirSync(join(REG, 'queue'), { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `candidates-${sourceId}-${stamp}.json`;
  const path = join(REG, 'queue', fileName);
  writeJson(path, {
    version: '1.0.0',
    sourceId,
    generatedAt: new Date().toISOString(),
    note: 'Awaiting human review in admin dashboard. Nothing here is applied automatically.',
    candidates,
  });
  // Maintain the index the dev dashboard reads
  const indexPath = join(REG, 'queue', 'candidates-index.json');
  const index = readJson(indexPath, { version: '1.0.0', files: [] });
  if (!index.files.includes(fileName)) index.files.push(fileName);
  index.updatedAt = new Date().toISOString();
  writeJson(indexPath, index);
  return path;
}
