'use client';

import React from 'react';
import { ShoppingBag, User } from 'lucide-react';

export function VinterlysStar({ size = 14, color = '#d6b472' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="brand-star"
    >
      <path
        d="M12 0L13.8 8.2L21 3L15.8 10.2L24 12L15.8 13.8L21 21L13.8 15.8L12 24L10.2 15.8L3 21L8.2 13.8L0 12L8.2 10.2L3 3L10.2 8.2L12 0Z"
        fill={color}
      />
    </svg>
  );
}

export default function Navbar({ theme = 'dark', scrolled = false, bagCount = 0, user = null, onOpenAuth, onOpenBag, onNavigate }) {
  const isLight = theme === 'light';

  return (
    <header className={`site-nav ${isLight ? 'nav-light' : 'nav-dark'} ${scrolled ? 'nav-scrolled' : ''}`}>
      <a
        href="#hero"
        className="nav-brand"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('hero');
        }}
      >
        <VinterlysStar size={14} color={isLight ? '#a68243' : '#e0c07c'} />
        <span>VINTERLYS</span>
      </a>

      <nav className="nav-links" aria-label="Primary">
        <a
          href="#shop"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('shop');
          }}
        >
          Bars
        </a>
        <a
          href="#the-cut"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('the-cut');
          }}
        >
          The six nights
        </a>
        <a
          href="#winter-box"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('winter-box');
          }}
        >
          Winter box
        </a>
        <a
          href="#finale"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('finale');
          }}
        >
          Our story
        </a>
      </nav>

      <div className="nav-right-group">
        {user?.role === 'admin' && (
          <a href="/admin" className="nav-role-link">
            Admin
          </a>
        )}
        {(user?.role === 'staff' || user?.role === 'admin') && (
          <a href="/staff" className="nav-role-link">
            Staff
          </a>
        )}

        <button type="button" className="nav-auth-btn" onClick={onOpenAuth}>
          <User size={13} strokeWidth={1.6} />
          <span>{user ? `${user.name.split(' ')[0]} · ${user.role}` : 'Sign in / Sign up'}</span>
        </button>

        <button type="button" className="nav-bag-btn" onClick={onOpenBag}>
          <ShoppingBag size={14} strokeWidth={1.6} />
          <span>Bag</span>
          <span className="nav-bag-count">{bagCount}</span>
        </button>
      </div>
    </header>
  );
}
