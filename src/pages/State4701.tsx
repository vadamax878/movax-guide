import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';

const STATE4701_URL = 'https://state-4701.wos-community.workers.dev/';

const COPY = {
  ar: {
    breadcrumbHome: 'الرئيسية',
    breadcrumb: 'مركز المقاطعة 4701',
    kicker: 'منصة المقاطعة',
    title: 'مركز المقاطعة 4701',
    titleEn: 'State 4701 Center',
    definition: 'منصة لمتابعة بيانات وإحصائيات المقاطعة 4701.',
    creditLabel: 'إعداد وتطوير',
    creditName: 'خالد ابن الوليد',
    openBtn: 'فتح موقع المقاطعة 4701',
    copyBtn: 'نسخ الرابط',
    copied: 'تم نسخ الرابط',
    embedNoteTitle: 'لماذا يُفتح الموقع في تبويب جديد؟',
    embedNote:
      'موقع المقاطعة 4701 الأصلي يمنع تضمينه داخل إطارات (frame-ancestors) حمايةً لمحتواه، لذا لا يمكن عرضه داخل صفحة. احترامًا لهذه الحماية — وعدم تجاوزها — يُفتح الموقع في تبويب جديد بكامل الشاشة وبنفس هويته الأصلية.',
    urlLabel: 'رابط الموقع الأصلي',
  },
  en: {
    breadcrumbHome: 'Home',
    breadcrumb: 'State 4701 Center',
    kicker: 'State Platform',
    title: 'State 4701 Center',
    titleEn: 'مركز المقاطعة 4701',
    definition: 'A platform for tracking State 4701 data and statistics.',
    creditLabel: 'Created & developed by',
    creditName: 'Khaled Ibn Al-Walid',
    openBtn: 'Open the State 4701 website',
    copyBtn: 'Copy link',
    copied: 'Link copied',
    embedNoteTitle: 'Why does the site open in a new tab?',
    embedNote:
      'The original State 4701 website blocks embedding via frame-ancestors to protect its content, so it cannot be displayed inside this page. Out of respect for that protection — without attempting to bypass it — the site opens full-screen in a new tab with its original identity intact.',
    urlLabel: 'Original site URL',
  },
} as const;

export default function State4701() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const c = COPY[lang];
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
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm">
        <Link to="/" className="hover:text-white transition-colors">{c.breadcrumbHome}</Link>
        <span aria-hidden>/</span>
        <span className="text-amber-500 font-medium">{c.breadcrumb}</span>
      </nav>

      <section className="glass-3d p-8 md:p-16 rounded-[30px] mb-16 md:mb-24 relative overflow-hidden text-center">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" aria-hidden />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-[#55C8D9]/10 rounded-full blur-3xl pointer-events-none" aria-hidden />

        <div className="relative z-10 max-w-2xl mx-auto">
          <span className="text-[#7FB0BE] text-xs font-bold uppercase tracking-wider mb-3 block">{c.kicker}</span>
          <h1 className="font-heading font-bold text-4xl md:text-5xl gold-text mb-2 tracking-tight">{c.title}</h1>
          <p className="text-lg md:text-xl text-amber-400 font-bold mb-6" dir={ar ? 'ltr' : 'rtl'}>{c.titleEn}</p>

          <p className="text-white/70 text-base md:text-lg leading-relaxed mb-8">{c.definition}</p>

          {/* Creator credit — shown in both languages in both modes */}
          <div className="inline-block bg-[#101722] border border-[#55C8D9]/25 rounded-2xl px-6 py-4 mb-10">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7FB0BE] mb-1">
              {c.creditLabel}
            </p>
            <p className="text-xl md:text-2xl font-heading font-bold text-white">{ar ? 'خالد ابن الوليد' : 'Khaled Ibn Al-Walid'}</p>
            <p className="text-sm text-[#9CC7D2] font-medium mt-0.5" dir={ar ? 'ltr' : 'rtl'}>{ar ? 'Khaled Ibn Al-Walid' : 'خالد ابن الوليد'}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <a
              href={STATE4701_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-bg text-black px-8 py-3.5 rounded-full font-bold text-base hover:scale-105 transition-all inline-flex items-center gap-2"
            >
              <span aria-hidden>↗</span>
              {c.openBtn}
            </a>
            <button
              type="button"
              onClick={copyUrl}
              className="px-6 py-3.5 rounded-full font-bold text-base border border-white/15 bg-white/5 text-white hover:border-[#7FB0BE]/50 hover:text-[#9CC7D2] transition-all"
            >
              {copied ? c.copied : c.copyBtn}
            </button>
          </div>

          <p className="text-[11px] font-bold uppercase tracking-wider text-white/35 mb-1.5">{c.urlLabel}</p>
          <p className="text-sm text-[#7FB0BE] mb-10" dir="ltr">state-4701.wos-community.workers.dev</p>

          <div className="text-start bg-[#101722] border border-white/5 rounded-2xl p-5">
            <h2 className="font-bold text-white mb-2 text-start">{c.embedNoteTitle}</h2>
            <p className="text-sm leading-7 text-[#B9C4D1] text-start">{c.embedNote}</p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
