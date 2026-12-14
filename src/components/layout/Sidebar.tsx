import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

const NAV_GROUPS = [
  {
    label: 'الرئيسية',
    items: [
      { to: '/', label: 'الرئيسية' },
    ],
  },
  {
    label: 'الأبطال',
    items: [
      { to: '/heroes', label: 'جميع الأبطال' },
      { to: '/generations', label: 'بالأجيال (1–19)' },
    ],
  },
  {
    label: 'التطوير والاقتصاد',
    items: [
      { to: '/development', label: 'تطوير الحاكم والعتاد' },
      { to: '/economy', label: 'أبطال الاقتصاد والجمع' },
      { to: '/pets', label: 'الحيوانات الأليفة' },
    ],
  },
  {
    label: 'الفعاليات',
    items: [
      { to: '/events', label: 'جميع الفعاليات' },
      { to: '/events/bear-trap', label: 'صيد الدب (Bear Trap)' },
      { to: '/events/lucky-wheel', label: 'العجلة المحظوظة' },
      { to: '/events/hall-of-heroes', label: 'قاعة الأبطال' },
      { to: '/events/king-of-icefield', label: 'ملك الجليد' },
      { to: '/events/state-of-power', label: 'قوة الدولة (SVS)' },
      { to: '/events/fishing-event', label: 'بطولة الصيد (Fishing)' },
      { to: '/events/harvest-festival', label: 'مهرجان الحصاد' },
      { to: '/events/dream-memory', label: 'ذاكرة الأحلام' },
      { to: '/events/fortress-battle', label: 'معركة الحصون والقلاع' },
      { to: '/events/brothers-in-arms', label: 'الإخوة في السلاح' },
      { to: '/events/ruler-development', label: 'تطوير الحاكم والتمائم' },
      { to: '/events/rally-secrets', label: 'أسرار الحشود' },
      { to: '/events/rage-event', label: 'فعالية جو الغضب' },
      { to: '/events/formation-battle', label: 'معركة التشكيل' },
      { to: '/events/ice-mine', label: 'المنجم الجليدي' },
      { to: '/events/maze', label: 'المتاهة' },
      { to: '/events/equipment-guide', label: 'المعدات والتعويذات' },
      { to: '/events/foundry-shop', label: 'مسبك الصب' },
      { to: '/events/general-tips', label: 'نصائح عامة' },
      { to: '/events/alliance-notes', label: 'ملاحظات التحالف' },
    ],
  },
  {
    label: 'عن الموقع',
    items: [
      { to: '/about-ratings', label: 'حول التقييم' },
    ],
  },
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const isActive = (to: string) => location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <>
      {/* Backdrop for mobile */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          aria-label="إغلاق القائمة"
        />
      )}

      {/* Sidebar drawer */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full md:w-80 bg-[#0a0a0a]/95 border-l border-white/10 backdrop-blur-xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          open || (typeof window !== 'undefined' && window.innerWidth >= 768) ? 'translate-x-0' : 'translate-x-full'
        }`}
        dir="rtl"
        aria-label="القائمة الجانبية"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="h-16 md:h-20 flex items-center justify-between px-6 md:px-8 border-b border-white/5">
            <Link
              to="/"
              className="flex items-center gap-2 font-heading font-bold text-xl md:text-2xl text-white tracking-tight"
            >
              <span className="text-amber-500">MOVAX</span> GUIDE
            </Link>
            <button
              onClick={() => setOpen(false)}
              className="md:hidden p-2 text-white/60 hover:text-white focus:outline-none"
              aria-label="إغلاق القائمة"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-6 md:py-8 px-4 md:px-6 space-y-1">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="mb-4">
                <h3 className="px-4 mb-2 text-[10px] md:text-xs font-bold text-white/40 uppercase tracking-wider">
                  {group.label}
                </h3>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = isActive(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          active
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                            : 'text-white/50 hover:text-white hover:bg-white/5 hover:border-white/5 border-transparent'
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="pt-4 px-4 border-t border-white/5">
              <p className="text-[10px] text-white/30 font-arabic text-center">
                مشروع معجب غير رسمي
              </p>
            </div>
          </nav>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 bg-[#050505]/50">
          <p className="text-[10px] text-white/30 font-arabic text-center tracking-widest uppercase">
            movax guide © ٢٠٢٦
          </p>
        </div>
      </aside>

      {/* Mobile hamburger button (shown when sidebar is closed on mobile) */}
      <button
        className="fixed top-4 left-4 z-[60] bg-amber-500/10 border border-amber-500/30 p-3 rounded-lg text-amber-400 hover:bg-amber-500/20 hover:text-white transition-all md:hidden focus:outline-none focus:ring-2 focus:ring-amber-500"
        onClick={() => setOpen(true)}
        aria-label="فتح القائمة الجانبية"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>
    </>
  );
}
