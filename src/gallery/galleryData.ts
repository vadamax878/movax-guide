import { EVENT_IMAGES } from '../data/imageMap';
import { EVENTS } from '../data/events';
import { SOLO_EVENTS } from '../data/soloEvents';
import type { Event } from '../types';

export type ImageStatus = 'loading' | 'loaded' | 'missing' | 'error';
export type Association = 'mapped' | 'original' | 'unassociated';
export type Rating = 'good' | 'improve' | 'unsuitable' | 'name-review';
export type ReasonCode =
  | 'manifest-image-mismatch'
  | 'path-not-slug'
  | 'manifest-only'
  | 'original-asset'
  | 'not-mapped-counterpart'
  | 'not-mapped';

export interface GalleryItem {
  key: string;
  path: string;
  fileName: string;
  event: Event | null;
  arabicName: string;
  englishName: string;
  slug: string;
  type: string;
  category: string;
  categoryAr: string;
  association: Association;
  reasonCode?: ReasonCode;
  mappedPath?: string;
  rating?: Rating;
  status: ImageStatus;
  width?: number;
  height?: number;
}

export interface ValidationIssue {
  level: 'error' | 'warning';
  message: string;
}

export interface ManifestEventEntry {
  slug: string;
  libraryId?: string;
  renamed?: boolean;
  name?: string;
  image?: string;
  original?: string;
  format?: string;
}

export interface ManifestShape {
  events?: {
    bySlug?: Record<string, ManifestEventEntry>;
    missing?: string[];
  };
}

export interface GalleryCounts {
  diskFiles: number;
  displayed: number;
  originals: number;
  unassociated: number;
  manifestKeys: number;
  missingFiles: number;
  duplicateSlugs: number;
  eventsWithoutImage: number;
  imagesWithoutEvent: number;
  pathMismatches: number;
}

export interface BuiltGallery {
  items: GalleryItem[];
  issues: ValidationIssue[];
  counts: GalleryCounts;
}

interface PreloadResult {
  status: ImageStatus;
  width?: number;
  height?: number;
}

function basename(path: string): string {
  return path.split('/').pop() ?? path;
}

function duplicateSlugsIn(list: Event[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const event of list) {
    if (seen.has(event.slug)) duplicates.add(event.slug);
    seen.add(event.slug);
  }
  return [...duplicates];
}

