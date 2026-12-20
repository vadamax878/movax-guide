import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownUp,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Layers,
  Shield,
  Sparkles,
} from 'lucide-react';
import { GENERATIONS } from '../data/generations';
import { HEROES } from '../data/heroes';
import GenerationCard from '../components/generations/GenerationCard';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import StatTile from '../components/ui/StatTile';
import ActionBadge from '../components/ui/ActionBadge';
import { useLang } from '../i18n';

export default function GenerationsIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const [newestFirst, setNewestFirst] = useState(true);

  const sorted = useMemo(
    () => [...GENERATIONS].sort((a, b) => (newestFirst ? b.number - a.number : a.number - b.number)),
    [newestFirst]
  );

  const latestGen = useMemo(() => [...GENERATIONS].sort((a, b) => b.number - a.number)[0]!, []);

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#EED9A3] font-semibold">{ar ? 'الأجيال' : 'Generations'}</span>
      </nav>

      {/* Header */}
      <ArcticCard variant="cyan" hudCorners className="p-6 md:p-8 mb-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -end-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(214,174,99,0.14) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <ActionBadge tone="cyan">
                <Calendar className="w-3 h-3" />
                {ar ? 'خط زمن المقاطعة' : 'State Release Timeline'}
              </ActionBadge>
              <ActionBadge tone="gold" className="tabular-nums">
                {ar ? `الأحدث: الجيل ${latestGen.number}` : `Latest: Gen ${latestGen.number}`}
              </ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-white tracking-tight">
              {ar ? `أجيال الأبطال (${GENERATIONS.length})` : `Hero Generations (${GENERATIONS.length})`}
            </h1>
            <p className="mt-2 max-w-2xl text-xs md:text-sm leading-6 text-[#93A5BD]">
              {ar
                ? 'يفتح كل جيل في يوم محدد من تقويم ولاية الحرب، من الجيل الأول عند انطلاق السيرفر حتى الجيل الأحدث، مع أبرز بطل وترتيب البناء.'
                : 'Each generation unlocks on a fixed day of the state timeline, from Generation 1 at server launch to the latest release.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setNewestFirst((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D1626] border border-white/10 px-4 py-2 text-xs font-semibold text-[#DCE8F5] hover:border-[#55C8D9]/45 transition-colors"
            >
              <ArrowDownUp className="w-3.5 h-3.5 text-[#55C8D9]" />
              {newestFirst
                ? (ar ? 'الأحدث أولًا' : 'Newest first')
                : (ar ? 'الأقدم أولًا' : 'Oldest first')}
            </button>
            <Link
              to="/heroes"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6AE63]/14 border border-[#D6AE63]/35 px-4 py-2 text-xs font-bold text-[#EED9A3] hover:bg-[#D6AE63]/22 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              {ar ? 'كل الأبطال' : 'All Heroes'}
            </Link>
          </div>
        </div>
      </ArcticCard>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatTile
          icon={Layers}
          label={ar ? 'إجمالي الأجيال' : 'Total Generations'}
          value={GENERATIONS.length}
          accent="cyan"
        />
        <StatTile
          icon={Sparkles}
          label={ar ? 'أحدث جيل' : 'Latest Generation'}
          value={`G${latestGen.number}`}
          sublabel={ar ? `الأبرز: ${latestGen.topHeroNameAr}` : `Top: ${latestGen.topHeroName}`}
          accent="gold"
        />
        <StatTile
          icon={Calendar}
          label={ar ? 'آخر يوم فتح' : 'Latest Unlock Day'}
          value={latestGen.unlockDay}
          sublabel={ar ? 'من عمر السيرفر' : 'State day'}
          accent="amber"
        />
        <StatTile
          icon={Shield}
          label={ar ? 'مجموع الأبطال' : 'Total Heroes'}
          value={HEROES.length}
          accent="emerald"
        />
      </div>

      {/* Generations Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sorted.map((gen) => (
          <GenerationCard key={gen.number} gen={gen} isLatest={gen.number === latestGen.number} />
        ))}
      </div>
    </Layout>
  );
}
