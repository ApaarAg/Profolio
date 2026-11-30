import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl =
  document.getElementById('root') ||
  (() => {
    const div = document.createElement('div');
    div.id = 'root';
    document.body.appendChild(div);
    return div;
  })();

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);
