import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchSiteSettings } from '../utils/api.js';

const SiteContext = createContext();

const DEFAULT_SETTINGS = {
  logoUrl: '/img/logo.png',
  footerAbout: "Embodying Pakistan's rich textile heritage with contemporary luxury silhouettes, fine threadwork, and uncompromised elegance.",
  brandName: "Khayal's Collection",
};

export const SiteProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    try {
      const data = await fetchSiteSettings();
      if (data?.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch (error) {
      console.error('Failed to load site settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <SiteContext.Provider value={{ settings, loadSettings, loading }}>
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
};
