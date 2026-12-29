import React from 'react';
import ReactDOM from 'react-dom/client';
import EventsVisualReview from './EventsVisualReview';
import './gallery.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <EventsVisualReview />
  </React.StrictMode>,
);
