import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Coins,
  GraduationCap,
  Heart,
  Layers,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { EXPERTS, EXPERT_UNLOCK_NOTE_AR, EXPERT_UNLOCK_NOTE_EN } from '../data/experts';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import StatTile from '../components/ui/StatTile';
import { useLang } from '../i18n';

type ExpertTab = 'overview' | 'skills' | 'costs' | 'f2p';

export default function ExpertPage() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const PrevIcon = ar ? ArrowRight : ArrowLeft;
  const NextIcon = ar ? ArrowLeft : ArrowRight;

  const { slug } = useParams<{ slug: string }>();
  const idx = EXPERTS.findIndex((e) => e.slug === slug);
  const expert = idx >= 0 ? EXPERTS[idx] : undefined;
  const [tab, setTab] = useState<ExpertTab>('overview');

  if (!expert) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <ArcticCard variant="cyan" className="p-10 md:p-14 text-center max-w-lg w-full">
            <h1 className="font-heading font-extrabold text-5xl text-[#9AE6F2] mb-3 tabular-nums">404</h1>
            <p className="text-[#93A5BD] text-sm mb-7">
              {ar ? 'لم يتم العثور على الخبير المطلوب.' : 'Expert not found.'}
            </p>
            <Link
              to="/experts"
              className="inline-flex items-center gap-2 rounded-xl bg-[#55C8D9] px-6 py-2.5 text-sm font-bold text-[#05080F] hover:brightness-105 transition-all"
            >
              {ar ? 'العودة إلى نظام الخبراء' : 'Back to experts'}
            </Link>
          </ArcticCard>
        </div>
      </Layout>
    );
  }

  const prevExpert = idx > 0 ? EXPERTS[idx - 1] : null;
  const nextExpert = idx < EXPERTS.length - 1 ? EXPERTS[idx + 1] : null;
  const milestoneLevels = expert.affinityLevels.filter((l) => l.level % 10 === 0 || l.level === 1);

  const tabs: Array<{ key: ExpertTab; ar: string; en: string }> = [
    { key: 'overview', ar: 'نظرة عامة', en: 'Overview' },
    { key: 'skills', ar: 'المهارات والموهبة', en: 'Skills & Talent' },
    { key: 'costs', ar: 'تكاليف التطوير', en: 'Costs' },
    { key: 'f2p', ar: 'نصائح F2P', en: 'F2P Tips' },
  ];

  const prioTone = expert.f2pRank <= 3 ? 'gold' : expert.f2pRank <= 6 ? 'cyan' : 'slate';
  const prioLabel = ar
    ? expert.f2pRank <= 3 ? 'أولوية عالية' : expert.f2pRank <= 6 ? 'أولوية متوسطة' : 'أولوية منخفضة'
    : expert.f2pRank <= 3 ? 'High Priority' : expert.f2pRank <= 6 ? 'Medium Priority' : 'Low Priority';

  return (
    <Layout>
      {/* Breadcrumb + Prev/Next */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav className="flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
          <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
          <Link to="/experts" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'نظام الخبراء' : 'Experts'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
          <span className="text-[#9AE6F2] font-semibold">{ar ? expert.nameAr : expert.name}</span>
        </nav>

        <div className="flex items-center gap-2">
          {prevExpert && (
            <Link
              to={`/experts/${prevExpert.slug}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0D1626] border border-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#93A5BD] hover:text-white hover:border-[#55C8D9]/35 transition-colors"
            >
              <PrevIcon className="w-3 h-3" />
              <span className="max-w-[100px] truncate">{ar ? prevExpert.nameAr : prevExpert.name}</span>
            </Link>
          )}
          {nextExpert && (
            <Link
              to={`/experts/${nextExpert.slug}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0D1626] border border-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#93A5BD] hover:text-white hover:border-[#55C8D9]/35 transition-colors"
            >
              <span className="max-w-[100px] truncate">{ar ? nextExpert.nameAr : nextExpert.name}</span>
              <NextIcon className="w-3 h-3" />
            </Link>
          )}
        </div>
      </div>

      {/* Specialist Header */}
      <ArcticCard variant="cyan" hudCorners className="p-5 md:p-8 mb-6 relative overflow-hidden">
        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4 lg:col-span-3">
            <div className="aspect-square w-full max-w-[220px] mx-auto md:mx-0 rounded-2xl overflow-hidden border border-[#55C8D9]/35 bg-[#080E18] p-2 flex items-center justify-center shadow-2xl">
              <GameImage src={expert.image} alt={expert.name} eager className="w-full h-full object-contain" />
            </div>
          </div>

          <div className="md:col-span-8 lg:col-span-9 space-y-3 text-start">
            <div className="flex flex-wrap items-center gap-2">
              <ActionBadge tone="cyan">
                <GraduationCap className="w-3 h-3" />
                {ar ? expert.specialtyAr : expert.specialty}
              </ActionBadge>
              <ActionBadge tone={prioTone}>{prioLabel}</ActionBadge>
              <ActionBadge tone="slate" className="tabular-nums">
                {ar ? `الجيل ${expert.generation}` : `Gen ${expert.generation}`}
              </ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
              {ar ? expert.nameAr : expert.name}
            </h1>
            <p className="text-base md:text-lg font-bold text-[#EED9A3]">
              <span dir="ltr">{expert.title}</span>
            </p>
            <p className="text-xs md:text-sm text-[#93A5BD] leading-6 max-w-2xl">
              {ar ? expert.f2pNoteAr : expert.f2pNote}
            </p>
          </div>
        </div>
      </ArcticCard>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatTile icon={Layers} label={ar ? 'الجيل' : 'Generation'} value={`G${expert.generation}`} accent="cyan" />
        <StatTile icon={Calendar} label={ar ? 'يوم الفتح' : 'Unlock Day'} value={expert.unlockDay} accent="emerald" />
        <StatTile icon={Sparkles} label={ar ? 'السيغيل إلى 100' : 'Sigils to 100'} value={expert.totalSigilsTo100.toLocaleString()} accent="gold" />
        <StatTile icon={Heart} label={ar ? 'الألفة إلى 100' : 'Affinity to 100'} value={expert.totalAffinityTo100.toLocaleString()} accent="amber" />
      </div>

      {/* Main Content + Sticky Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          {/* Base Bonuses */}
          <ArcticCard className="p-5 md:p-6">
            <h2 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#D6AE63]" />
              {ar ? 'المكافآت الأساسية (الألفة 100)' : 'Base Bonuses (Affinity 100)'}
            </h2>
            <div className={`grid gap-3 ${expert.baseBonuses.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {expert.baseBonuses.map((b) => (
                <div
                  key={b.statKey}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#070C16]/75 border border-white/[0.06] px-4 py-2.5 text-sm"
                >
                  <span className="text-[#C8D5E6]">{b.stat}</span>
                  <span className="font-bold text-[#EED9A3] tabular-nums" dir="ltr">{b.value}%</span>
                </div>
              ))}
            </div>
          </ArcticCard>

          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5 rounded-2xl bg-[#070C16] border border-white/[0.07] p-1.5">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`flex-1 min-w-[110px] px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  tab === t.key
                    ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border border-[#55C8D9]/35'
                    : 'text-[#8195B0] hover:text-white border border-transparent'
                }`}
              >
                {ar ? t.ar : t.en}
              </button>
            ))}
          </div>

          {/* Overview */}
          {tab === 'overview' && (
            <ArcticCard className="p-5 md:p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg text-white">{ar ? 'عن الخبير' : 'About'}</h2>
              <p className="text-[#C8D5E6] text-sm leading-7">
                {ar
                  ? `خبير من طراز "${expert.title}" متخصص في ${expert.specialtyAr}. يظهر في الجيل ${expert.generation} عند اليوم ${expert.unlockDay} من عمر المقاطعة. يحتاج إلى ${expert.totalSigilsTo100.toLocaleString()} سيغيل للوصول إلى علاقة حميمة (المستوى 100) وحوالي ${expert.totalAffinityTo100.toLocaleString()} نقطة ألفة.`
                  : `The "${expert.title}" expert specializes in ${expert.specialty}. Available in Generation ${expert.generation} at state day ${expert.unlockDay}. Requires ${expert.totalSigilsTo100.toLocaleString()} sigils to reach Intimate (level 100) and approximately ${expert.totalAffinityTo100.toLocaleString()} affinity points.`}
              </p>
              <div className="rounded-xl bg-[#D6AE63]/[0.07] border border-[#D6AE63]/25 p-4">
                <p className="text-[#EED9A3] text-xs md:text-sm leading-6">
                  {ar ? EXPERT_UNLOCK_NOTE_AR : EXPERT_UNLOCK_NOTE_EN}
                </p>
              </div>
            </ArcticCard>
          )}

          {/* Skills & Talent */}
          {tab === 'skills' && (
            <ArcticCard className="p-5 md:p-6 space-y-6">
              <div>
                <h2 className="font-heading font-bold text-base text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D6AE63]" />
                  {ar ? 'الموهبة' : 'Talent'}
                </h2>
                <div className="rounded-xl bg-[#D6AE63]/[0.06] border border-[#D6AE63]/25 p-4 space-y-3">
                  <div>
                    <h3 className="text-[#EED9A3] font-bold text-sm">{ar ? (expert.talent.nameAr || expert.talent.name) : expert.talent.name}</h3>
                    <p className="text-[11px] text-[#7A8FA9]" dir="ltr">{expert.talent.name}</p>
                  </div>
                  <p className="text-[#C8D5E6] text-xs md:text-sm leading-6">{ar ? expert.talent.descriptionAr : expert.talent.description}</p>
                  <div className="flex flex-wrap gap-3">
                    {expert.talent.progressions.map((p, i) => (
                      <div key={i} className="rounded-lg bg-[#070C16]/80 border border-white/[0.06] px-3 py-2 text-center min-w-[90px]">
                        <div className="text-[10.5px] text-[#93A5BD] mb-0.5">{p.label}</div>
                        <div className="text-sm font-bold text-[#9AE6F2] tabular-nums" dir="ltr">{p.values[p.values.length - 1]}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-heading font-bold text-base text-white mb-3 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-[#55C8D9]" />
                  {ar ? 'المهارات المكتسبة' : 'Learned Skills'}
                </h2>
                <div className="space-y-3.5">
                  {expert.skills.map((s) => {
                    const lastCost = s.costs.length > 0 ? s.costs[s.costs.length - 1] : undefined;
                    return (
                      <div key={s.id} className="rounded-xl bg-[#070C16]/75 border border-white/[0.06] p-4 space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <h3 className="text-[#9AE6F2] font-bold text-sm">{ar ? (s.nameAr || s.name) : s.name}</h3>
                            <p className="text-[11px] text-[#7A8FA9]">
                              {ar ? `يُفتح عند الألفة ${s.unlockAffinityLevel}` : `Unlocks at affinity ${s.unlockAffinityLevel}`}
                            </p>
                          </div>
                          <ActionBadge tone="gold" className="tabular-nums">Lv {s.maxLevel}</ActionBadge>
                        </div>
                        <p className="text-[#C8D5E6] text-xs md:text-sm leading-6">{ar ? s.descriptionAr : s.description}</p>
                        <div className="flex flex-wrap gap-2.5">
                          {s.progressions.map((p, i) => (
                            <div key={i} className="rounded-lg bg-[#0D1626] border border-white/[0.06] px-3 py-1.5 text-center min-w-[85px]">
                              <div className="text-[10px] text-[#93A5BD]">{p.label}</div>
                              <div className="text-xs font-bold text-[#9AE6F2] tabular-nums" dir="ltr">{p.values[p.values.length - 1]}</div>
                            </div>
                          ))}
                        </div>
                        {lastCost && (
                          <div className="pt-2 border-t border-white/[0.06] text-[11px] text-[#8195B0] tabular-nums">
                            {ar ? `كتب إلى المستوى الأقصى: ${lastCost.books.toLocaleString()}` : `Books to max: ${lastCost.books.toLocaleString()}`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </ArcticCard>
          )}

          {/* Costs */}
          {tab === 'costs' && (
            <ArcticCard className="p-5 md:p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg text-white">
                {ar ? 'تكاليف علاقة الألفة' : 'Affinity Relationship Costs'}
              </h2>
              <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
                <table className="w-full text-start text-xs md:text-sm border-collapse min-w-[460px]">
                  <thead className="bg-[#070C16]">
                    <tr className="border-b border-white/[0.08]">
                      <th className="py-3 px-3 text-start text-[#93A5BD] font-bold text-[11px]">{ar ? 'المستوى' : 'Level'}</th>
                      <th className="py-3 px-3 text-start text-[#93A5BD] font-bold text-[11px]">{ar ? 'الألفة المطلوبة' : 'Affinity Req'}</th>
                      <th className="py-3 px-3 text-start text-[#93A5BD] font-bold text-[11px]">{ar ? 'تكلفة الترقي' : 'Advancement Cost'}</th>
                      <th className="py-3 px-3 text-start text-[#93A5BD] font-bold text-[11px]">{ar ? 'مكافأة الإحصائية' : 'Stat Bonus'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {milestoneLevels.map((l) => (
                      <tr key={l.level} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-2.5 px-3 text-[#F2F6FB] font-bold tabular-nums">{l.level}</td>
                        <td className="py-2.5 px-3 text-[#B6C5D8] tabular-nums" dir="ltr">{l.affinityRequired.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-[#B6C5D8] tabular-nums" dir="ltr">{l.advancementCost != null ? l.advancementCost.toLocaleString() : '—'}</td>
                        <td className="py-2.5 px-3 text-[#EED9A3] font-bold tabular-nums" dir="ltr">+{l.statBonus}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="rounded-xl bg-[#D6AE63]/[0.07] border border-[#D6AE63]/25 p-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#EED9A3] tabular-nums">
                <span>{ar ? `إجمالي السيغيل إلى المستوى 100: ${expert.totalSigilsTo100.toLocaleString()}` : `Total Sigils to Level 100: ${expert.totalSigilsTo100.toLocaleString()}`}</span>
                <span>{ar ? `إجمالي نقاط الألفة إلى المستوى 100: ${expert.totalAffinityTo100.toLocaleString()}` : `Total Affinity to Level 100: ${expert.totalAffinityTo100.toLocaleString()}`}</span>
              </div>
            </ArcticCard>
          )}

          {/* F2P */}
          {tab === 'f2p' && (
            <ArcticCard className="p-5 md:p-6 space-y-4">
              <h2 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#D6AE63]" />
                {ar ? 'نصائح اللاعب المجاني (F2P)' : 'F2P Recommendation'}
              </h2>
              <div className="rounded-xl bg-[#D6AE63]/[0.07] border border-[#D6AE63]/25 p-4">
                <p className="text-[#F2F6FB] text-sm leading-6">{ar ? expert.f2pNoteAr : expert.f2pNote}</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#9AE6F2] mb-1.5">
                  {ar ? 'ترتيب التطوير المقترح' : 'Suggested Development Order'}
                </h3>
                <p className="text-[#93A5BD] text-xs md:text-sm leading-6">
                  {ar
                    ? 'أولوية التطوير: ابدأ بالخبراء ذوي التكلفة المنخفضة والعائد اليومي (أغنيس، سيريل، Baldur). احفظ السيغيل للخبراء باهظي الثمن مثل Romulus و Gareth حتى يصبح دخلك مريحًا.'
                    : 'Development priority: Start with low-cost, high-daily-return experts (Agnes, Cyrille, Baldur). Save sigils for expensive experts like Romulus and Gareth until your income is comfortable.'}
                </p>
              </div>
            </ArcticCard>
          )}
        </div>

        {/* Sticky Info Sidebar */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20 lg:self-start">
          <ArcticCard className="p-5">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D6AE63] mb-3">
              {ar ? 'معلومات سريعة' : 'Quick Info'}
            </h3>
            <dl className="divide-y divide-white/[0.06] text-xs">
              {[
                { k: ar ? 'الاسم' : 'Name', v: expert.name, ltr: true, cls: 'text-white font-semibold' },
                { k: ar ? 'اللقب' : 'Title', v: expert.title, ltr: true, cls: 'text-[#EED9A3] font-semibold' },
                { k: ar ? 'التخصص' : 'Specialty', v: ar ? expert.specialtyAr : expert.specialty, ltr: false, cls: 'text-[#9AE6F2] font-semibold' },
                { k: ar ? 'الجيل' : 'Generation', v: `Gen ${expert.generation}`, ltr: true, cls: 'text-white tabular-nums' },
                { k: ar ? 'يوم الفتح' : 'Unlock Day', v: String(expert.unlockDay), ltr: true, cls: 'text-white tabular-nums' },
                { k: ar ? 'السيغيل إلى 100' : 'Sigils to 100', v: expert.totalSigilsTo100.toLocaleString(), ltr: true, cls: 'text-[#EED9A3] font-bold tabular-nums' },
              ].map((row) => (
                <div key={row.k} className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-[#8195B0]">{row.k}</dt>
                  <dd className={row.cls} dir={row.ltr ? 'ltr' : undefined}>{row.v}</dd>
                </div>
              ))}
            </dl>
          </ArcticCard>

          <ArcticCard className="p-5">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#55C8D9] mb-3">
              {ar ? 'ملخص المهارات' : 'Skills Summary'}
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#D6AE63]/10 border border-[#D6AE63]/20 px-3 py-2">
                <span className="text-[#EED9A3] font-semibold">{ar ? 'الموهبة' : 'Talent'}</span>
                <span className="text-white truncate">{expert.talent.name}</span>
              </div>
              {expert.skills.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-3 py-2">
                  <span className="text-[#C8D5E6] truncate">{s.name}</span>
                  <span className="text-[#55C8D9] font-bold tabular-nums shrink-0">Lv {s.maxLevel}</span>
                </div>
              ))}
            </div>
          </ArcticCard>
        </aside>
      </div>
    </Layout>
  );
}
