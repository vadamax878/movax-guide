import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { REG, readJson, logFailure, touchSource, alreadyQueued, writeCandidates } from './_shared.mjs';

const SOURCE_ID = 'official-wiki';
const BASE = 'https://www.whiteoutsurvival.wiki';
const UA = 'MOVAX-GUIDE-RegistryCollector/1.0 (fan encyclopedia research; respects robots.txt)';
const CACHE_DIR = join(REG, 'cache');
const REFRESH = process.argv.includes('--refresh');
const CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const ARABIC = /[\u0600-\u06FF]/;
const UI_STOPWORDS = new Set([
  'الرئيسية', 'معلومات أساسية', 'الأبطال', 'الفعاليات', 'العناصر', 'قاعدة البيانات', 'المظاهر',
  'المباني', 'بحث التقنيات', 'الحاسبة', 'الحيوانات الأليفة', 'الخبراء', 'العتاد', 'عتاد الحاكم',
  'تميمة الحاكم', 'عتاد البطل', 'التحالف', 'إقليم التحالف', 'تقنية التحالف', 'الحصن', 'المنشآت',
  'أخرى', 'الأخبار', 'رموز الهدايا', 'فن المعجبين', 'الجداول والأدلة', 'المعرض الرسمي', 'بحث',
  'العربية', 'كل الأبطال', 'الكل', 'نادر', 'ملحمي', 'كل الفعاليات', 'فعاليات التحالف',
  'فعاليات المبتدئين', 'الفعاليات الفردية', 'لا توجد فعاليات منشورة بعد.', 'ستظهر الفعاليات المعتمدة هنا.',
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchHtml(url, cacheName) {
  const cachePath = join(CACHE_DIR, cacheName);
  if (!REFRESH && existsSync(cachePath)) {
    const age = Date.now() - new Date(readFileSync(cachePath, 'utf8').match(/<!--cached:([^>]+)-->/)?.[1] ?? 0).getTime();
    if (age < CACHE_MAX_AGE_MS) return readFileSync(cachePath, 'utf8');
  }
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const html = await res.text();
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(cachePath, `<!--cached:${new Date().toISOString()}-->\n${html}`);
  return html;
}

function extractCards(html) {
  const cards = [];
  const re = /<a class="hero-card[^"]*" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  for (const m of html.matchAll(re)) {
    const strong = m[2].match(/<strong>([^<]+)<\/strong>/)?.[1]?.trim();
    if (!strong) continue;
    const img = m[2].match(/<img[^>]+src="([^"]+)"/)?.[1] ?? null;
    cards.push({ href: m[1], name: strong, img });
  }
  return cards;
}

const slugFromHref = (href) => {
  const seg = href.split('/').filter(Boolean).pop() ?? '';
  try { return decodeURIComponent(seg).replace(/-\d+$/, ''); } catch { return seg; }
};

