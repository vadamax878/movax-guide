import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson } from './collectors/_shared.mjs';

const errors = [];
const warnings = [];

const entitiesDoc = readJson(join(REG, 'entities.json'));
const namesDoc = readJson(join(REG, 'names.ar.json'));
const factsDoc = readJson(join(REG, 'facts.json'));
const sourcesDoc = readJson(join(REG, 'sources.json'));
if (!entitiesDoc || !namesDoc || !factsDoc || !sourcesDoc) {
  console.error('Registry files missing/invalid JSON. Run: npm run seed:registry');
  process.exit(1);
}

const allEntities = Object.values(entitiesDoc.entities).flat();
const entByUid = new Map();

// 1) UID uniqueness + slug uniqueness per section
const seenUids = new Set();
for (const e of allEntities) {
  if (seenUids.has(e.uid)) errors.push(`Duplicate uid: ${e.uid}`);
  seenUids.add(e.uid);
  entByUid.set(e.uid, e);
}
for (const [section, list] of Object.entries(entitiesDoc.entities)) {
  const slugs = new Set();
  for (const e of list) {
    if (slugs.has(e.slug)) errors.push(`Duplicate slug in ${section}: ${e.slug}`);
    slugs.add(e.slug);
  }
}

// 2) Names bank coverage + duplicates
const nameByUid = new Map();
for (const n of namesDoc.entries) {
  if (nameByUid.has(n.uid)) errors.push(`Duplicate names-bank entry: ${n.uid}`);
  nameByUid.set(n.uid, n);
  if (n.status === 'official' && !n.sourceUrl) warnings.push(`Official name without sourceUrl: ${n.uid}`);
}
for (const e of allEntities) {
  if (!nameByUid.has(e.uid) && !String(e.uid).startsWith('generation:')) {
    errors.push(`Entity without names-bank entry: ${e.uid}`);
  }
}
// Duplicate approved Arabic names across different entities
const arOwners = new Map();
for (const n of namesDoc.entries) {
  if (!n.ar) continue;
  const key = n.ar;
  if (!arOwners.has(key)) arOwners.set(key, []);
  arOwners.get(key).push(n.uid);
}
for (const [ar, uids] of arOwners) {
  if (uids.length > 1) warnings.push(`Same Arabic name for multiple entities: "${ar}" -> ${uids.join(', ')}`);
}

// 3) Facts reference valid entities + statuses
const validStatuses = new Set(['confirmed', 'needs-review', 'conflicting']);
for (const f of factsDoc.facts) {
  if (!entByUid.has(f.uid)) errors.push(`Fact references unknown uid: ${f.uid} (${f.key})`);
  if (!validStatuses.has(f.status)) errors.push(`Fact with invalid status: ${f.uid} ${f.key} = ${f.status}`);
}

// 4) Image refs exist locally
let imageRefs = 0;
for (const e of allEntities) {
  for (const ref of Object.values(e.imageRefs ?? {})) {
    if (!ref) continue;
    imageRefs++;
    if (/^https?:\/\//i.test(ref)) { errors.push(`External image URL in registry: ${e.uid} -> ${ref}`); continue; }
    if (!existsSync(join('public', ref.replace(/^\//, '')))) errors.push(`Missing image file: ${e.uid} -> ${ref}`);
  }
}

// 5) Constants terms match the bank (verified terms only)
try {
  const constants = readFileSync('src/constants.ts', 'utf8');
  const labelAr = (key) => constants.match(new RegExp(`${key}: \\{[^}]*labelAr: '([^']+)'`))?.[1] ?? null;
  const termChecks = [
    ['term:troop-infantry', labelAr('infantry')],
    ['term:troop-lancer', labelAr('lancer')],
    ['term:troop-marksman', labelAr('marksman')],
    ['term:rarity-rare', labelAr('rare')],
    ['term:rarity-epic', labelAr('epic')],
    ['term:rarity-mythic', labelAr('mythic')],
    ['term:battle-bear-leader', labelAr('bear_leader')],
    ['term:battle-bear-join', labelAr('bear_join')],
  ];
  for (const [uid, siteValue] of termChecks) {
    const bank = nameByUid.get(uid);
    if (bank && siteValue && bank.ar !== siteValue) {
      warnings.push(`constants.ts mismatch for ${uid}: site="${siteValue}" bank="${bank.ar}" (status=${bank.status})`);
    }
  }
} catch { warnings.push('Could not read src/constants.ts for term check'); }

// 6) Sources sanity
for (const s of sourcesDoc.sources) {
  if (!s.id || !s.url) errors.push(`Source missing id/url: ${JSON.stringify(s)}`);
}
if (sourcesDoc.sources.some((s) => /wosunraveled/i.test(s.url ?? ''))) {
  errors.push('Excluded source present in sources.json (owner decision: excluded permanently)');
}

const official = namesDoc.entries.filter((e) => e.status === 'official').length;
const unverified = namesDoc.entries.filter((e) => e.status === 'existing-unverified').length;
const needsReview = namesDoc.entries.filter((e) => e.status === 'needs-review').length;

console.log(`Entities: ${allEntities.length} | Names bank: ${namesDoc.entries.length} (official=${official}, existing-unverified=${unverified}, needs-review=${needsReview})`);
console.log(`Facts: ${factsDoc.facts.length} | Image refs checked: ${imageRefs}`);
console.log(`Warnings: ${warnings.length}`);
for (const w of warnings.slice(0, 25)) console.log('  WARN:', w);
console.log(`Errors: ${errors.length}`);
for (const e of errors.slice(0, 25)) console.log('  ERR:', e);

if (errors.length) process.exit(1);
console.log('ENCYCLOPEDIA VERIFY OK');
