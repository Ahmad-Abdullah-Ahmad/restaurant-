import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AlertTriangle } from 'lucide-react';
import App from './App';
import { AuthProvider } from './lib/auth';
import DynamicBg from './components/DynamicBg';
import './index.css';

// Ensure browser tab bar displays the official Three Coffee Roasters favicon
(() => {
  document.title = 'Three Coffee Roasters · DHA Phase 2, Lahore';
  document.querySelectorAll('link[rel*="icon"]').forEach((el) => el.remove());
  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/png';
  link.href = '/three/favicon.png?v=5';
  document.head.appendChild(link);
})();

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen grid place-items-center p-6">
          <div className="card p-8 max-w-md text-center space-y-3">
            <div className="h-14 w-14 mx-auto rounded-2xl bg-lav-100 text-lav-600 grid place-items-center">
              <AlertTriangle size={28} />
            </div>
            <h2 className="font-display text-2xl font-extrabold">Something went wrong</h2>
            <p className="text-xs text-ink-soft break-words bg-lav-50 rounded-2xl p-3 font-mono">{String(this.state.error?.message || this.state.error)}</p>
            <button className="btn-primary" onClick={() => window.location.reload()}>Reload page</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <DynamicBg />
      <BrowserRouter>
        <AuthProvider>
          <App />
          <Toaster
            position="top-center"
            toastOptions={{
              style: { borderRadius: '14px', background: '#202125', color: '#ffffff', fontWeight: 600, fontSize: 14, padding: '10px 16px' },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);