export function buildGallery(diskFiles: string[], manifest: ManifestShape): BuiltGallery {
  const manifestEntries = manifest.events?.bySlug ?? {};
  const manifestKeys = Object.keys(manifestEntries);
  const eventBySlug = new Map<string, Event>();

  for (const event of EVENTS) eventBySlug.set(event.slug, event);
  for (const event of SOLO_EVENTS) eventBySlug.set(event.slug, event);

  const diskSet = new Set(diskFiles);
  const imagePathList = Object.values(EVENT_IMAGES);
  const imagePaths = new Set(imagePathList);
  const originalPaths = new Set(
    manifestKeys
      .map((key) => manifestEntries[key]?.original)
      .filter((path): path is string => Boolean(path)),
  );

  const items: GalleryItem[] = [];
  const issues: ValidationIssue[] = [];
  const seenPaths = new Set<string>();
  let pathMismatches = 0;

  const pushItem = (item: GalleryItem): void => {
    if (seenPaths.has(item.path)) return;
    seenPaths.add(item.path);
    items.push(item);
  };

  const buildEventFields = (key: string, entry?: ManifestEventEntry) => {
    const event = eventBySlug.get(key) ?? null;
    return {
      event,
      arabicName: event?.nameAr ?? entry?.name ?? '—',
      englishName: event?.name ?? entry?.name ?? key,
      slug: key,
      type: event?.type ?? 'unclassified',
      category: event?.primaryCategory ?? '',
      categoryAr: event?.primaryCategoryAr ?? '',
    };
  };

  for (const [key, imagePath] of Object.entries(EVENT_IMAGES)) {
    const entry = manifestEntries[key];
    const fields = buildEventFields(key, entry);
    const fileName = basename(imagePath);
    const stem = fileName.replace(/\.[^.]+$/, '');
    const libraryId = entry?.libraryId ?? key;
    const pathMatches = stem === key || stem === libraryId;

    if (entry && entry.image !== imagePath) {
      pathMismatches += 1;
      issues.push({
        level: 'error',
        message: `Manifest/EVENT_IMAGES path mismatch for ${key}.`,
      });
    }
    if (!pathMatches) {
      pathMismatches += 1;
      issues.push({
        level: 'warning',
        message: `Image ${fileName} does not match slug ${key} or libraryId ${libraryId}.`,
      });
    }

    pushItem({
      key,
      path: imagePath,
      fileName,
      ...fields,
      association: 'mapped',
      status: 'loading',
    });
  }

  for (const key of manifestKeys) {
    if (key in EVENT_IMAGES) continue;
    const entry = manifestEntries[key];
    if (!entry?.image) continue;
    const fields = buildEventFields(key, entry);
    pushItem({
      key: `manifest:${key}`,
      path: entry.image,
      fileName: basename(entry.image),
      ...fields,
      association: 'unassociated',
      reasonCode: 'manifest-only',
      status: 'loading',
    });
  }

  for (const key of manifestKeys) {
    const entry = manifestEntries[key];
    const original = entry?.original;
    if (!original || original === entry?.image) continue;
    if (!diskSet.has(basename(original))) continue;
    if (imagePaths.has(original)) continue;

    const fields = buildEventFields(key, entry);
    const stem = basename(original).replace(/\.[^.]+$/, '');
    const libraryId = entry?.libraryId ?? key;
    if (stem !== key && stem !== libraryId) {
      pathMismatches += 1;
      issues.push({
        level: 'warning',
        message: `Original image ${basename(original)} does not match slug ${key} or libraryId ${libraryId}.`,
      });
    }

    pushItem({
      key: `original:${key}`,
      path: original,
      fileName: basename(original),
      ...fields,
      association: 'original',
      reasonCode: 'original-asset',
      mappedPath: entry?.image,
      status: 'loading',
    });
  }

  for (const file of diskFiles) {
    const path = `/images/events/${file}`;
    if (imagePaths.has(path) || originalPaths.has(path)) continue;

    const stem = file.replace(/\.[^.]+$/, '');
    const counterpart = EVENT_IMAGES[stem];
    const fields = buildEventFields(stem, undefined);
    pushItem({
      key: `file:${file}`,
      path,
      fileName: file,
      ...fields,
      association: 'unassociated',
      reasonCode: counterpart ? 'not-mapped-counterpart' : 'not-mapped',
      mappedPath: counterpart,
      status: 'loading',
    });
  }

  const eventsWithoutImage = SOLO_EVENTS.filter((event) => !(event.slug in EVENT_IMAGES)).map(
    (event) => event.slug,
  );
  if (eventsWithoutImage.length > 0) {
    issues.push({
      level: 'error',
      message: `SOLO_EVENTS events without an image: ${eventsWithoutImage.join(', ')}.`,
    });
  }

  const imagesWithoutEvent = Object.keys(EVENT_IMAGES).filter((key) => !eventBySlug.has(key));
  if (imagesWithoutEvent.length > 0) {
    issues.push({
      level: 'error',
      message: `Images without a matching event: ${imagesWithoutEvent.join(', ')}.`,
    });
  }

  const imageDuplicates = imagePathList.filter((path, index) => imagePathList.indexOf(path) !== index);
  if (imageDuplicates.length > 0) {
    issues.push({
      level: 'error',
      message: `Duplicate image paths: ${[...new Set(imageDuplicates)].join(', ')}.`,
    });
  }

  const duplicateSlugs = [
    ...new Set([...duplicateSlugsIn(SOLO_EVENTS), ...duplicateSlugsIn(EVENTS)]),
  ];
  if (duplicateSlugs.length > 0) {
    issues.push({
      level: 'error',
      message: `Duplicate event slugs: ${duplicateSlugs.join(', ')}.`,
    });
  }

  const referencedPaths = new Set([...imagePaths, ...originalPaths]);
  const missingFiles = [...referencedPaths].filter(
    (path) => !diskSet.has(basename(path)),
  ).length;

  const counts: GalleryCounts = {
    diskFiles: diskFiles.length,
    displayed: items.filter((item) => item.association === 'mapped').length,
    originals: items.filter((item) => item.association === 'original').length,
    unassociated: items.filter((item) => item.association === 'unassociated').length,
    manifestKeys: manifestKeys.length,
    missingFiles,
    duplicateSlugs: duplicateSlugs.length,
    eventsWithoutImage: eventsWithoutImage.length,
    imagesWithoutEvent: imagesWithoutEvent.length,
    pathMismatches,
  };

  return { items, issues, counts };
}

export async function preloadItems(
  items: GalleryItem[],
): Promise<Map<string, PreloadResult>> {
  const results = new Map<string, PreloadResult>();

  await Promise.all(
    items.map(async (item) => {
      try {
        const response = await fetch(item.path, { method: 'HEAD' });
        if (!response.ok) {
          results.set(item.key, { status: response.status === 404 ? 'missing' : 'error' });
          return;
        }

        await new Promise<void>((resolve) => {
          const image = new Image();
          image.onload = () => {
            results.set(item.key, {
              status: 'loaded',
              width: image.naturalWidth,
              height: image.naturalHeight,
            });
            resolve();
          };
          image.onerror = () => {
            results.set(item.key, { status: 'error' });
            resolve();
          };
          image.src = item.path;
        });
      } catch {
        results.set(item.key, { status: 'error' });
      }
    }),
  );

  return results;
}
