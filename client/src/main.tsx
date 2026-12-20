import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { inPreview } from './demo/session';
import './index.css';
import './theme/portal.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={inPreview ? '/preview' : '/'}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
