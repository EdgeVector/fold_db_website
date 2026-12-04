import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initAnalytics } from './analytics';
import { initSentry } from './sentry';
import './styles.css';

// Local design previews never send production analytics or fault events.
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
if (!localPreview) {
  void initSentry();
  initAnalytics();
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
