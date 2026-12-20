import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  GitCompare,
  Landmark,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import SectionHeading from '../components/ui/SectionHeading';
import { useLang } from '../i18n';

const STATE4701_URL = 'https://state-4701.wos-community.workers.dev/';

const COPY = {
  ar: {
    breadcrumbHome: 'الرئيسية',
    breadcrumb: 'مركز المقاطعة 4701',
    kicker: 'منصة المقاطعة',
    title: 'مركز المقاطعة 4701',
    titleEn: 'State 4701 Center',
    definition: 'منصة مخصصة لمتابعة بيانات وإحصائيات المقاطعة 4701 بكامل الشاشة وبنفس هويتها الأصلية.',
    creditLabel: 'إعداد وتطوير',
    creditName: 'خالد ابن الوليد',
    openBtn: 'فتح موقع المقاطعة 4701',
    copyBtn: 'نسخ الرابط',
    copied: 'تم نسخ الرابط',
    embedNoteTitle: 'لماذا يُفتح الموقع في تبويب جديد؟',
    embedNote:
      'موقع المقاطعة 4701 الأصلي يمنع تضمينه داخل إطارات (frame-ancestors) حمايةً لمحتواه، لذا لا يمكن عرضه داخل صفحة. احترامًا لهذه الحماية — وعدم تجاوزها — يُفتح الموقع في تبويب جديد بكامل الشاشة وبنفس هويته الأصلية.',
    urlLabel: 'رابط الموقع الأصلي',
    toolsKicker: 'أدوات مرتبطة محليًا',
    toolsTitle: 'أدوات التخطيط داخل MOVAX',
    toolsSub: 'لا تُعرض بيانات لاعبين أو تحالفات وهمية — استخدم الأدوات المحلية أو افتح منصة المقاطعة الرسمية.',
    statusTitle: 'حالة البوابة',
    statusExternal: 'منصة خارجية مستقلة محمية بـ frame-ancestors',
    statusMode: 'عرض مباشر عبر تبويب جديد آمن',
  },
  en: {
    breadcrumbHome: 'Home',
    breadcrumb: 'State 4701 Center',
    kicker: 'State Platform',
    title: 'State 4701 Center',
    titleEn: 'مركز المقاطعة 4701',
    definition: 'A dedicated platform for tracking State 4701 data and statistics full-screen with its original identity.',
    creditLabel: 'Created & developed by',
    creditName: 'Khaled Ibn Al-Walid',
    openBtn: 'Open the State 4701 website',
    copyBtn: 'Copy link',
    copied: 'Link copied',
    embedNoteTitle: 'Why does the site open in a new tab?',
    embedNote:
      'The original State 4701 website blocks embedding via frame-ancestors to protect its content, so it cannot be displayed inside this page. Out of respect for that protection — without attempting to bypass it — the site opens full-screen in a new tab with its original identity intact.',
    urlLabel: 'Original site URL',
    toolsKicker: 'Local Tools',
    toolsTitle: 'Planning Tools Inside MOVAX',
    toolsSub: 'No fabricated player or alliance data is displayed — use local tools or launch the official State 4701 site.',
    statusTitle: 'Gateway Status',
    statusExternal: 'External standalone site protected by frame-ancestors',
    statusMode: 'Opens safely in a new browser tab',
  },
} as const;

