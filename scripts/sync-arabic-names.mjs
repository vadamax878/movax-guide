// Syncs verified Arabic names (names bank) into site data files (heroes/events
// nameAr), sets troop-type Arabic names from official-wiki badges, and ingests
// site-sourced skill facts for heroes missing from the pinned library.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson, writeJson } from './collectors/_shared.mjs';

const now = new Date().toISOString();
const stamp = now.replace(/[:.]/g, '-');
const backupDir = join(REG, 'backups', `sync-arnames-${stamp}`);
mkdirSync(backupDir, { recursive: true });
for (const f of ['entities.json', 'names.ar.json', 'facts.json', 'changelog.jsonl']) {
  const src = join(REG, f);
  if (existsSync(src)) copyFileSync(src, join(backupDir, f));
}

const namesDoc = readJson(join(REG, 'names.ar.json'));
const entitiesDoc = readJson(join(REG, 'entities.json'));
const factsDoc = readJson(join(REG, 'facts.json'));
const nameByUid = new Map(namesDoc.entries.map((n) => [n.uid, n]));

// ---------- Troop-type names (official wiki AR badges: المشاة/الرماة...) ----------
const TROOP_AR = { infantry: 'المشاة', lancer: 'الرماح', marksman: 'الرماة' };
for (const [slug, ar] of Object.entries(TROOP_AR)) {
  const uid = `troop:${slug}`;
  const entry = nameByUid.get(uid);
  if (entry && !entry.ar) {
    entry.ar = ar;
    entry.status = 'verified';
    entry.sourceId = 'official-wiki';
    entry.sourceUrl = 'https://www.whiteoutsurvival.wiki/ar/hero';
    entry.updatedAt = now;
    const ent = entitiesDoc.entities.troops.find((t) => t.uid === uid);
    if (ent) { ent.name.ar = ar; ent.name.arStatus = 'verified'; }
  }
}

// ---------- Mirror verified names into ALL entities (apply script only mirrors heroes/events/gens) ----------
let mirrored = 0;
for (const list of Object.values(entitiesDoc.entities)) {
  if (!Array.isArray(list)) continue;
  for (const ent of list) {
    const entry = nameByUid.get(ent.uid);
    if (entry?.ar && (entry.status === 'verified' || entry.status === 'official')) {
      if (ent.name?.ar !== entry.ar) mirrored++;
      ent.name = { ...(ent.name ?? {}), ar: entry.ar, arStatus: entry.status };
    }
  }
}

// ---------- Sync nameAr into src data ----------
function syncFile(path, uidPrefix) {
  let text = readFileSync(path, 'utf8');
  let changed = 0;
  const slugRe = /slug:\s*'([^']+)'/g;
  let m;
  const edits = [];
  while ((m = slugRe.exec(text)) !== null) {
    const slug = m[1];
    const entry = nameByUid.get(`${uidPrefix}:${slug}`);
    if (!entry?.ar || (entry.status !== 'verified' && entry.status !== 'official')) continue;
    const after = text.slice(m.index);
    const nameArMatch = after.match(/nameAr:\s*'((?:[^'\\]|\\.)*)'/);
    if (!nameArMatch) continue;
    const current = nameArMatch[1].replace(/\\'/g, "'");
    if (current === entry.ar) continue;
    // Replace the WHOLE `nameAr: '...'` match (start at its first character).
    const start = m.index + nameArMatch.index;
    edits.push({ start, end: start + nameArMatch[0].length, replacement: `nameAr: '${entry.ar.replace(/'/g, "\\'")}'` });
    changed++;
  }
  // Apply from last to first to keep offsets valid.
  for (const e of edits.sort((a, b) => b.start - a.start)) {
    text = text.slice(0, e.start) + e.replacement + text.slice(e.end);
  }
  if (changed) writeFileSync(path, text);
  return changed;
}
const heroesChanged = syncFile('src/data/heroes.ts', 'hero');
const eventsChanged = syncFile('src/data/events.ts', 'event');

// ---------- Site-skill facts for heroes without a skills fact ----------
const haveSkills = new Set(factsDoc.facts.filter((f) => f.key === 'skills').map((f) => f.uid));
const heroesText = readFileSync('src/data/heroes.ts', 'utf8');
let skillsIngested = 0;
for (const hero of entitiesDoc.entities.heroes) {
  if (haveSkills.has(hero.uid)) continue;
  const slugIdx = heroesText.indexOf(`slug: '${hero.slug}'`);
  if (slugIdx < 0) continue;
  const segment = heroesText.slice(slugIdx, heroesText.indexOf('exclusiveGear', slugIdx) > 0 ? heroesText.indexOf('exclusiveGear', slugIdx) : slugIdx + 6000);
  const skills = [];
  const skillRe = /name:\s*'([^']*)',\s*\n\s*nameAr:\s*'([^']*)',\s*\n\s*description:\s*(?:'([^']*)'|"((?:[^"\\]|\\.)*)")/g;
  let sm;
  while ((sm = skillRe.exec(segment)) !== null) {
    skills.push({ name: sm[1], nameAr: sm[2], descriptionEn: sm[3] ?? sm[4] });
  }
  if (!skills.length) continue;
  factsDoc.facts.push({
    uid: hero.uid, key: 'skills',
    value: { source: 'movax-existing', exploration: skills },
    sourceId: 'movax-existing',
    sourceUrl: 'https://github.com/vadamax878/movax-guide/blob/main/src/data/heroes.ts',
    retrievedAt: now, sourceUpdatedAt: null, confidence: 'low', status: 'needs-review',
  });
  skillsIngested++;
}

factsDoc.updatedAt = now;
namesDoc.updatedAt = now;
writeJson(join(REG, 'facts.json'), factsDoc);
writeJson(join(REG, 'names.ar.json'), namesDoc);
writeJson(join(REG, 'entities.json'), entitiesDoc);
const entry = {
  ts: now, action: 'sync-arabic-names-to-site',
  detail: `heroesNameArSynced=${heroesChanged} eventsNameArSynced=${eventsChanged} siteSkillsIngested=${skillsIngested} entitiesMirrored=${mirrored}`,
  sourceId: 'official-wiki',
};
appendFileSync(join(REG, 'changelog.jsonl'), JSON.stringify(entry) + '\n');
console.log(entry.detail);
console.log(`Backup: ${backupDir}`);
