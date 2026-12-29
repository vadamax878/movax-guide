import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Search,
  X,
} from 'lucide-react';
import {
  buildGallery,
  preloadItems,
  type GalleryItem,
  type Rating,
} from './galleryData';

type Lang = 'ar' | 'en';

interface UiStrings {
  devOnly: string;
  title: string;
  subtitle: string;
  devBadge: string;
  note: string;
  controls: string;
  search: string;
  searchPlaceholder: string;
  sort: string;
  arabicName: string;
  englishName: string;
  all: string;
  typeFilter: string;
  solo: string;
  alliance: string;
  rookie: string;
  holiday: string;
  unclassified: string;
  statusFilter: string;
  loadErrors: string;
  missing: string;
  ratingFilter: string;
  rating: string;
  noRating: string;
  resetRatings: string;
  good: string;
  improve: string;
  unsuitable: string;
  nameReview: string;
  displayed: string;
  originals: string;
  originalsHint: string;
  unassociated: string;
  unassociatedHint: string;
  noResults: string;
  noResultsText: string;
  noUnassociated: string;
  noUnassociatedText: string;
  noOriginals: string;
  noOriginalsText: string;
  diskFiles: string;
  manifestKeys: string;
  displayedImages: string;
  originalAssets: string;
  unassociatedImages: string;
  missingFiles: string;
  duplicateSlugs: string;
  eventsWithoutImage: string;
  imagesWithoutEvent: string;
  pathMismatches: string;
  allChecksPassed: string;
  issuesFound: string;
  issuesDetails: string;
  noIssues: string;
  programmaticNote: string;
  openReview: string;
  close: string;
  prev: string;
  next: string;
  dimensions: string;
  file: string;
  role: string;
  type: string;
  category: string;
  displayedRole: string;
  originalRole: string;
  unassociatedRole: string;
  present: string;
  missingStatus: string;
  errorStatus: string;
  loading: string;
  original: string;
  reasonManifestMismatch: string;
  reasonPathNotSlug: string;
  reasonManifestOnly: string;
  reasonOriginal: string;
  reasonNotMappedCounterpart: string;
  reasonNotMapped: string;
  showing: string;
  of: string;
}

