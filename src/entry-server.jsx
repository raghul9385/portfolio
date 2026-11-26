import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

/**
 * Renders the whole page to HTML at build time (see scripts/prerender.mjs),
 * so visitors see content before any JavaScript runs and search engines and
 * link previews can read it. The browser then takes it over (hydration).
 */
export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
