import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LIB = 'node_modules/whiteout-survival-data';
const PUB = 'public/images';

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

// Prefer WebP sibling when present; always keep original path
function resolveImg(imgPath) {
  if (!imgPath) return null;
  const local = join(PUB, imgPath.replace(/^\/images\//, ''));
  const webp = local.replace(/\.(png|jpe?g)$/i, '.webp');
  if (existsSync(webp)) return { image: webp.replace(/\\/g, '/').replace(/^public/, ''), original: imgPath, format: 'webp' };
  return { image: imgPath, original: imgPath, format: imgPath.endsWith('.jpg') ? 'jpg' : 'png' };
}

// ---------- Project data (existing IDs/slugs — read-only linkage) ----------
const heroesTs = readFileSync('src/data/heroes.ts', 'utf8');
const heroBlocks = heroesTs.split(/(?=\n  \{\n    id: ')/);
const projectHeroes = [];
for (const block of heroBlocks) {
  const id = block.match(/id: '([^']+)'/)?.[1];
  if (!id) continue;
  const slug = block.match(/slug: '([^']+)'/)?.[1] ?? id;
  const name = block.match(/name: '([^']+)'/)?.[1] ?? null;
  const nameAr = block.match(/nameAr: '([^']+)'/)?.[1] ?? null;
  const generation = Number(block.match(/generation: (\d+)/)?.[1] ?? 0) || null;
  const rarity = block.match(/rarity: '([^']+)'/)?.[1] ?? null;
  let skillNames = [];
  const sIdx = block.indexOf('skills:');
  const gIdx = block.indexOf('exclusiveGear:');
  if (sIdx >= 0 && gIdx > sIdx) {
    skillNames = [...block.slice(sIdx, gIdx).matchAll(/name: '([^']+)'/g)].map((m) => m[1]);
  }
  projectHeroes.push({ id, slug, name, nameAr, generation, rarity, skillNames });
}

