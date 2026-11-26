import { useState, useEffect, useCallback } from 'react';
import { fetchSiteSettings, updateSiteSettings } from './api.js';

export const DEFAULT_CATEGORIES = [
  "Shawls",
  "Silk Collection",
  "Winter Collection",
  "Summer Collection"
];

const STORAGE_KEY = "khayal_apparel_categories";

// Read cached categories synchronously
export const getLocalCategories = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter(Boolean);
      }
    }
  } catch (err) {
    console.warn("Failed to parse cached categories:", err);
  }
  return [...DEFAULT_CATEGORIES];
};

// Save categories to localStorage, notify listeners, and persist to PostgreSQL via settings API
export const persistCategories = async (newCategories) => {
  if (!Array.isArray(newCategories)) return;
  const cleaned = newCategories.map(c => String(c).trim()).filter(Boolean);
  
  // Update localStorage immediately
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
  } catch (err) {
    console.warn("Failed to write categories to localStorage:", err);
  }

  // Notify any active components in this or other tabs
  window.dispatchEvent(new CustomEvent("khayal:categories-updated", { detail: cleaned }));

  // Persist to Neon DB through backend site settings
  try {
    await updateSiteSettings({ apparelCategories: JSON.stringify(cleaned) });
  } catch (err) {
    console.warn("Could not save categories to server settings:", err.message);
  }

  return cleaned;
};

// React hook for consuming and managing categories
export const useApparelCategories = () => {
  const [categories, setCategories] = useState(() => getLocalCategories());
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(""); // feedback message

  // Fetch from server on mount
  useEffect(() => {
    let isMounted = true;
    const loadFromServer = async () => {
      try {
        const response = await fetchSiteSettings();
        const serverRaw = response?.settings?.apparelCategories;
        if (serverRaw) {
          const parsed = JSON.parse(serverRaw);
          if (Array.isArray(parsed) && parsed.length > 0 && isMounted) {
            setCategories(parsed);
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
        setCategories(e.detail);
      }
    };
    window.addEventListener("khayal:categories-updated", handleUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("khayal:categories-updated", handleUpdate);
    };
  }, []);

  const addCategory = useCallback(async (newCategoryName) => {
    const trimmed = String(newCategoryName || "").trim();
    if (!trimmed) {
      throw new Error("Category name cannot be empty");
    }
    const exists = categories.some(c => c.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      throw new Error(`Category "${trimmed}" already exists in the list`);
    }

    const updated = [...categories, trimmed];
    setCategories(updated);
    setLoading(true);
    try {
      await persistCategories(updated);
      setSaveStatus(`Category "${trimmed}" added successfully!`);
      setTimeout(() => setSaveStatus(""), 2500);
      return updated;
    } finally {
      setLoading(false);
    }
  }, [categories]);

  const removeCategory = useCallback(async (categoryToRemove) => {
    const target = String(categoryToRemove || "").trim().toLowerCase();
    const updated = categories.filter(c => c.toLowerCase() !== target);
    if (updated.length === 0) {
      throw new Error("At least one category must remain in the catalog");
    }

    setCategories(updated);
    setLoading(true);
    try {
      await persistCategories(updated);
      setSaveStatus(`Category removed from dropdown options.`);
      setTimeout(() => setSaveStatus(""), 2500);
      return updated;
    } finally {
      setLoading(false);
    }
  }, [categories]);

  const moveCategory = useCallback(async (index, direction) => {
    // direction: -1 (move up), 1 (move down)
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const copy = [...categories];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);

    setCategories(copy);
    setLoading(true);
    try {
      await persistCategories(copy);
      setSaveStatus("Categories reordered successfully!");
      setTimeout(() => setSaveStatus(""), 2000);
      return copy;
    } finally {
      setLoading(false);
    }
  }, [categories]);

  return {
    categories,
    loading,
    saveStatus,
    addCategory,
    removeCategory,
    moveCategory
  };
};
