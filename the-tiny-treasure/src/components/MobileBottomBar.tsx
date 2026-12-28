import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Grid, Menu, Search, ShoppingBag, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomBar: React.FC = () => {
  const { authUser, cartCount, setDrawer } = useStore();
  const { pathname } = useLocation();

  return (
    <nav className="mobile-bottom-bar" aria-label="Mobile navigation">
      <button type="button" className="mobile-bar-item" onClick={() => setDrawer('browseOpen', true)}>
        <Menu size={19} />
        <span>Menu</span>
      </button>
      <Link to="/collections/all" className={`mobile-bar-item ${pathname.startsWith('/collections') ? 'active' : ''}`}>
        <Grid size={19} />
        <span>Shop</span>
      </Link>
      <button type="button" className="mobile-bar-item" onClick={() => setDrawer('searchOpen', true)}>
        <Search size={19} />
        <span>Search</span>
      </button>
      <button type="button" className="mobile-bar-item" onClick={() => setDrawer('cartOpen', true)}>
        <ShoppingBag size={19} />
        {cartCount > 0 && <span className="badge-count" style={{ top: 4, right: 16 }}>{cartCount}</span>}
        <span>Cart</span>
      </button>
      <Link to={authUser ? '/account' : '/login'} className={`mobile-bar-item ${pathname === '/account' || pathname === '/login' ? 'active' : ''}`}>
        <UserIcon size={19} />
        <span>Account</span>
      </Link>
    </nav>
  );
};
