import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const SRC = 'node_modules/whiteout-survival-data/images';
const DEST = 'public/images';

// Folders copied in full (project has pages/data for each)
const FULL_FOLDERS = [
  'heroes',        // portraits, skills, weapons, shards (65 library heroes)
  'buildings',     // Development page
  'pets',          // Pets page
  'items',         // resource/item icons (Economy, rewards)
  'chief-gear',    // equipment
  'chief-charm',   // equipment
  'hero-gear',     // hero gear slots
  'fire-crystal',  // development
  'facilities',    // development (Hero Hall, Beast Cage, ...)
];

// Events: only files that map to MOVAX Guide event slugs (exact or renamed)
const EVENT_FILES = [
  // exact slug matches
  'alliance-mobilization.png', 'armament-competition.png', 'brothers-in-arms.png',
  'canyon-clash.png', 'daybreak-expedition.png', 'deadshot.png',
  'frostdragon-tyrant.png', 'ginas-revenge.png', 'hall-of-heroes.png',
  'hero-rally.png', 'king-of-icefield.png', 'lucky-wheel.png',
  'mercenary-prestige.png', 'officer-project.png', 'return-to-tundra.png',
  'snowbusters.png', 'sunfire-castle.png', 'treasure-hunter.png',
  'tundra-arms-league.png', 'vision-of-dawn.png',
  // renamed in library (MOVAX slug -> library file)
  'bear-hunt.png',                 // bear-trap
  'fishing-tournament.png',        // fishing-event
  'flame-and-fang.png',            // flame-and-fangs
  'hall-of-chief.png',             // hall-of-chiefs
  'mia-fortune.png',               // mias-fortune
  'svs-state-of-power.png',        // state-of-power
  'tundra-trading-station-guide.png', // tundra-trading-station
  'tundra-album-2.png',            // tundra-album
  'heros-mission.png',             // heroes-mission
  'dreamscape-memory.png',         // dream-memory (probable)
];

const seen = new Set();
const stats = [];
let totalFiles = 0;
let totalBytes = 0;
let skipped = 0;

function copyOne(srcPath, label) {
  const rel = relative(SRC, srcPath).split('\\').join('/');
  const destPath = join(DEST, rel);
  if (seen.has(destPath)) {
    console.log(`DUPLICATE DEST: ${destPath}`);
    return;
  }
  seen.add(destPath);
  if (existsSync(destPath)) {
    skipped++;
    return;
  }
  mkdirSync(join(destPath, '..'), { recursive: true });
  copyFileSync(srcPath, destPath);
  const size = statSync(destPath).size;
  totalFiles++;
  totalBytes += size;
  stats.push({ category: label, rel, size });
}

function copyTree(dir, label) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) copyTree(p, label);
    else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) copyOne(p, label);
  }
}

for (const folder of FULL_FOLDERS) {
  const dir = join(SRC, folder);
  if (!existsSync(dir)) {
    console.log(`MISSING SOURCE FOLDER: ${dir}`);
    continue;
  }
  copyTree(dir, folder);
}

for (const file of EVENT_FILES) {
  const src = join(SRC, 'events', file);
  if (!existsSync(src)) {
    console.log(`MISSING EVENT FILE: ${file}`);
    continue;
  }
  copyOne(src, 'events');
}

console.log('\n=== Copy summary ===');
const byCat = {};
for (const s of stats) {
  byCat[s.category] ??= { files: 0, bytes: 0 };
  byCat[s.category].files++;
  byCat[s.category].bytes += s.size;
}
for (const [cat, v] of Object.entries(byCat).sort()) {
  console.log(`${cat}: ${v.files} files, ${(v.bytes / 1024 / 1024).toFixed(2)} MB`);
}
console.log(`TOTAL: ${totalFiles} files, ${(totalBytes / 1024 / 1024).toFixed(2)} MB (skipped existing: ${skipped})`);