const UI: Record<Lang, UiStrings> = {
  ar: {
    devOnly: 'أداة تطوير محلية',
    title: 'Events Visual Review Gallery',
    subtitle: 'مراجعة بصرية لصور موسوعة الفعاليات: 57 صورة مخصصة + الأصول والملفات غير المعروضة.',
    devBadge: 'DEV ONLY',
    note: 'أداة محلية للتطوير فقط. لا تظهر في الإنتاج ولا في Sidebar. التقييمات محلية في الذاكرة ولا تكتب بيانات الموقع.',
    controls: 'فلاتر المراجعة',
    search: 'بحث',
    searchPlaceholder: 'اسم عربي/إنجليزي أو Slug',
    sort: 'ترتيب',
    arabicName: 'الاسم العربي',
    englishName: 'الاسم الإنجليزي',
    all: 'الكل',
    typeFilter: 'نوع المشاركة',
    solo: 'فردي',
    alliance: 'تحالف',
    rookie: 'مبتدئ',
    holiday: 'عطلة',
    unclassified: 'غير مصنفة',
    statusFilter: 'حالة الصورة',
    loadErrors: 'أخطاء التحميل',
    missing: 'مفقودة',
    ratingFilter: 'التقييم',
    rating: 'التقييم',
    noRating: 'بدون تقييم',
    resetRatings: 'مسح التقييمات',
    good: 'جيدة',
    improve: 'تحتاج تحسينًا',
    unsuitable: 'غير مناسبة للفعالية',
    nameReview: 'تحتاج مراجعة الاسم',
    displayed: 'الصور المعروضة',
    originals: 'أصول غير معروضة',
    originalsHint: 'صور مُعلَّنة as original في Manifest وغير معروضة في الشبكة الرئيسية.',
    unassociated: 'صور غير مرتبطة بفعالية',
    unassociatedHint: 'ملفات على القرص غير مخصصة في EVENT_IMAGES أو Manifest.',
    noResults: 'لا توجد نتائج',
    noResultsText: 'جرّب بحثًا أو فلاتر مختلفة.',
    noUnassociated: 'لا توجد صور غير مرتبطة',
    noUnassociatedText: 'كل ملفات public/images/events إما معروضة أو أصل مُذكر في Manifest.',
    noOriginals: 'لا توجد أصول غير معروضة',
    noOriginalsText: 'لا توجد ملفات إضافية غير معروضة.',
    diskFiles: 'ملفات على القرص',
    manifestKeys: 'مفاتيح Manifest',
    displayedImages: 'صور معروضة',
    originalAssets: 'أصول غير معروضة',
    unassociatedImages: 'غير مرتبطة',
    missingFiles: 'ملفات مفقودة',
    duplicateSlugs: 'Slugs مكررة',
    eventsWithoutImage: 'فعاليات بلا صورة',
    imagesWithoutEvent: 'صور بلا فعالية',
    pathMismatches: 'تعارضات مسار',
    allChecksPassed: 'جميع الفحوصات البرمجية ناجحة.',
    issuesFound: 'توجد نتائج تحتاج مراجعة.',
    issuesDetails: 'تفاصيل الفحوصات',
    noIssues: 'لا توجد أخطاء أو ملاحظات برمجية.',
    programmaticNote:
      'النجاح البرمجي يؤكد الوجود/التحميل/الربط، لا الجودة البصرية. المراجعة البصرية تبقى بشرية.',
    openReview: 'مراجعة',
    close: 'إغلاق',
    prev: 'السابقة',
    next: 'التالية',
    dimensions: 'الأبعاد',
    file: 'الملف',
    role: 'الدور',
    type: 'النوع',
    category: 'التصنيف',
    displayedRole: 'معروض',
    originalRole: 'أصل Manifest',
    unassociatedRole: 'غير مرتبط',
    present: 'موجودة',
    missingStatus: 'مفقودة',
    errorStatus: 'خطأ تحميل',
    loading: 'جارٍ التحميل',
    original: 'أصل Manifest',
    reasonManifestMismatch: 'مسار الصورة يختلف عن Manifest.',
    reasonPathNotSlug: 'الملف لا يطابق Slug أو libraryId.',
    reasonManifestOnly: 'مفتاح في Manifest لكنه غير مخصص في EVENT_IMAGES.',
    reasonOriginal:
      'المعرض المعروض هو {path}; هذا الملف هو original في Manifest.',
    reasonNotMappedCounterpart:
      'الملف غير مخصص؛ المفتاح {path} يشير إلى نسخة مخصصة أخرى.',
    reasonNotMapped: 'الملف غير مخصص في EVENT_IMAGES أو Manifest.',
    showing: 'العرض',
    of: 'من',
  },
  en: {
    devOnly: 'Local dev tool',
    title: 'Events Visual Review Gallery',
    subtitle:
      'Visual review of the events encyclopedia: 57 mapped images plus original/non-displayed files.',
    devBadge: 'DEV ONLY',
    note: 'Local development-only tool. Not in production or the sidebar. Ratings are in-memory and never write site data.',
    controls: 'Review filters',
    search: 'Search',
    searchPlaceholder: 'Arabic/English name or slug',
    sort: 'Sort',
    arabicName: 'Arabic name',
    englishName: 'English name',
    all: 'All',
    typeFilter: 'Participation type',
    solo: 'Solo',
    alliance: 'Alliance',
    rookie: 'Rookie',
    holiday: 'Holiday',
    unclassified: 'Unclassified',
    statusFilter: 'Image status',
    loadErrors: 'Load errors',
    missing: 'Missing',
    ratingFilter: 'Rating',
    rating: 'Rating',
    noRating: 'No rating',
    resetRatings: 'Reset ratings',
    good: 'Good',
    improve: 'Needs improvement',
    unsuitable: 'Unsuitable for the event',
    nameReview: 'Review the name',
    displayed: 'Displayed images',
    originals: 'Original assets',
    originalsHint:
      'Images declared as original in Manifest and not shown in the main grid.',
    unassociated: 'Images not linked to an event',
    unassociatedHint:
      'Files on disk not mapped in EVENT_IMAGES or Manifest.',
    noResults: 'No results',
    noResultsText: 'Try a different search or filters.',
    noUnassociated: 'No unassociated images',
    noUnassociatedText:
      'Every file in public/images/events is either displayed or a Manifest original.',
    noOriginals: 'No original assets',
    noOriginalsText: 'No extra non-displayed files.',
    diskFiles: 'Files on disk',
    manifestKeys: 'Manifest keys',
    displayedImages: 'Displayed images',
    originalAssets: 'Original assets',
    unassociatedImages: 'Unassociated',
    missingFiles: 'Missing files',
    duplicateSlugs: 'Duplicate slugs',
    eventsWithoutImage: 'Events without image',
    imagesWithoutEvent: 'Images without event',
    pathMismatches: 'Path mismatches',
    allChecksPassed: 'All programmatic checks passed.',
    issuesFound: 'Some results need review.',
    issuesDetails: 'Check details',
    noIssues: 'No programmatic errors or warnings.',
    programmaticNote:
      'Programmatic success confirms existence/loading/linking, not visual quality. Human visual review remains necessary.',
    openReview: 'Review',
    close: 'Close',
    prev: 'Previous',
    next: 'Next',
    dimensions: 'Dimensions',
    file: 'File',
    role: 'Role',
    type: 'Type',
    category: 'Category',
    displayedRole: 'Displayed',
    originalRole: 'Manifest original',
    unassociatedRole: 'Unassociated',
    present: 'Available',
    missingStatus: 'Missing',
    errorStatus: 'Load error',
    loading: 'Loading',
    original: 'Manifest original',
    reasonManifestMismatch: 'Image path differs from Manifest.',
    reasonPathNotSlug: 'File does not match slug or libraryId.',
    reasonManifestOnly:
      'Key exists in Manifest but is not mapped in EVENT_IMAGES.',
    reasonOriginal:
      'The displayed image is {path}; this file is the Manifest original.',
    reasonNotMappedCounterpart:
      'File is not mapped; key {path} points to another mapped version.',
    reasonNotMapped: 'File is not mapped in EVENT_IMAGES or Manifest.',
    showing: 'Showing',
    of: 'of',
  },
};

