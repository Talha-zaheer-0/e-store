import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import './styles/admin.css';
import { StoreProvider } from './context/StoreContext';
import { AdminProvider } from './context/AdminContext';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <AdminProvider>
        <App />
      </AdminProvider>
    </StoreProvider>
  </StrictMode>
);
