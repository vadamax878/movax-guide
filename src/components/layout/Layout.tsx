import Sidebar from './Sidebar';
import Footer from './Footer';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col" dir="rtl">
      <Sidebar />
      <main className="flex-1 px-4 md:px-8 py-10 md:py-16 md:pr-80">
        {children}
      </main>
      <Footer />
    </div>
  );
}
