import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Global error handler — never expose technical details to users in production.
function handleGlobalError(err: unknown): void {
  const isDev = import.meta.env.DEV;
  if (isDev) {
    console.error('[MOVAX GUIDE Global Error]', err);
  }
}

window.addEventListener('error', (event) => {
  handleGlobalError(event.error ?? event.message);
});

window.addEventListener('unhandledrejection', (event) => {
  handleGlobalError(event.reason ?? 'Unhandled promise rejection');
});