export default function State4701() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const c = COPY[lang];
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const [copied, setCopied] = useState(false);

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(STATE4701_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{c.breadcrumbHome}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#EED9A3] font-semibold">{c.breadcrumb}</span>
      </nav>

      {/* Main Command Gateway Bento */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-7">
        <ArcticCard variant="gold" hudCorners className="lg:col-span-8 p-6 md:p-9 relative overflow-hidden flex flex-col justify-between gap-7">
          <div
            className="absolute -top-24 -end-20 w-80 h-80 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(214,174,99,0.16) 0%, transparent 68%)' }}
            aria-hidden
          />
          <div className="relative space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <ActionBadge tone="gold">
                <Landmark className="w-3 h-3" />
                {c.kicker}
              </ActionBadge>
              <ActionBadge tone="cyan" className="tabular-nums">
                State #4701
              </ActionBadge>
            </div>

            <div>
              <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight">
                {c.title}
              </h1>
              <p className="mt-1.5 text-base md:text-lg font-bold text-[#EED9A3]">
                <span dir={ar ? 'ltr' : 'rtl'}>{c.titleEn}</span>
              </p>
            </div>

            <p className="text-sm md:text-base leading-7 text-[#C8D5E6] max-w-2xl">
              {c.definition}
            </p>

            {/* Primary Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={STATE4701_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#B8934A] via-[#D6AE63] to-[#EED9A3] text-[#080E18] px-6 py-3 font-bold text-sm shadow-[0_14px_28px_-12px_rgba(214,174,99,0.55)] hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <ExternalLink className="w-4 h-4" strokeWidth={2.2} />
                {c.openBtn}
              </a>
              <button
                type="button"
                onClick={copyUrl}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold text-sm border border-[#55C8D9]/35 bg-[#0D1626] text-[#E8F8FB] hover:bg-[#55C8D9]/12 hover:border-[#55C8D9]/60 transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-[#55C8D9]" />}
                {copied ? c.copied : c.copyBtn}
              </button>
            </div>
          </div>

          <div className="relative pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#7A8FA9]">{c.urlLabel}</span>
            <span className="font-mono text-[#9AE6F2] bg-[#070C16]/80 border border-white/[0.07] rounded-lg px-3 py-1" dir="ltr">
              state-4701.wos-community.workers.dev
            </span>
          </div>
        </ArcticCard>

        {/* Creator Credit & Gateway Security Card */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <ArcticCard variant="cyan" className="p-6 text-start space-y-3">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#55C8D9]">
              {c.creditLabel}
            </p>
            <div>
              <p className="text-xl md:text-2xl font-heading font-extrabold text-white">
                {ar ? 'خالد ابن الوليد' : 'Khaled Ibn Al-Walid'}
              </p>
              <p className="text-sm font-semibold text-[#9AE6F2] mt-0.5">
                <span dir={ar ? 'ltr' : 'rtl'}>{ar ? 'Khaled Ibn Al-Walid' : 'خالد ابن الوليد'}</span>
              </p>
            </div>
            <div className="pt-3 border-t border-white/[0.07] space-y-2 text-xs text-[#93A5BD]">
              <p className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{c.statusMode}</span>
              </p>
              <p className="text-[11px] text-[#7A8FA9]">
              {ar ? (
                <>منصة خارجية مستقلة محمية بـ <span dir="ltr">frame-ancestors</span></>
              ) : c.statusExternal}
            </p>
            </div>
          </ArcticCard>

          <ArcticCard className="p-5 text-start flex-1">
            <h2 className="font-heading font-bold text-sm text-[#EED9A3] mb-2">{c.embedNoteTitle}</h2>
            <p className="text-xs leading-6 text-[#93A5BD]">{c.embedNote}</p>
          </ArcticCard>
        </div>
      </section>

      {/* Related Local Tools */}
      <section>
        <SectionHeading
          kicker={c.toolsKicker}
          title={c.toolsTitle}
          subtitle={c.toolsSub}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/smart-calendar?state=4701" className="group block">
            <ArcticCard interactive className="p-5 h-full flex flex-col gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500/12 border border-emerald-400/25 text-emerald-300">
                <CalendarClock className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-base text-white group-hover:text-emerald-300 transition-colors">
                  {ar ? 'التقويم الذكي للمقاطعة 4701' : 'Smart Calendar (State 4701)'}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#8195B0]">
                  {ar ? 'جدول الفعاليات المجتمعية والأحداث المحلية مع ربط تلقائي بمعرّف المقاطعة 4701.' : 'Community and local events schedule pre-linked to State 4701.'}
                </p>
              </div>
            </ArcticCard>
          </Link>

          <Link to="/calculator" className="group block">
            <ArcticCard interactive className="p-5 h-full flex flex-col gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/30 text-[#EED9A3]">
                <Calculator className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-base text-white group-hover:text-[#EED9A3] transition-colors">
                  {ar ? 'حاسبة التطوير' : 'Upgrade Calculator'}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#8195B0]">
                  {ar ? 'احسب تكاليف ووقت المباني والأبحاث والكريستال من بيانات اللعبة الموثقة.' : 'Plan building, research and Fire Crystal costs from documented data.'}
                </p>
              </div>
            </ArcticCard>
          </Link>

          <Link to="/heroes" className="group block">
            <ArcticCard interactive className="p-5 h-full flex flex-col gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 text-[#9AE6F2]">
                <Shield className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-base text-white group-hover:text-[#9AE6F2] transition-colors">
                  {ar ? 'موسوعة الأبطال' : 'Hero Encyclopedia'}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#8195B0]">
                  {ar ? 'استعرض جميع الأبطال والأجيال وقارن التشكيلات حسب نوع المعركة.' : 'Browse all heroes, generations and compare formations by battle mode.'}
                </p>
              </div>
            </ArcticCard>
          </Link>
        </div>

        <div className="mt-4">
          <Link
            to="/hero-comparer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55C8D9] hover:text-[#9AE6F2] transition-colors"
          >
            <GitCompare className="w-3.5 h-3.5" />
            {ar ? 'الانتقال إلى مقارن الأبطال والتشكيلات' : 'Open Hero & Formation Comparer'}
          </Link>
        </div>
      </section>
    </Layout>
  );
}
