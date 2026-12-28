import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { BrowseDrawer } from './BrowseDrawer';
import { SearchModal } from './SearchModal';
import { CartDrawer } from './CartDrawer';
import { WishlistDrawer } from './WishlistDrawer';
import { QuickVariantModal } from './QuickVariantModal';
import { Footer } from './Footer';
import { MobileBottomBar } from './MobileBottomBar';
import { ToastViewport } from './ToastViewport';

export const AppShell: React.FC = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
      <MobileBottomBar />
      <BrowseDrawer />
      <SearchModal />
      <CartDrawer />
      <WishlistDrawer />
      <QuickVariantModal />
      <ToastViewport />
    </div>
  );
};
