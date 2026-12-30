import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { QuickView } from './quick/QuickView';
import './styles/app.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.hash === '#quick' ? <QuickView /> : <App />}
  </StrictMode>,
);
