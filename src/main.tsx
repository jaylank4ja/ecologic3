import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global error listener to debug blank screen
window.onerror = (message, source, lineno, colno, error) => {
  console.error("GLOBAL ERROR:", message, "at", source, ":", lineno, ":", colno, error);
  const root = document.getElementById('root');
  if (root && root.innerHTML === '') {
    root.innerHTML = `<div style="padding: 20px; background: #fff; color: #000; font-family: sans-serif;">
      <h2>Critical Application Crash</h2>
      <p>${message}</p>
      <pre style="font-size: 10px; overflow: auto; background: #f4f4f4; padding: 10px;">${error?.stack || ''}</pre>
    </div>`;
  }
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error("FATAL: Root element not found");
} else {
  createRoot(rootElement).render(
    <App />
  );
}
