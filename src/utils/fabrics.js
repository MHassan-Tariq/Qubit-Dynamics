import { useState, useEffect, useCallback } from 'react';
import { fetchSiteSettings, updateSiteSettings } from './api.js';

export const DEFAULT_FABRICS = [
  "Pashmina / Kashmiri Shawl",
  "Velvet Embroidered",
  "Pure Wool / Cashmere",
  "Pure Raw Silk 3PC",
  "Banarsi Silk Stitched",
  "Karandi / Khaddar Warm Suit",
  "Marina Winter Ensemble",
  "Luxury Cotton Lawn 3PC",
  "Chiffon & Voile Dupatta",
  "Ready to Wear Stitched",
  "Unstitched Luxury"
];

const STORAGE_KEY = "khayal_apparel_fabrics";

// Read cached fabrics synchronously
export const getLocalFabrics = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter(Boolean);
      }
    }
  } catch (err) {
    console.warn("Failed to parse cached fabrics:", err);
  }
  return [...DEFAULT_FABRICS];
};

// Save fabrics to localStorage, notify listeners, and persist to PostgreSQL via settings API
export const persistFabrics = async (newFabrics) => {
  if (!Array.isArray(newFabrics)) return;
  const cleaned = newFabrics.map(f => String(f).trim()).filter(Boolean);

  // Update localStorage immediately
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
  } catch (err) {
    console.warn("Failed to write fabrics to localStorage:", err);
  }

  // Notify any active components
  window.dispatchEvent(new CustomEvent("khayal:fabrics-updated", { detail: cleaned }));

  // Persist to Neon DB through backend site settings
  try {
    await updateSiteSettings({ apparelFabrics: JSON.stringify(cleaned) });
  } catch (err) {
    console.warn("Could not save fabrics to server settings:", err.message);
  }

  return cleaned;
};

// React hook for consuming and managing fabric options
export const useApparelFabrics = () => {
  const [fabrics, setFabrics] = useState(() => getLocalFabrics());
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  // Fetch from server on mount
  useEffect(() => {
    let isMounted = true;
    const loadFromServer = async () => {
      try {
        const response = await fetchSiteSettings();
        const serverRaw = response?.settings?.apparelFabrics;
        if (serverRaw) {
          const parsed = JSON.parse(serverRaw);
          if (Array.isArray(parsed) && parsed.length > 0 && isMounted) {
            setFabrics(parsed);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          }
        }
      } catch (err) {
        // Fall back to local storage
      }
    };
    loadFromServer();

    const handleUpdate = (e) => {
      if (Array.isArray(e.detail) && isMounted) {
        setFabrics(e.detail);
      }
    };
    window.addEventListener("khayal:fabrics-updated", handleUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("khayal:fabrics-updated", handleUpdate);
    };
  }, []);

  const addFabric = useCallback(async (newFabricName) => {
    const trimmed = String(newFabricName || "").trim();
    if (!trimmed) {
      throw new Error("Fabric / Material name cannot be empty");
    }
    const exists = fabrics.some(f => f.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      throw new Error(`Fabric option "${trimmed}" already exists in the dropdown`);
    }

    const updated = [...fabrics, trimmed];
    setFabrics(updated);
    setLoading(true);
    try {
      await persistFabrics(updated);
      setSaveStatus(`Fabric "${trimmed}" added to dropdown successfully!`);
      setTimeout(() => setSaveStatus(""), 2500);
      return updated;
    } finally {
      setLoading(false);
    }
  }, [fabrics]);

  const removeFabric = useCallback(async (fabricToRemove) => {
    const target = String(fabricToRemove || "").trim().toLowerCase();
    const updated = fabrics.filter(f => f.toLowerCase() !== target);
    if (updated.length === 0) {
      throw new Error("At least one fabric option must remain in the dropdown");
    }

    setFabrics(updated);
    setLoading(true);
    try {
      await persistFabrics(updated);
      setSaveStatus("Fabric option removed from dropdown.");
      setTimeout(() => setSaveStatus(""), 2500);
      return updated;
    } finally {
      setLoading(false);
    }
  }, [fabrics]);

  const moveFabric = useCallback(async (index, direction) => {
    // direction: -1 (move up), 1 (move down)
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= fabrics.length) return;

    const copy = [...fabrics];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);

    setFabrics(copy);
    setLoading(true);
    try {
      await persistFabrics(copy);
      setSaveStatus("Fabric dropdown options reordered successfully!");
      setTimeout(() => setSaveStatus(""), 2000);
      return copy;
    } finally {
      setLoading(false);
    }
  }, [fabrics]);

  return {
    fabrics,
    loading,
    saveStatus,
    addFabric,
    removeFabric,
    moveFabric
  };
};
