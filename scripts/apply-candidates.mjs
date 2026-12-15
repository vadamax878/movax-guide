import { existsSync, mkdirSync, readdirSync, readFileSync, copyFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson, writeJson } from './collectors/_shared.mjs';

const now = new Date().toISOString();
const decisionsDoc = readJson(join(REG, 'queue', 'decisions.json'));
const decisions = decisionsDoc?.decisions ?? [];
const approved = decisions.filter((d) => d.action === 'approve');

if (!approved.length) {
  console.log('No approved decisions in queue/decisions.json — nothing applied, registry untouched.');
  process.exit(0);
}

// Load all candidate files
const candidates = [];
for (const f of readdirSync(join(REG, 'queue'))) {
  if (!f.startsWith('candidates-') || !f.endsWith('.json')) continue;
  const doc = readJson(join(REG, 'queue', f));
  for (const c of doc?.candidates ?? []) candidates.push({ ...c, _file: f });
}
const findCandidate = (d) =>
  candidates.find((c) => c.uid === d.uid && c.kind === d.kind && c.key === d.key && JSON.stringify(c.newValue) === JSON.stringify(d.newValue));

// ---------- Backup first (rollback guarantee) ----------
const stamp = now.replace(/[:.]/g, '-');
const backupDir = join(REG, 'backups', stamp);
mkdirSync(backupDir, { recursive: true });
for (const f of ['entities.json', 'names.ar.json', 'facts.json', 'sources.json', 'changelog.jsonl']) {
  const src = join(REG, f);
  if (existsSync(src)) copyFileSync(src, join(backupDir, f));
}
console.log(`Backup written to ${backupDir}`);

// ---------- Load registry ----------
const entitiesDoc = readJson(join(REG, 'entities.json'));
const namesDoc = readJson(join(REG, 'names.ar.json'));
const factsDoc = readJson(join(REG, 'facts.json'));
const allEntities = [...entitiesDoc.entities.heroes, ...entitiesDoc.entities.events, ...(entitiesDoc.entities.generations ?? [])];
const entByUid = new Map(allEntities.map((e) => [e.uid, e]));
const nameByUid = new Map(namesDoc.entries.map((e) => [e.uid, e]));

const changelog = [];
let applied = 0;
let noop = 0;
let missing = 0;

for (const d of approved) {
  const c = findCandidate(d);
  if (!c) { missing++; console.log(`SKIP (candidate not found): ${d.uid} ${d.kind}`); continue; }

  if (c.kind === 'fact-new' || c.kind === 'fact-update') {
    const existing = factsDoc.facts.find((f) => f.uid === c.uid && f.key === c.key);
    // Single-source approval NEVER marks a fact confirmed/official.
    // 'confirmed' requires explicit cross-check evidence (candidate.crossChecked === true).
    const crossChecked = c.crossChecked === true || (c.agreeingSources ?? 0) >= 2;
    const entry = {
      uid: c.uid, key: c.key, value: c.newValue,
      sourceId: c.sourceId, sourceUrl: c.sourceUrl ?? null,
      retrievedAt: c.retrievedAt ?? now, sourceUpdatedAt: null,
      confidence: c.confidence ?? 'medium',
      status: crossChecked ? 'confirmed' : 'needs-review',
      approvedBy: 'human-review', approvedAt: now,
    };
    if (existing && JSON.stringify(existing.value) === JSON.stringify(c.newValue) && existing.status === entry.status) { noop++; continue; }
    if (existing && existing.status === 'confirmed' && !crossChecked && JSON.stringify(existing.value) !== JSON.stringify(c.newValue)) {
      // Never overwrite a confirmed fact with a single-source differing value — flag conflict.
      existing.status = 'conflicting';
      changelog.push({ ts: now, action: 'fact-conflict-flagged', uid: c.uid, key: c.key, keptValue: existing.value, rejectedValue: c.newValue, sourceId: c.sourceId });
      missing++;
      continue;
    }
    if (existing) Object.assign(existing, entry); else factsDoc.facts.push(entry);
    // Mirror structural hero attrs onto the entity
    const ent = entByUid.get(c.uid);
    if (ent && ['generation', 'rarity', 'troopClass'].includes(c.key)) ent.attrs[c.key] = c.newValue;
    changelog.push({ ts: now, action: 'fact-applied', uid: c.uid, key: c.key, oldValue: c.oldValue ?? null, newValue: c.newValue, sourceId: c.sourceId });
    applied++;
  } else if (c.kind === 'name-ar-candidate') {
    // Guard: zip-tail suspects (misaligned EN/AR list pairing) need explicit force in the decision.
    if ((c.zipIndex ?? -1) >= 63 && d.force !== true) {
      console.log(`BLOCKED (suspect zip pairing, needs force:true): ${c.uid} ${c.enName ?? ''} -> ${c.newValue}`);
      missing++;
      changelog.push({ ts: now, action: 'name-ar-blocked-suspect-zip', uid: c.uid, rejectedValue: c.newValue, sourceId: c.sourceId });
      continue;
    }
    const entry = nameByUid.get(c.uid);
    if (!entry) { missing++; continue; }
    if (entry.ar === c.newValue && (entry.status === 'verified' || entry.status === 'official')) { noop++; continue; }
    const prev = entry.ar;
    entry.ar = c.newValue;
    // Human approval + ONE source = 'verified', never 'official' (official = in-game/multi-source).
    entry.status = 'verified';
    entry.sourceId = c.sourceId;
    entry.sourceUrl = c.sourceUrl ?? null;
    entry.updatedAt = now;
    const ent = entByUid.get(c.uid);
    if (ent) { ent.name.ar = c.newValue; ent.name.arStatus = 'verified'; }
    changelog.push({ ts: now, action: 'name-ar-applied-verified', uid: c.uid, oldValue: prev, newValue: c.newValue, sourceId: c.sourceId });
    applied++;
  } else if (c.kind === 'name-ar-confirm') {
    const entry = nameByUid.get(c.uid);
    if (!entry) { missing++; continue; }
    if (entry.status === 'verified' || entry.status === 'official') { noop++; continue; }
    entry.status = 'verified';
    entry.sourceId = c.sourceId;
    entry.sourceUrl = c.sourceUrl ?? null;
    entry.updatedAt = now;
    const ent = entByUid.get(c.uid);
    if (ent) ent.name.arStatus = 'verified';
    changelog.push({ ts: now, action: 'name-ar-confirmed-verified', uid: c.uid, ar: entry.ar, sourceId: c.sourceId });
    applied++;
  } else {
    console.log(`SKIP (unsupported kind in Phase 1 apply): ${c.kind} ${c.uid}`);
    missing++;
  }
}

// ---------- Persist ----------
factsDoc.updatedAt = now;
namesDoc.updatedAt = now;
entitiesDoc.generatedAt = now;
writeJson(join(REG, 'facts.json'), factsDoc);
writeJson(join(REG, 'names.ar.json'), namesDoc);
writeJson(join(REG, 'entities.json'), entitiesDoc);
if (changelog.length) appendFileSync(join(REG, 'changelog.jsonl'), changelog.map((l) => JSON.stringify(l)).join('\n') + '\n');

console.log(`Applied: ${applied} | no-op (already applied): ${noop} | skipped/missing: ${missing}`);
console.log(`Changelog entries appended: ${changelog.length}. Rollback: copy ${backupDir} back over data/registry (or use git).`);
