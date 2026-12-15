import { useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n';

const SEEN_KEY = 'movax-intro-seen';

/**
 * Premium intro splash — shows once per browser session (sessionStorage),
 * ~1.9s + 0.45s fade-out, click anywhere or the skip button dismisses it.
 * Under prefers-reduced-motion it never animates (component hides instantly).
 */
export default function IntroSplash() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [leaving, setLeaving] = useState(false);
  const finishedRef = useRef(false);

  const finish = useCallback((withFade: boolean) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
    if (withFade) {
      setLeaving(true);
      window.setTimeout(() => setVisible(false), 480);
    } else {
      setVisible(false);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      finishedRef.current = true;
      setVisible(false);
      return;
    }
    const t = window.setTimeout(() => finish(true), 1900);
    return () => window.clearTimeout(t);
  }, [visible, finish]);

  if (!visible) return null;

  const skipLabel = ar ? 'تخطي المقدمة' : 'Skip intro';

  return (
    <div
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#080B12] px-6 text-center ${leaving ? 'intro-leaving' : ''}`}
      role="dialog"
      aria-label={ar ? 'مقدمة MOVAX GUIDE' : 'MOVAX GUIDE intro'}
      onClick={() => finish(true)}
    >
      <div
        className="intro-glow absolute w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(214,174,99,.20) 0%, rgba(214,174,99,0) 65%)' }}
        aria-hidden
      />
      <div className="intro-logo relative font-heading font-bold tracking-tight text-5xl md:text-7xl">
        <span className="gold-premium-text">MOVAX</span>{' '}
        <span className="text-white">GUIDE</span>
      </div>
      <div
        className="intro-rule relative mt-6 h-px w-44 bg-gradient-to-l from-transparent via-[#D6AE63]/70 to-transparent"
        aria-hidden
      />
      <p className="intro-tag relative mt-5 text-base md:text-xl text-[#C9D4E2]">
        {ar ? 'دليلك المتكامل لعالم Whiteout Survival' : 'Your complete guide to the world of Whiteout Survival'}
      </p>
      <button
        type="button"
        aria-label={skipLabel}
        onClick={(e) => {
          e.stopPropagation();
          finish(true);
        }}
        className="absolute bottom-8 text-xs text-white/40 hover:text-white/85 border border-white/10 hover:border-[#D6AE63]/50 rounded-full px-4 py-1.5 transition-colors"
      >
        {skipLabel} ✕
      </button>
    </div>
  );
}