const TYPE_LABELS: Record<string, Record<Lang, string>> = {
  solo: { ar: 'فردي', en: 'Solo' },
  alliance: { ar: 'تحالف', en: 'Alliance' },
  rookie: { ar: 'مبتدئ', en: 'Rookie' },
  holiday: { ar: 'عطلة', en: 'Holiday' },
  unclassified: { ar: 'غير مصنفة', en: 'Unclassified' },
};

function typeLabel(type: string, lang: Lang): string {
  return TYPE_LABELS[type]?.[lang] ?? type;
}

function reasonText(item: GalleryItem, t: UiStrings): string {
  switch (item.reasonCode) {
    case 'manifest-image-mismatch':
      return t.reasonManifestMismatch;
    case 'path-not-slug':
      return t.reasonPathNotSlug;
    case 'manifest-only':
      return t.reasonManifestOnly;
    case 'original-asset':
      return t.reasonOriginal.replace('{path}', item.mappedPath ?? '');
    case 'not-mapped-counterpart':
      return t.reasonNotMappedCounterpart.replace('{path}', item.mappedPath ?? '');
    case 'not-mapped':
      return t.reasonNotMapped;
    default:
      return '';
  }
}

function roleLabel(item: GalleryItem, t: UiStrings): string {
  if (item.association === 'original') return t.originalRole;
  if (item.association === 'unassociated') return t.unassociatedRole;
  return t.displayedRole;
}

function statusLabel(item: GalleryItem, t: UiStrings): string {
  if (item.association === 'original') return t.original;
  if (item.association === 'unassociated') return t.unassociatedRole;
  if (item.status === 'loaded') return t.present;
  if (item.status === 'missing') return t.missingStatus;
  if (item.status === 'error') return t.errorStatus;
  return t.loading;
}

function categoryLabel(item: GalleryItem, lang: Lang): string {
  return lang === 'ar'
    ? item.categoryAr || item.category || '—'
    : item.category || item.categoryAr || '—';
}

interface EventCardProps {
  item: GalleryItem;
  lang: Lang;
  onRating: (key: string, rating: Rating | '') => void;
  onOpen: (key: string) => void;
  variant: 'mapped' | 'original' | 'unassociated';
}

