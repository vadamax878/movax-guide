import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

const NAV_LINKS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/heroes', label: 'قائمة الأبطال' },
  { to: '/generations', label: 'الأجيال 1–19' },
  { to: '/experts', label: 'موسوعة الخبراء' },
  { to: '/development', label: 'التطوير والاقتصاد' },
  { to: '/pets', label: 'الحيوانات الأليفة' },
  { to: '/about-ratings', label: 'حول التقييم' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const location = useLocation();

  const isActive = (to: string) => location.pathname === to;

  return (
    <nav className="fixed top-0 w-full z-[60] border-b border-white/5 bg-[#080B12]/90 backdrop-blur-md" dir="rtl">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link
            to="/"
            className="flex items-center gap-2 font-heading font-bold text-2xl md:text-3xl text-white tracking-tight"
          >
            <span className="text-[#7FB0BE]">MOVAX</span> GUIDE
          </Link>

          <div className="hidden md:flex items-center gap-1 md:gap-6 text-right">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm md:text-base font-medium transition-colors ${
                  isActive(link.to) ? 'text-[#7FB0BE]' : 'text-[#929EAD] hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-[#929EAD] hover:text-white focus:outline-none transition-colors"
              aria-label="بحث"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 text-[#929EAD] hover:text-white focus:outline-none transition-colors"
            aria-label="فتح القائمة"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>
        </div>

        {searchOpen && (
          <div className="md:hidden border-t border-white/5 mt-2 py-4 px-4">
            <input
              type="text"
              placeholder="ابحث عن بطل، جيل، فعالية..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-3 bg-[#101722] border border-white/10 rounded-xl text-primary focus:outline-none focus:border-[#7FB0BE] text-sm font-arabic"
            />
          </div>
        )}

        {open && (
          <div className="md:hidden border-t border-white/5 mt-2 py-4 px-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={`block px-4 py-3 text-base font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-[#151F2D] text-[#7FB0BE] border-r-2 border-[#7FB0BE]'
                    : 'text-[#929EAD] hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
