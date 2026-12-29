import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api.js';

const StoreContext = createContext(null);

const FALLBACK = {
  storeName: 'ReelVault',
  supportEmail: 'kartikyesaini2@gmail.com',
  instagramHandle: '@dadishortstoriz',
  instagramUrl: 'https://www.instagram.com/dadishortstoriz/',
  heroHeadline: 'Premium Video Collections at Affordable Prices',
  heroSubheadline:
    'Starting at just ₹19. Pay securely via UPI and get instant Google Drive access to curated HD vertical video bundles.',
  announcementText: 'Instant Google Drive Access • Starting at ₹19 • Use WELCOME10 for 10% off',
  announcementActive: true,
  promoBannerTitle: 'Creator Launch Offer',
  promoBannerText: 'Grab any video bundle today and get 10% off instantly at checkout.',
  promoBannerCode: 'WELCOME10',
  promoBannerActive: true,
  aboutStory: '',
  testimonials: [],
  faqs: [],
};

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK);
  const [gateway, setGateway] = useState({ configured: true, mode: 'test' });

  const refresh = useCallback(async () => {
    try {
      const res = await apiFetch('/settings');
      if (res?.settings) setSettings({ ...FALLBACK, ...res.settings });
      if (res?.gateway) setGateway(res.gateway);
    } catch {}
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <StoreContext.Provider value={{ settings, setSettings, gateway, refreshSettings: refresh }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