function EventCard({ item, lang, onRating, onOpen, variant }: EventCardProps) {
  const t = UI[lang];
  const testId =
    variant === 'original' ? 'original-card' : variant === 'unassociated' ? 'unassociated-card' : 'event-card';

  return (
    <article
      className={`photo-card ${item.association === 'original' ? 'is-original' : ''} ${
        item.association === 'unassociated' ? 'is-unassociated' : ''
      }`}
      data-testid={testId}
      data-association={item.association}
    >
      <button type="button" className="photo-card-media" onClick={() => onOpen(item.key)} data-testid="card-open">
        <img
          src={item.path}
          alt={`${item.arabicName} / ${item.englishName} (${item.slug})`}
          loading="lazy"
          decoding="async"
        />
        <span className={`status-badge ${item.association === 'mapped' ? item.status : item.association}`}>
          {statusLabel(item, t)}
        </span>
        {item.status !== 'loaded' && <span className="image-placeholder">{t.loading}</span>}
      </button>

      <div className="photo-card-body">
        <h3>{item.arabicName}</h3>
        <p className="english-name">{item.englishName}</p>
        <code className="slug">{item.slug}</code>

        <div className="card-meta">
          <span className="type-badge">{typeLabel(item.type, lang)}</span>
          {categoryLabel(item, lang) !== '—' && (
            <span className="category-badge">{categoryLabel(item, lang)}</span>
          )}
        </div>

        <div className="card-meta small">
          <span>{roleLabel(item, t)}</span>
          {item.width && item.height ? (
            <span>
              {item.width} × {item.height}
            </span>
          ) : (
            <span>
              {t.dimensions}: —
            </span>
          )}
        </div>

        {reasonText(item, t) && <p className="reason">{reasonText(item, t)}</p>}

        <label className="rating-field">
          <span>{t.rating}</span>
          <select
            data-testid="rating-select"
            value={item.rating ?? ''}
            onChange={(event) => onRating(item.key, event.target.value as Rating | '')}
          >
            <option value="">{t.noRating}</option>
            <option value="good">{t.good}</option>
            <option value="improve">{t.improve}</option>
            <option value="unsuitable">{t.unsuitable}</option>
            <option value="name-review">{t.nameReview}</option>
          </select>
        </label>

        <button type="button" className="card-review" onClick={() => onOpen(item.key)}>
          {t.openReview}
        </button>
      </div>
    </article>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <ImageIcon size={24} aria-hidden />
      <div>
        <strong>{title}</strong>
        <span>{text}</span>
      </div>
    </div>
  );
}

