import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Menu, Search, ShieldCheck, ShoppingBag, User as UserIcon } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../services/formatters';

export const Header: React.FC = () => {
  const { authUser, cartCount, cartSubtotal, wishlist, drawerState, setDrawer } = useStore();

  return (
    <>
      <div className="announcement-bar">
        <div className="announcement-inner">
          <span>
            Flat PKR {BRAND.flatDeliveryPkr} Delivery Across Pakistan · Free Shipping Over {formatPkr(BRAND.freeShippingThresholdPkr)} · Worldwide DHL
          </span>
          <div className="announcement-links">
            <a href={BRAND.instagramUrl} target="_blank" rel="noreferrer">
              {BRAND.handle}
            </a>
            <Link to="/collections/bridals">The Shaadi Edit</Link>
            <Link to="/admin/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={12} /> Admin CMS
            </Link>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <div className="header-left">
            <button
              type="button"
              className="browse-trigger"
              aria-expanded={drawerState.browseOpen}
              aria-controls="browse-collection-drawer"
              onClick={() => setDrawer('browseOpen', !drawerState.browseOpen)}
            >
              <Menu size={16} />
              <span className="browse-text">Browse Collection</span>
            </button>
          </div>

          <Link to="/" className="brand-logo" aria-label={`${BRAND.name} Home`}>
            <span className="brand-logo-word">{BRAND.name}</span>
            <span className="brand-logo-sub">{BRAND.city}</span>
          </Link>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Open search"
              aria-expanded={drawerState.searchOpen}
              onClick={() => setDrawer('searchOpen', !drawerState.searchOpen)}
            >
              <Search size={18} strokeWidth={1.7} />
            </button>

            <Link
              to={authUser ? '/account' : '/login'}
              className="icon-btn"
              aria-label={authUser ? `Account (${authUser.fullName})` : 'Sign In'}
              title={authUser ? authUser.fullName : 'Sign In'}
            >
              <UserIcon size={18} strokeWidth={1.7} />
            </Link>

            <button
              type="button"
              className="icon-btn"
              aria-label={`Wishlist (${wishlist.length} items)`}
              onClick={() => setDrawer('wishlistOpen', true)}
            >
              <Heart size={18} strokeWidth={1.7} />
              {wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="icon-btn cart-btn"
              aria-label={`Shopping bag (${cartCount} items, ${formatPkr(cartSubtotal)})`}
              aria-expanded={drawerState.cartOpen}
              onClick={() => setDrawer('cartOpen', true)}
            >
              <ShoppingBag size={17} strokeWidth={1.7} />
              <span className="cart-pill">{cartCount}</span>
              <span className="cart-total">{formatPkr(cartSubtotal)}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
};
