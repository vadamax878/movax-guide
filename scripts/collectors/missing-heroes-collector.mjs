// Fetches official-wiki hero detail pages (EN+AR) for heroes missing from the
// pinned library (jordan/nikola/aisha), parses skill rows, upserts registry
// facts (single-source => needs-review) and syncs skills into src/data/heroes.ts.
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson, writeJson } from './_shared.mjs';

const UA = 'MOVAX-GUIDE-RegistryCollector/1.0 (fan encyclopedia research; respects robots.txt)';
const BASE = 'https://www.whiteoutsurvival.wiki';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = new Date().toISOString();
const SLUGS = ['jordan', 'nikola', 'aisha'];

// ---------- Backup ----------
const stamp = now.replace(/[:.]/g, '-');
const backupDir = join(REG, 'backups', `missing-heroes-${stamp}`);
mkdirSync(backupDir, { recursive: true });
for (const f of ['entities.json', 'names.ar.json', 'facts.json', 'changelog.jsonl']) {
  const src = join(REG, f);
  if (existsSync(src)) copyFileSync(src, join(backupDir, f));
}
copyFileSync('src/data/heroes.ts', join(backupDir, 'heroes.ts.bak'));
console.log(`Backup: ${backupDir}`);

// AR detail href per hero: find AR list card whose displayed name equals the
// verified Arabic name in the names bank (hrefs are localized slugs).
const arList = readFileSync(join(REG, 'cache', 'wiki-ar-hero.html'), 'utf8');
const namesDocPre = readJson(join(REG, 'names.ar.json'));
const arNameBySlug = new Map(namesDocPre.entries.map((e) => [e.uid, e.ar]));
function arHrefFor(slug) {
  const arName = arNameBySlug.get(`hero:${slug}`);
  const re = /<a class="hero-card" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(arList)) !== null) {
    const strong = m[2].match(/<strong>([\s\S]*?)<\/strong>/i)?.[1]?.trim();
    if (strong && arName && strong === arName) return m[1];
  }
  return null;
}

const decode = (s) => s
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

function parseSkills(html) {
  const groups = { exploration: [], expedition: [], talent: [] };
  let current = 'exploration';
  const tokenRe = /<h2>([^<]*(?:skills|talent)[^<]*)<\/h2>|<article class="hero-skill-row">([\s\S]*?)<\/article>/gi;
  let m;
  while ((m = tokenRe.exec(html)) !== null) {
    if (m[1]) {
      const h = m[1].toLowerCase();
      if (h.includes('expedition') || h.includes('بعثة') || h.includes('استكشاف')) current = h.includes('expedition') || h.includes('بعثة') ? 'expedition' : 'exploration';
      else if (h.includes('talent') || h.includes('موهبة')) current = 'talent';
      else if (h.includes('exploration')) current = 'exploration';
      continue;
    }
    const inner = m[2];
    const name = decode(inner.match(/<h3>([\s\S]*?)<\/h3>/i)?.[1] ?? '');
    const desc = decode(inner.match(/<div class="entry-richtext">([\s\S]*?)<\/div>/i)?.[1] ?? '');
    if (name) groups[current].push({ name, description: desc });
  }
  return groups;
}

async function fetchPage(path) {
  const res = await fetch(BASE + path, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  if (!res.ok) throw new Error(`${path} HTTP ${res.status}`);
  return res.text();
}

const factsDoc = readJson(join(REG, 'facts.json'));
const factIdx = new Map(factsDoc.facts.map((f) => [`${f.uid}|${f.key}`, f]));
let heroesText = readFileSync('src/data/heroes.ts', 'utf8');
const results = [];

for (const slug of SLUGS) {
  try {
    const enHtml = await fetchPage(`/hero/${slug}`);
    writeFileSync(join(REG, 'cache', `wiki-en-hero-${slug}.html`), enHtml);
    await sleep(900);
    const enSkills = parseSkills(enHtml);
    const hrefAr = arHrefFor(slug);
    let arSkills = { exploration: [], expedition: [], talent: [] };
    if (hrefAr) {
      const arHtml = await fetchPage(hrefAr);
      writeFileSync(join(REG, 'cache', `wiki-ar-hero-${slug}.html`), arHtml);
      await sleep(900);
      arSkills = parseSkills(arHtml);
    }
    const uid = `hero:${slug}`;
    const value = {
      exploration: enSkills.exploration.map((s, i) => ({ name: s.name, description: s.description, nameAr: arSkills.exploration[i]?.name ?? null, descriptionAr: arSkills.exploration[i]?.description ?? null })),
      expedition: enSkills.expedition.map((s, i) => ({ name: s.name, description: s.description, nameAr: arSkills.expedition[i]?.name ?? null, descriptionAr: arSkills.expedition[i]?.description ?? null })),
    };
    if (enSkills.talent.length) value.talent = enSkills.talent.map((s, i) => ({ name: s.name, description: s.description, nameAr: arSkills.talent[i]?.name ?? null, descriptionAr: arSkills.talent[i]?.description ?? null }));

    const entry = {
      uid, key: 'skills', value,
      sourceId: 'official-wiki', sourceUrl: `${BASE}/hero/${slug}`,
      retrievedAt: now, sourceUpdatedAt: null, confidence: 'medium', status: 'needs-review',
    };
    const ex = factIdx.get(`${uid}|skills`);
    if (ex) Object.assign(ex, entry); else { factsDoc.facts.push(entry); factIdx.set(`${uid}|skills`, entry); }

    // Sync into site heroes.ts: replace the empty skills array in this hero's block.
    const skillEntries = [
      ...value.exploration.map((s, i) => ({ ...s, type: i === 0 ? 'active' : 'passive' })),
      ...value.expedition.map((s) => ({ ...s, type: 'expedition' })),
      ...(value.talent ?? []).map((s) => ({ ...s, type: 'passive' })),
    ].filter((s) => s.name);
    if (skillEntries.length) {
      const slugIdx = heroesText.indexOf(`slug: '${slug}'`);
      const emptyIdx = heroesText.indexOf('skills: []', slugIdx);
      if (slugIdx > 0 && emptyIdx > slugIdx && emptyIdx < slugIdx + 2000) {
        const literal = 'skills: [\n' + skillEntries.map((s) =>
          `      {\n        name: ${JSON.stringify(s.name)},\n        nameAr: ${JSON.stringify(s.nameAr ?? s.name)},\n        description: ${JSON.stringify(s.description)},\n        descriptionAr: ${JSON.stringify(s.descriptionAr ?? s.description)},\n        type: '${s.type}',\n      }`).join(',\n') + '\n    ]';
        heroesText = heroesText.slice(0, emptyIdx) + literal + heroesText.slice(emptyIdx + 'skills: []'.length);
      }
    }
    const total = value.exploration.length + value.expedition.length + (value.talent?.length ?? 0);
    results.push(`${slug}: skills=${total} (expl=${value.exploration.length} expd=${value.expedition.length} talent=${value.talent?.length ?? 0}) arHref=${hrefAr ?? 'none'}`);
    console.log(results[results.length - 1]);
  } catch (err) {
    results.push(`${slug}: FAILED ${err.message}`);
    console.log(results[results.length - 1]);
  }
}

factsDoc.updatedAt = now;
writeJson(join(REG, 'facts.json'), factsDoc);
writeFileSync('src/data/heroes.ts', heroesText);
appendFileSync(join(REG, 'changelog.jsonl'), JSON.stringify({
  ts: now, action: 'missing-heroes-skills-ingested',
  detail: results.join(' | '), sourceId: 'official-wiki',
}) + '\n');
console.log('done');
