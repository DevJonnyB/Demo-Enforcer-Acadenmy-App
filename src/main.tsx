if (import.meta.env.MODE === "development") {
  import("/@vite/client").catch(() => {
    console.warn("⚠️ Vite HMR client not loaded (safe to ignore in Bolt)");
  });
}
import { StrictMode } from 'react';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Development users (only in dev mode)
if (import.meta.env.DEV) {
  import('./dev/seedUsers').then(({ createDevUsers }) => {
    createDevUsers();
  });
}

// Error boundary for better debugging
class ErrorBoundary extends React.Component {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error('❌ Error caught by boundary:', error, errorInfo);
    console.error('Error stack:', error?.stack);
    console.error('Component stack:', errorInfo?.componentStack);
  }

  render() {
    if ((this.state as any).hasError) {
      const error = (this.state as any).error;
      return (
        <div style={{ 
          padding: '20px', 
          textAlign: 'center', 
          fontFamily: 'Arial, sans-serif',
          backgroundColor: '#f5f5f5',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <h1 style={{ color: '#E05A2A', marginBottom: '20px' }}>
            Enforcer Academy
          </h1>
          <p style={{ color: '#666', marginBottom: '10px' }}>
            Ha ocurrido un error al cargar la aplicación
          </p>
          <p style={{ 
            color: '#999', 
            fontSize: '14px',
            marginBottom: '20px',
            maxWidth: '600px',
            wordBreak: 'break-word'
          }}>
            {error?.message || 'Error desconocido'}
          </p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              backgroundColor: '#E05A2A',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Recargar Página
          </button>
          <details style={{ marginTop: '30px', textAlign: 'left', maxWidth: '800px' }}>
            <summary style={{ cursor: 'pointer', color: '#666', marginBottom: '10px' }}>
              Ver detalles técnicos
            </summary>
            <pre style={{ 
              backgroundColor: '#fff',
              padding: '15px',
              borderRadius: '5px',
              overflow: 'auto',
              fontSize: '12px',
              color: '#333',
              textAlign: 'left'
            }}>
              {error?.stack || 'No stack trace available'}
            </pre>
          </details>
        </div>
      );
    }

    return (this.props as any).children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}

try {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
} catch (error) {
  console.error('Failed to render app:', error);
  rootElement.innerHTML = `
    <div style="padding: 20px; text-align: center; font-family: Arial, sans-serif;">
      <h1 style="color: #E05A2A;">Enforcer Academy</h1>
      <p>Error al cargar la aplicación. Por favor recarga la página.</p>
      <button onclick="window.location.reload()" style="padding: 10px 20px; background: #E05A2A; color: white; border: none; border-radius: 5px; cursor: pointer;">
        Recargar
      </button>
    </div>
  `;
}