try {
  mkdirSync(CACHE_DIR, { recursive: true });
  const entitiesDoc = readJson(join(REG, 'entities.json'));
  const namesDoc = readJson(join(REG, 'names.ar.json'));
  if (!entitiesDoc || !namesDoc) throw new Error('registry not seeded (run npm run seed:registry)');

  const bankAr = new Map(namesDoc.entries.map((e) => [e.uid, e.ar]));
  const now = new Date().toISOString();
  const prov = (url) => ({ sourceId: SOURCE_ID, sourceUrl: url, retrievedAt: now, confidence: 'medium', status: 'needs-review' });
  const candidates = [];
  const push = (c) => { if (!alreadyQueued(c.kind, c.uid, c.key, c.newValue)) candidates.push(c); };

  // ---- Heroes (AR list order zipped with EN slug order) ----
  await sleep(1200);
  const enHeroHtml = await fetchHtml(`${BASE}/hero`, 'wiki-en-hero.html');
  await sleep(2500);
  const arHeroHtml = await fetchHtml(`${BASE}/ar/hero`, 'wiki-ar-hero.html');
  const enCards = extractCards(enHeroHtml).filter((c) => c.href.startsWith('/hero/'));
  const arCards = extractCards(arHeroHtml).filter((c) => c.href.startsWith('/ar/hero/'));

  // EN/AR hero lists share ordering (verified: identical portrait sequence);
  // zip aligned pairs. Any extra cards are reported, never guessed.
  {
    const heroSlugSet = new Set(entitiesDoc.entities.heroes.map((h) => h.slug));
    const heroByEnName = new Map(entitiesDoc.entities.heroes.map((h) => [h.name.en, h.slug]));
    const pairs = Math.min(enCards.length, arCards.length);
    let unresolved = 0;
    for (let i = 0; i < pairs; i++) {
      let slug = slugFromHref(enCards[i].href);
      if (!heroSlugSet.has(slug)) slug = heroByEnName.get(enCards[i].name) ?? null;
      if (!slug) { unresolved++; continue; }
      const uid = `hero:${slug}`;
      const current = bankAr.get(uid) ?? null;
      if (current !== arCards[i].name) {
        push({ kind: 'name-ar-candidate', uid, key: 'name.ar', oldValue: current, newValue: arCards[i].name, zipIndex: i, enName: enCards[i].name, ...prov(`${BASE}/ar/hero`) });
      }
    }
    const extra = Math.abs(enCards.length - arCards.length);
    console.log(`[wiki-collector] heroes: EN=${enCards.length} AR=${arCards.length} pairs=${pairs} unresolved=${unresolved} extra=${extra}`);
    if (extra > 0) {
      logFailure(SOURCE_ID, `hero list size differs EN=${enCards.length} AR=${arCards.length}; zipped ${pairs} aligned pairs, extras ignored`, { en: enCards.length, ar: arCards.length });
    }
  }

  // ---- Events (AR list only; exact-string matching, see below) ----
  await sleep(2500);
  const arEventHtml = await fetchHtml(`${BASE}/ar/event`, 'wiki-ar-event.html');
  const arEventCards = extractCards(arEventHtml).filter((c) => c.href.startsWith('/ar/event/'));

  // AR event hrefs use wp-ids (no shared key with EN slugs, different ordering):
  // match by exact Arabic name against the project's current Arabic names.
  // Matches become 'name-ar-confirm' candidates (upgrade to official on approval);
  // unmatched AR names are saved to cache for later detail-page mapping (Phase 2).
  {
    const byArName = new Map(entitiesDoc.entities.events.map((e) => [e.name.ar, e.slug]).filter(([ar]) => ar));
    const unmatched = [];
    let confirmed = 0;
    for (const card of arEventCards) {
      const slug = byArName.get(card.name);
      if (!slug) { unmatched.push(card.name); continue; }
      const uid = `event:${slug}`;
      confirmed++;
      push({ kind: 'name-ar-confirm', uid, key: 'name.ar', oldValue: bankAr.get(uid) ?? null, newValue: card.name, matchedBy: 'exact-string', ...prov(`${BASE}/ar/event`) });
    }
    writeFileSync(join(CACHE_DIR, 'wiki-ar-events-unmatched.json'), JSON.stringify({ generatedAt: now, unmatched }, null, 2) + '\n');
    console.log(`[wiki-collector] events: AR=${arEventCards.length} exact-matched=${confirmed} unmatched=${unmatched.length} (cached)`);
  }

  let outPath = null;
  if (candidates.length) outPath = writeCandidates(SOURCE_ID, candidates);
  touchSource(SOURCE_ID, 'ok');
  console.log(`[wiki-collector] candidates: ${candidates.length} -> ${outPath ?? '(none written)'}`);
} catch (err) {
  logFailure(SOURCE_ID, `wiki-collector failed: ${err.message}`);
  touchSource(SOURCE_ID, 'error');
  console.error(`[wiki-collector] FAILED: ${err.message} (logged; registry untouched)`);
  process.exit(1);
}
