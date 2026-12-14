import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Home from './pages/Home';
import HeroesIndex from './pages/HeroesIndex';
import HeroPage from './pages/HeroPage';
import GenerationsIndex from './pages/GenerationsIndex';
import GenerationPage from './pages/GenerationPage';
import EventsIndex from './pages/EventsIndex';
import EventPage from './pages/EventPage';
import Development from './pages/Development';
import Economy from './pages/Economy';
import Pets from './pages/Pets';
import AboutRatings from './pages/AboutRatings';
import NotFound from './pages/NotFound';

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/heroes', element: <HeroesIndex /> },
  { path: '/heroes/:slug', element: <HeroPage /> },
  { path: '/generations', element: <GenerationsIndex /> },
  { path: '/generations/:gen', element: <GenerationPage /> },
  { path: '/events', element: <EventsIndex /> },
  { path: '/events/:slug', element: <EventPage /> },
  { path: '/development', element: <Development /> },
  { path: '/economy', element: <Economy /> },
  { path: '/pets', element: <Pets /> },
  { path: '/about-ratings', element: <AboutRatings /> },
  { path: '*', element: <NotFound /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