const eventsTs = readFileSync('src/data/events.ts', 'utf8');
const projectEventSlugs = [...new Set([...eventsTs.matchAll(/slug: '([^']+)'/g)].map((m) => m[1]))];

// ---------- Library data ----------
const libHeroes = readJson(join(LIB, 'data/chief/heroes.json'));
const libHeroById = new Map(libHeroes.map((h) => [h.id, h]));
const libBuildings = readJson(join(LIB, 'data/chief/buildings.json'));
const libFacilities = readJson(join(LIB, 'data/chief/facilities.json'));
const libPets = readJson(join(LIB, 'data/chief/pets.json'));
const libItems = readJson(join(LIB, 'data/chief/items.json'));

const libEvents = new Map();
for (const f of readdirSync(join(LIB, 'data/events'))) {
  if (!f.endsWith('.json')) continue;
  try {
    const e = readJson(join(LIB, 'data/events', f));
    if (e.id) libEvents.set(e.id, e);
  } catch { /* skip malformed */ }
}

const EVENT_RENAMES = {
  'bear-trap': 'bear-hunt',
  'fishing-event': 'fishing-tournament',
  'flame-and-fangs': 'flame-and-fang',
  'hall-of-chiefs': 'hall-of-chief',
  'mias-fortune': 'mia-fortune',
  'state-of-power': 'svs-state-of-power',
  'tundra-trading-station': 'tundra-trading-station-guide',
  'tundra-album': 'tundra-album-2',
  'heroes-mission': 'heros-mission',
  'dream-memory': 'dreamscape-memory', // probable match
};

const GENERIC_SHARD = {
  rare: '/images/items/rare-general-hero-shard.png',
  epic: '/images/items/epic-general-hero-shard.png',
  mythic: '/images/items/mythic-general-hero-shard.png',
};
const normRarity = (r) => (r === 'Legendary' ? 'mythic' : String(r).toLowerCase());

// ---------- Heroes ----------
const heroesBySlug = {};
const missingHeroes = [];
const missingShards = [];
for (const ph of projectHeroes) {
  const lh = libHeroById.get(ph.slug) ?? libHeroById.get(ph.id);
  if (!lh) {
    missingHeroes.push({ slug: ph.slug, id: ph.id, name: ph.name, nameAr: ph.nameAr, generation: ph.generation, reason: 'hero not in whiteout-survival-data (library ends at Generation 17)', currentFallback: `/images/heroes/${ph.slug}.svg` });
    continue;
  }
  const rarity = normRarity(lh.rarity ?? ph.rarity);
  let shard = lh.shardImg ? { ...resolveImg(lh.shardImg), source: 'individual' } : null;
  if (!shard) {
    const generic = GENERIC_SHARD[rarity];
    shard = generic ? { ...resolveImg(generic), source: 'generic-by-rarity' } : null;
    missingShards.push({ slug: ph.slug, name: lh.name, rarity, genericShard: generic });
  }
  const libSkills = [...(lh.skills?.exploration ?? []), ...(lh.skills?.expedition ?? [])];
  const skills = libSkills.map((s) => ({
    name: s.name ?? null,
    matchedInProject: ph.skillNames.includes(s.name),
    ...(resolveImg(s.img) ?? {}),
  }));
  // Fallback: register any skill image files present on disk but absent from JSON
  const heroDirName = lh.img ? lh.img.split('/')[3] : null;
  if (heroDirName) {
    const known = new Set(skills.map((s) => s.original));
    const sDir = join(PUB, 'heroes', heroDirName, 'skills');
    if (existsSync(sDir)) {
      for (const f of readdirSync(sDir).filter((x) => /\.(png|jpe?g)$/i.test(x)).sort()) {
        const p = `/images/heroes/${heroDirName}/skills/${f}`;
        if (!known.has(p)) skills.push({ name: f.replace(/\.(png|jpe?g)$/i, '').split('-').slice(1).join('-') || f, matchedInProject: false, source: 'file-scan', ...resolveImg(p) });
      }
    }
  }
  const weapon = lh.exclusiveWeapon?.img ? resolveImg(lh.exclusiveWeapon.img) : null;
  // All copied weapon-form images for this hero (intermediate forms included)
  let weapons = [];
  if (heroDirName) {
    const wDir = join(PUB, 'heroes', heroDirName, 'weapons');
    if (existsSync(wDir)) {
      weapons = readdirSync(wDir)
        .filter((f) => /\.(png|jpe?g)$/i.test(f))
        .sort()
        .map((f) => ({ file: f, ...resolveImg(`/images/heroes/${heroDirName}/weapons/${f}`) }));
    }
  }
  heroesBySlug[ph.slug] = {
    id: ph.id,
    slug: ph.slug,
    name: lh.name ?? ph.name,
    nameAr: ph.nameAr,
    generation: ph.generation,
    rarity,
    portrait: resolveImg(lh.img),
    shard,
    skills,
    weapon,
    weapons,
  };
}

// ---------- Events ----------
const eventsBySlug = {};
const missingEvents = [];
for (const slug of projectEventSlugs) {
  const libId = EVENT_RENAMES[slug] ?? slug;
  const le = libEvents.get(libId);
  let imgPath = le?.img ?? null;
  if (!imgPath) {
    // Library has some images without a matching event JSON — fall back to file existence
    const candidate = `/images/events/${libId}.png`;
    if (existsSync(join(PUB, candidate.replace(/^\/images\//, '')))) imgPath = candidate;
  }
  if (!imgPath) {
    missingEvents.push({ slug, reason: 'no image in whiteout-survival-data', libraryIdTried: libId });
    continue;
  }
  eventsBySlug[slug] = {
    slug,
    libraryId: libId,
    renamed: libId !== slug,
    name: le?.name ?? null,
    ...resolveImg(imgPath),
  };
}

// ---------- Buildings / facilities / pets / items ----------
const mapWithImg = (arr) => {
  const byId = {};
  const missing = [];
  for (const e of arr) {
    if (e.img) byId[e.id] = { id: e.id, name: e.name ?? null, ...resolveImg(e.img) };
    else missing.push({ id: e.id, name: e.name ?? null, reason: 'no img in whiteout-survival-data' });
  }
  return { byId, missing };
};

const buildings = mapWithImg(libBuildings);
// Attach Fire Crystal (FC) building variants copied from the library
{
  const normKey = (s) => s.replace(/[^a-z0-9]/gi, '').toLowerCase();
  const byNorm = new Map(Object.keys(buildings.byId).map((id) => [normKey(id), id]));
  const bDir = join(PUB, 'buildings');
  if (existsSync(bDir)) {
    for (const f of readdirSync(bDir)) {
      if (!/_FC\.(png|jpe?g)$/i.test(f)) continue;
      const base = f.replace(/_FC\.(png|jpe?g)$/i, '');
      const id = byNorm.get(normKey(base));
      if (!id) continue;
      buildings.byId[id].variants ??= {};
      buildings.byId[id].variants.fireCrystal = resolveImg(`/images/buildings/${f}`);
    }
  }
}
const facilities = mapWithImg(libFacilities);
const items = mapWithImg(libItems);

const petsById = {};
for (const p of libPets) {
  const petSkills = (p.skills ?? []).map((s) => ({ name: s.name ?? null, ...(resolveImg(s.img) ?? {}) }));
  // Fallback: register skill image files present on disk (pets.json skill shape varies)
  const petDirName = p.img ? p.img.split('/')[3] : null;
  if (petDirName) {
    const known = new Set(petSkills.map((s) => s.original));
    const sDir = join(PUB, 'pets', petDirName, 'skills');
    if (existsSync(sDir)) {
      for (const f of readdirSync(sDir).filter((x) => /\.(png|jpe?g)$/i.test(x)).sort()) {
        const path = `/images/pets/${petDirName}/skills/${f}`;
        if (!known.has(path)) petSkills.push({ name: f.replace(/\.(png|jpe?g)$/i, '').split('-').slice(1).join('-') || f, source: 'file-scan', ...resolveImg(path) });
      }
    }
  }
  petsById[p.id] = {
    id: p.id,
    name: p.name ?? null,
    portrait: resolveImg(p.img),
    skills: petSkills,
  };
}

// ---------- Gear etc. folder indexes (copied files only) ----------
function folderIndex(folder) {
  const dir = join(PUB, folder);
  if (!existsSync(dir)) return [];
  const out = [];
  const walk = (d, rel) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(join(d, e.name), r);
      else if (/\.(png|jpe?g|webp)$/i.test(e.name) && !e.name.endsWith('.webp')) {
        const img = resolveImg(`/images/${folder}/${r.split('\\').join('/')}`);
        if (img) out.push({ file: r.split('\\').join('/'), ...img });
      }
    }
  };
  walk(dir, '');
  return out;
}

const manifest = {
  version: '1.0.0',
  sourcePackage: 'whiteout-survival-data',
  sourceVersion: '0.12.0',
  generatedFrom: 'scripts/build-manifest.mjs',
  note: 'Central image registry for MOVAX GUIDE. `image` is the preferred served path (WebP when converted); `original` is the untouched library file. Existing project SVG badges in /images/heroes/*.svg are preserved as fallback for heroes missing here.',
  license: 'Dataset: MIT (see ATTRIBUTION.md). Game artwork belongs to Century Games; MIT does not license game assets.',
  counts: {
    heroes: Object.keys(heroesBySlug).length,
    heroesMissingInLibrary: missingHeroes.length,
    heroShardsIndividualMissing: missingShards.length,
    events: Object.keys(eventsBySlug).length,
    eventsMissing: missingEvents.length,
    buildings: Object.keys(buildings.byId).length,
    buildingsMissing: buildings.missing.length,
    facilities: Object.keys(facilities.byId).length,
    facilitiesMissing: facilities.missing.length,
    pets: Object.keys(petsById).length,
    items: Object.keys(items.byId).length,
    itemsMissing: items.missing.length,
  },
  heroes: { bySlug: heroesBySlug, missingInLibrary: missingHeroes },
  events: { bySlug: eventsBySlug, missing: missingEvents, renames: EVENT_RENAMES },
  buildings: { byId: buildings.byId, missing: buildings.missing },
  facilities: { byId: facilities.byId, missing: facilities.missing },
  pets: { byId: petsById },
  items: { byId: items.byId, missing: items.missing },
  gearFiles: {
    'chief-gear': folderIndex('chief-gear'),
    'chief-charm': folderIndex('chief-charm'),
    'hero-gear': folderIndex('hero-gear'),
    'fire-crystal': folderIndex('fire-crystal'),
  },
};

writeFileSync(join(PUB, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

const missingImages = {
  generatedFrom: 'scripts/build-manifest.mjs',
  note: 'Images NOT available in whiteout-survival-data@0.12.0. No random or placeholder substitutes are used for these; the site keeps its current fallbacks (SVG hero badges / no image).',
  sections: {
    heroesMissingInLibrary: missingHeroes.map((h) => ({ slug: h.slug, name: h.name, generation: h.generation, currentFallback: h.currentFallback })),
    heroIndividualShardsMissing_genericFallbackUsed: missingShards,
    events: missingEvents,
    buildings: buildings.missing,
    facilities: facilities.missing,
    items: items.missing,
  },
};
writeFileSync(join(PUB, 'missing-images.json'), JSON.stringify(missingImages, null, 2) + '\n');

console.log('projectHeroes parsed:', projectHeroes.length);
console.log('projectEventSlugs:', projectEventSlugs.length);
console.log(JSON.stringify(manifest.counts, null, 2));
const skillTotal = Object.values(heroesBySlug).reduce((a, h) => a + h.skills.length, 0);
const skillMatched = Object.values(heroesBySlug).reduce((a, h) => a + h.skills.filter((s) => s.matchedInProject).length, 0);
console.log(`skills with images: ${skillTotal}, name-matched to project skills: ${skillMatched}`);
