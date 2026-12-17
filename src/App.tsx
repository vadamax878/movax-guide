import { Suspense, lazy, type ReactNode } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './pages/Home';
import IntroSplash from './components/ui/IntroSplash';
import { LangProvider, useLang } from './i18n';

// Route-level code splitting: only Home ships in the initial bundle;
// every other page (and its data) loads on demand.
const HeroesIndex = lazy(() => import('./pages/HeroesIndex'));
const HeroPage = lazy(() => import('./pages/HeroPage'));
const GenerationsIndex = lazy(() => import('./pages/GenerationsIndex'));
const GenerationPage = lazy(() => import('./pages/GenerationPage'));
const EventsIndex = lazy(() => import('./pages/EventsIndex'));
const EventPage = lazy(() => import('./pages/EventPage'));
const Development = lazy(() => import('./pages/Development'));
const Economy = lazy(() => import('./pages/Economy'));
const Pets = lazy(() => import('./pages/Pets'));
const AboutRatings = lazy(() => import('./pages/AboutRatings'));
const SectionHub = lazy(() => import('./pages/SectionHub'));
const State4701 = lazy(() => import('./pages/State4701'));
const UpgradeCalculator = lazy(() => import('./pages/UpgradeCalculator'));
const AccountProgressAnalyzer = lazy(() => import('./pages/AccountProgressAnalyzer'));
const SmartCalendar = lazy(() => import('./pages/SmartCalendar'));
const ExpertsIndex = lazy(() => import('./pages/ExpertsIndex'));
const ExpertDetail = lazy(() => import('./pages/ExpertDetail'));
const BearPlanner = lazy(() => import('./pages/BearPlanner'));
const DevPlanner = lazy(() => import('./pages/DevPlanner'));
const HeroUsageComparison = lazy(() => import('./pages/HeroUsageComparison'));
const DailyAssistant = lazy(() => import('./pages/DailyAssistant'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageFallback() {
  const { lang } = useLang();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#080B12]">
      <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-[#55C8D9] animate-spin" aria-hidden />
      <p className="text-sm text-white/50">{lang === 'ar' ? 'جارٍ التحميل…' : 'Loading…'}</p>
    </div>
  );
}

function Page({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{children}</Suspense>;
}

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/heroes', element: <Page><HeroesIndex /></Page> },
  { path: '/heroes/:slug', element: <Page><HeroPage /></Page> },
  { path: '/generations', element: <Page><GenerationsIndex /></Page> },
  { path: '/generations/:gen', element: <Page><GenerationPage /></Page> },
  { path: '/events', element: <Page><EventsIndex /></Page> },
  { path: '/events/:slug', element: <Page><EventPage /></Page> },
  { path: '/development', element: <Page><Development /></Page> },
  { path: '/economy', element: <Page><Economy /></Page> },
  { path: '/pets', element: <Page><Pets /></Page> },
  { path: '/about-ratings', element: <Page><AboutRatings /></Page> },
  { path: '/state-4701', element: <Page><State4701 /></Page> },
  { path: '/calculator', element: <Page><UpgradeCalculator /></Page> },
  { path: '/account-progress-analyzer', element: <Page><AccountProgressAnalyzer /></Page> },
  { path: '/smart-calendar', element: <Page><SmartCalendar /></Page> },
  { path: '/experts', element: <Page><ExpertsIndex /></Page> },
  { path: '/experts/:slug', element: <Page><ExpertDetail /></Page> },
  { path: '/bear-planner', element: <Page><BearPlanner /></Page> },
  { path: '/dev-planner', element: <Page><DevPlanner /></Page> },
  { path: '/usage-comparison', element: <Page><HeroUsageComparison /></Page> },
  { path: '/daily-assistant', element: <Page><DailyAssistant /></Page> },
  { path: '/sections/:topic', element: <Page><SectionHub /></Page> },
  { path: '*', element: <Page><NotFound /></Page> },
]);

export default function App() {
  return (
    <LangProvider>
      <IntroSplash />
      <RouterProvider router={router} />
    </LangProvider>
  );
}
