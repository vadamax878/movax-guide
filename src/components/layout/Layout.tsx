import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';
import Breadcrumbs from './Breadcrumbs';
import { useLang } from '../../i18n';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { dir } = useLang();
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try { return localStorage.getItem('movax-sidebar-collapsed') === '1'; } catch { return false; }
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem('movax-sidebar-collapsed', next ? '1' : '0'); } catch { /* ignore */ }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex lux-backdrop" dir={dir}>
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar collapsed={collapsed} onToggleSidebar={toggleSidebar} onOpenMobile={() => setMobileOpen(true)} />
        <Breadcrumbs />
        <main className="flex-1 px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10 pb-14 lg:pb-16 w-full max-w-[1536px] mx-auto">
          {children}
        </main>
        <Footer />
      </div>
      <MobileBottomNav onOpenMenu={() => setMobileOpen(true)} />
    </div>
  );
}