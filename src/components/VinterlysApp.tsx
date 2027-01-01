'use client';

import React, { useEffect, useState } from 'react';
import Navbar from './Navbar.jsx';
import HeroSection from './HeroSection.jsx';
import CutCollectionSection from './CutCollectionSection.jsx';
import WinterBoxSection from './WinterBoxSection.jsx';
import LanternSection from './LanternSection.jsx';
import ShopSection from './ShopSection.jsx';
import AuroraFinaleSection from './AuroraFinaleSection.jsx';
import Footer from './Footer.jsx';
import BagDrawer from './BagDrawer.jsx';
import QuickLookModal from './QuickLookModal.jsx';
import AuthModal, { type AuthUser } from './AuthModal';
import { BARS } from '@/data/bars.js';

interface BagItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  qty: number;
  image?: string;
  accent?: string;
}

export default function VinterlysApp({
  initialUser
}: {
  initialUser: AuthUser | null;
}) {
  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const [authOpen, setAuthOpen] = useState(false);
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [navTheme, setNavTheme] = useState<'dark' | 'light'>('dark');
  const [navScrolled, setNavScrolled] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [quickLookBar, setQuickLookBar] = useState<unknown>(null);
  const [prefilledBoxBar, setPrefilledBoxBar] = useState<unknown>(null);
  const [checkoutMsg, setCheckoutMsg] = useState('');

  const navigateTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const handleScroll = () => {
      const shopEl = document.getElementById('shop');
      const finaleEl = document.getElementById('finale');
      const y = window.scrollY + 60;
      setNavScrolled(window.scrollY > 48);

      if (shopEl && finaleEl && y >= shopEl.offsetTop && y < finaleEl.offsetTop) {
        setNavTheme('light');
      } else if (y < window.innerHeight * 0.85) {
        setNavTheme(BARS[activeHeroIndex].isLight ? 'light' : 'dark');
      } else {
        setNavTheme('dark');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeHeroIndex]);

  const handleAddToBag = (newItem: BagItem) => {
    setCheckoutMsg('');
    setBagItems((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id ? { ...i, qty: i.qty + newItem.qty } : i
        );
      }
      return [...prev, newItem];
    });
    setBagOpen(true);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setBagItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleCheckout = async () => {
    if (bagItems.length === 0) return;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: bagItems })
      });
      const data = await res.json();
      if (!res.ok) {
        setCheckoutMsg(data?.error ?? 'Could not place order.');
        return;
      }
      setBagItems([]);
      setCheckoutMsg(`Order placed (${data.order.id.slice(0, 8)}).`);
    } catch {
      setCheckoutMsg('Network error placing order.');
    }
  };

  const handleAddToBox = (bar: unknown) => {
    setPrefilledBoxBar(bar);
    navigateTo('winter-box');
  };

  const bagCount = bagItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="vinterlys-app">
      <Navbar
        theme={navTheme}
        scrolled={navScrolled}
        bagCount={bagCount}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onNavigate={navigateTo}
      />

      <main>
        <HeroSection
          activeIndex={activeHeroIndex}
          setActiveIndex={setActiveHeroIndex}
          onAddToBag={handleAddToBag}
          onAddToBox={handleAddToBox}
          onExploreBar={() => navigateTo('the-cut')}
        />

        <CutCollectionSection onShopBar={(bar: unknown) => setQuickLookBar(bar)} />

        <WinterBoxSection
          prefilledBar={prefilledBoxBar}
          onClearPrefill={() => setPrefilledBoxBar(null)}
          onAddBoxToBag={handleAddToBag}
        />

        <LanternSection />

        <ShopSection
          onAddToBag={handleAddToBag}
          onAddToBox={handleAddToBox}
          onQuickLook={(bar: unknown) => setQuickLookBar(bar)}
        />

        <AuroraFinaleSection
          onBuildBox={() => navigateTo('winter-box')}
          onSeeBars={() => navigateTo('shop')}
        />
      </main>

      <Footer onNavigate={navigateTo} />

      <BagDrawer
        open={bagOpen}
        items={bagItems}
        checkoutMsg={checkoutMsg}
        onCheckout={handleCheckout}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
      />

      <QuickLookModal
        bar={quickLookBar}
        onClose={() => setQuickLookBar(null)}
        onAddToBag={handleAddToBag}
        onAddToBox={handleAddToBox}
      />

      <AuthModal
        open={authOpen}
        user={user}
        onClose={() => setAuthOpen(false)}
        onAuthChange={setUser}
      />
    </div>
  );
}
