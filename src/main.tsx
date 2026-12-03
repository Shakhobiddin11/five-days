import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/fonts';
import './styles/tokens.css';
import './styles/global.css';

// Vite removes the dev entry, its chunks, and its route from the production build.
const Root = import.meta.env.DEV ? (await import('./dev/DevApp')).DevApp : App;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