export default function EventsVisualReview() {
  const [lang, setLang] = useState<Lang>('ar');
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = UI[lang];

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [counts, setCounts] = useState(buildGallery([], {}).counts);
  const [issues, setIssues] = useState(buildGallery([], {}).issues);
  const [checked, setChecked] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'ar' | 'en'>('ar');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'errors' | 'missing'>('all');
  const [ratingFilter, setRatingFilter] = useState<'all' | Rating>('all');
  const [ratings, setRatings] = useState<Record<string, Rating>>({});

  const [lightboxKey, setLightboxKey] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [filesResponse, manifestResponse] = await Promise.all([
          fetch('/__gallery-files'),
          fetch('/images/manifest.json'),
        ]);
        if (!filesResponse.ok || !manifestResponse.ok) {
          throw new Error('Failed to load gallery data');
        }

        const filesData = (await filesResponse.json()) as { files: string[] };
        const manifest = (await manifestResponse.json()) as Parameters<typeof buildGallery>[1];
        const built = buildGallery(filesData.files, manifest);

        if (cancelled) return;
        setItems(built.items);
        setCounts(built.counts);
        setIssues(built.issues);

        const results = await preloadItems(built.items);
        if (cancelled) return;

        setItems((current) =>
          current.map((item) => {
            const result = results.get(item.key);
            return result
              ? { ...item, status: result.status, width: result.width, height: result.height }
              : item;
          }),
        );
        setChecked(true);
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : String(error));
          setChecked(true);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRating = useCallback((key: string, rating: Rating | '') => {
    setRatings((current) => {
      const next = { ...current };
      if (rating) next[key] = rating;
      else delete next[key];
      return next;
    });
  }, []);

  const visibleItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('en');
    const filtered = items.filter((item) => {
      if (query) {
        const haystack = [
          item.arabicName,
          item.englishName,
          item.slug,
          item.fileName,
          item.category,
          item.categoryAr,
          reasonText(item, t),
        ]
          .join(' ')
          .toLocaleLowerCase('en');
        if (!haystack.includes(query)) return false;
      }
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (statusFilter === 'errors' && item.status !== 'error') return false;
      if (statusFilter === 'missing' && item.status !== 'missing') return false;
      if (ratingFilter !== 'all' && ratings[item.key] !== ratingFilter) return false;
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      const aValue = sort === 'ar' ? a.arabicName || a.englishName : a.englishName || a.arabicName;
      const bValue = sort === 'ar' ? b.arabicName || b.englishName : b.englishName || b.arabicName;
      return (
        aValue.localeCompare(bValue, sort === 'ar' ? 'ar' : 'en') ||
        a.fileName.localeCompare(b.fileName)
      );
    });

    return sorted.map((item) => ({ ...item, rating: ratings[item.key] }));
  }, [items, search, sort, typeFilter, statusFilter, ratingFilter, ratings, lang, t]);

  const mappedVisible = visibleItems.filter((item) => item.association === 'mapped');
  const originalVisible = visibleItems.filter((item) => item.association === 'original');
  const unassociatedVisible = visibleItems.filter((item) => item.association === 'unassociated');
  const loadErrorCount = items.filter(
    (item) => item.status === 'error' || item.status === 'missing',
  ).length;

  const lightboxItem = lightboxKey
    ? visibleItems.find((item) => item.key === lightboxKey) ?? null
    : null;

  const showLightboxByOffset = useCallback(
    (offset: number) => {
      if (!lightboxItem || visibleItems.length === 0) return;
      const current = visibleItems.findIndex((item) => item.key === lightboxItem.key);
      if (current === -1) return;
      const nextIndex = (current + offset + visibleItems.length) % visibleItems.length;
      setLightboxKey(visibleItems[nextIndex]?.key ?? null);
    },
    [lightboxItem, visibleItems],
  );

  useEffect(() => {
    if (!lightboxItem) return;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [lightboxItem]);

  useEffect(() => {
    if (!lightboxItem) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setLightboxKey(null);
        return;
      }

      if (event.key === 'Tab') {
        const modal = modalRef.current;
        if (!modal) return;
        const focusable = Array.from(
          modal.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((element) => element.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const nextDirection =
          lang === 'ar'
            ? event.key === 'ArrowLeft'
              ? 'next'
              : 'prev'
            : event.key === 'ArrowRight'
              ? 'next'
              : 'prev';
        showLightboxByOffset(nextDirection === 'next' ? 1 : -1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem, lang, showLightboxByOffset]);

  return (
    <div className="gallery-app" dir={dir} lang={lang}>
      <div className="gallery-shell">
        <header className="gallery-header">
          <div className="gallery-title-row">
            <div>
              <p className="gallery-eyebrow">{t.devOnly}</p>
              <h1>{t.title}</h1>
              <p className="gallery-subtitle">{t.subtitle}</p>
            </div>
            <div className="gallery-header-actions">
              <span className="dev-badge">{t.devBadge}</span>
              <button
                type="button"
                className="lang-toggle"
                data-testid="language-toggle"
                onClick={() => setLang(current => (current === 'ar' ? 'en' : 'ar'))}
              >
                {lang === 'ar' ? 'English' : 'العربية'}
              </button>
            </div>
          </div>
          <p className="gallery-note">{t.note}</p>
        </header>

        {loadError && (
          <div className="fatal-error" data-testid="gallery-load-error">
            {loadError}
          </div>
        )}

        <section className="gallery-controls" aria-label={t.controls}>
          <label className="field">
            <span>{t.search}</span>
            <span className="input-with-icon">
              <Search size={16} aria-hidden />
              <input
                data-testid="search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.searchPlaceholder}
              />
            </span>
          </label>

          <label className="field">
            <span>{t.sort}</span>
            <select
              data-testid="sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as 'ar' | 'en')}
            >
              <option value="ar">{t.arabicName}</option>
              <option value="en">{t.englishName}</option>
            </select>
          </label>

          <label className="field">
            <span>{t.typeFilter}</span>
            <select data-testid="type-filter" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              <option value="all">{t.all}</option>
              <option value="solo">{t.solo}</option>
              <option value="alliance">{t.alliance}</option>
              <option value="rookie">{t.rookie}</option>
              <option value="holiday">{t.holiday}</option>
              <option value="unclassified">{t.unclassified}</option>
            </select>
          </label>

          <label className="field">
            <span>{t.statusFilter}</span>
            <select
              data-testid="status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as 'all' | 'errors' | 'missing')
              }
            >
              <option value="all">{t.all}</option>
              <option value="errors">{t.loadErrors}</option>
              <option value="missing">{t.missing}</option>
            </select>
          </label>

          <label className="field">
            <span>{t.ratingFilter}</span>
            <select
              data-testid="rating-filter"
              value={ratingFilter}
              onChange={(event) => setRatingFilter(event.target.value as 'all' | Rating)}
            >
              <option value="all">{t.all}</option>
              <option value="good">{t.good}</option>
              <option value="improve">{t.improve}</option>
              <option value="unsuitable">{t.unsuitable}</option>
              <option value="name-review">{t.nameReview}</option>
            </select>
          </label>

          <button type="button" className="ghost-button" data-testid="reset-ratings" onClick={() => setRatings({})}>
            {t.resetRatings}
          </button>
        </section>

        <section
          className="validation-panel"
          data-testid="validation-panel"
          data-checked={checked}
          aria-label={t.issuesDetails}
        >
          <div className="validation-heading">
            <h2>{t.issuesDetails}</h2>
            <span
              className={`validation-status ${issues.length === 0 && loadErrorCount === 0 ? 'ok' : 'warn'}`}
            >
              {issues.length === 0 && loadErrorCount === 0 ? t.allChecksPassed : t.issuesFound}
            </span>
          </div>

          <div className="stat-grid">
            <div className="stat">
              <strong>{counts.diskFiles}</strong>
              <span>{t.diskFiles}</span>
            </div>
            <div className="stat">
              <strong>{counts.displayed}</strong>
              <span>{t.displayedImages}</span>
            </div>
            <div className="stat">
              <strong>{counts.originals}</strong>
              <span>{t.originalAssets}</span>
            </div>
            <div className="stat">
              <strong>{counts.unassociated}</strong>
              <span>{t.unassociatedImages}</span>
            </div>
            <div className="stat">
              <strong>{counts.manifestKeys}</strong>
              <span>{t.manifestKeys}</span>
            </div>
            <div className="stat">
              <strong>{counts.missingFiles}</strong>
              <span>{t.missingFiles}</span>
            </div>
            <div className="stat">
              <strong>{loadErrorCount}</strong>
              <span>{t.loadErrors}</span>
            </div>
            <div className="stat">
              <strong>{counts.duplicateSlugs}</strong>
              <span>{t.duplicateSlugs}</span>
            </div>
            <div className="stat">
              <strong>{counts.eventsWithoutImage}</strong>
              <span>{t.eventsWithoutImage}</span>
            </div>
            <div className="stat">
              <strong>{counts.imagesWithoutEvent}</strong>
              <span>{t.imagesWithoutEvent}</span>
            </div>
            <div className="stat">
              <strong>{counts.pathMismatches}</strong>
              <span>{t.pathMismatches}</span>
            </div>
          </div>

          <details>
            <summary>{t.issuesDetails}</summary>
            {issues.length === 0 && loadErrorCount === 0 ? (
              <p className="validation-ok-text">{t.noIssues}</p>
            ) : (
              <ul>
                {issues.map((issue, index) => (
                  <li key={`${issue.level}-${index}`} className={issue.level}>
                    {issue.message}
                  </li>
                ))}
                {loadErrorCount > 0 && <li className="error">{t.loadErrors}: {loadErrorCount}</li>}
              </ul>
            )}
          </details>

          <p className="validation-note">{t.programmaticNote}</p>
        </section>

        <section className="gallery-section">
          <div className="section-heading">
            <h2>{t.displayed}</h2>
            <span className="count-pill">{mappedVisible.length}</span>
          </div>
          <div className="photo-grid" data-testid="gallery-grid">
            {checked &&
              mappedVisible.map((item) => (
                <EventCard
                  key={item.key}
                  item={item}
                  lang={lang}
                  onRating={handleRating}
                  onOpen={(key) => setLightboxKey(key)}
                  variant="mapped"
                />
              ))}
          </div>
          {!checked && <div className="gallery-loading"><ImageIcon size={20} aria-hidden /> {t.loading}...</div>}
          {checked && mappedVisible.length === 0 && (
            <EmptyState title={t.noResults} text={t.noResultsText} />
          )}
        </section>

        <section className="gallery-section originals-section">
          <div className="section-heading">
            <h2>{t.originals}</h2>
            <span className="count-pill">{originalVisible.length}</span>
          </div>
          <p className="section-hint">{t.originalsHint}</p>
          <div className="photo-grid" data-testid="original-grid">
            {checked &&
              originalVisible.map((item) => (
                <EventCard
                  key={item.key}
                  item={item}
                  lang={lang}
                  onRating={handleRating}
                  onOpen={(key) => setLightboxKey(key)}
                  variant="original"
                />
              ))}
          </div>
          {checked && originalVisible.length === 0 && (
            <EmptyState title={t.noOriginals} text={t.noOriginalsText} />
          )}
        </section>

        <section className="gallery-section unassociated-section">
          <div className="section-heading">
            <h2>{t.unassociated}</h2>
            <span className="count-pill">{unassociatedVisible.length}</span>
          </div>
          <p className="section-hint">{t.unassociatedHint}</p>
          <div className="photo-grid" data-testid="unassociated-grid">
            {checked &&
              unassociatedVisible.map((item) => (
                <EventCard
                  key={item.key}
                  item={item}
                  lang={lang}
                  onRating={handleRating}
                  onOpen={(key) => setLightboxKey(key)}
                  variant="unassociated"
                />
              ))}
          </div>
          {checked && unassociatedVisible.length === 0 && (
            <EmptyState title={t.noUnassociated} text={t.noUnassociatedText} />
          )}
        </section>

        <footer className="gallery-footer">{t.note}</footer>
      </div>

      {lightboxItem && (
        <div
          className="lightbox-overlay"
          data-testid="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${lightboxItem.arabicName} / ${lightboxItem.englishName}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setLightboxKey(null);
          }}
        >
          <div className="lightbox-dialog" ref={modalRef}>
            <button
              type="button"
              className="lightbox-close"
              data-testid="lightbox-close"
              onClick={() => setLightboxKey(null)}
              ref={closeRef}
              aria-label={t.close}
            >
              <X size={20} />
            </button>

            <div className="lightbox-content">
              <div className="lightbox-media">
                <img src={lightboxItem.path} alt={`${lightboxItem.arabicName} / ${lightboxItem.englishName}`} />
                <span
                  className={`status-badge ${
                    lightboxItem.association === 'mapped' ? lightboxItem.status : lightboxItem.association
                  }`}
                >
                  {statusLabel(lightboxItem, t)}
                </span>
              </div>

              <div className="lightbox-details">
                <h2>{lightboxItem.arabicName}</h2>
                <p className="english-name">{lightboxItem.englishName}</p>
                <code className="slug">{lightboxItem.slug}</code>

                <div className="lightbox-meta">
                  <span>
                    <span className="meta-label">{t.type}:</span> {typeLabel(lightboxItem.type, lang)}
                  </span>
                  <span>
                    <span className="meta-label">{t.role}:</span> {roleLabel(lightboxItem, t)}
                  </span>
                  <span>
                    <span className="meta-label">{t.file}:</span> {lightboxItem.fileName}
                  </span>
                  <span>
                    <span className="meta-label">{t.dimensions}:</span>{' '}
                    {lightboxItem.width && lightboxItem.height
                      ? `${lightboxItem.width} × ${lightboxItem.height}`
                      : '—'}
                  </span>
                  {categoryLabel(lightboxItem, lang) !== '—' && (
                    <span>
                      <span className="meta-label">{t.category}:</span>{' '}
                      {categoryLabel(lightboxItem, lang)}
                    </span>
                  )}
                </div>

                {reasonText(lightboxItem, t) && <p className="reason">{reasonText(lightboxItem, t)}</p>}

                <label className="rating-field">
                  <span>{t.rating}</span>
                  <select
                    data-testid="lightbox-rating-select"
                    value={lightboxItem.rating ?? ''}
                    onChange={(event) => handleRating(lightboxItem.key, event.target.value as Rating | '')}
                  >
                    <option value="">{t.noRating}</option>
                    <option value="good">{t.good}</option>
                    <option value="improve">{t.improve}</option>
                    <option value="unsuitable">{t.unsuitable}</option>
                    <option value="name-review">{t.nameReview}</option>
                  </select>
                </label>

                <div className="lightbox-nav">
                  <button
                    type="button"
                    data-testid="lightbox-prev"
                    onClick={() => showLightboxByOffset(-1)}
                    disabled={visibleItems.length < 2}
                  >
                    {dir === 'rtl' ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    {t.prev}
                  </button>
                  <button
                    type="button"
                    data-testid="lightbox-next"
                    onClick={() => showLightboxByOffset(1)}
                    disabled={visibleItems.length < 2}
                  >
                    {t.next}
                    {dir === 'rtl' ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
