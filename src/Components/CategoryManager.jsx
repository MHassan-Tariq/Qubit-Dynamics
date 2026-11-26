import React, { useState } from 'react';
import { Plus, ArrowUp, ArrowDown, Trash2, Check, AlertCircle, Layers, GripVertical } from 'lucide-react';
import { useApparelCategories } from '../utils/categories.js';

export const CategoryManager = ({ courses = [] }) => {
  const {
    categories,
    loading,
    saveStatus,
    addCategory,
    removeCategory,
    moveCategory
  } = useApparelCategories();

  const [newCatName, setNewCatName] = useState('');
  const [error, setError] = useState('');
  const [deletingCat, setDeletingCat] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setError('Please type a category name first.');
      return;
    }

    try {
      await addCategory(trimmed);
      setNewCatName('');
    } catch (err) {
      setError(err.message || 'Failed to add category');
    }
  };

  const handleRemove = async (catName) => {
    setError('');
    // Check if courses use this category
    const usedCount = courses.filter(
      c => (c.category || '').toLowerCase() === catName.toLowerCase()
    ).length;

    if (usedCount > 0) {
      const confirmed = window.confirm(
        `Notice: There are currently ${usedCount} product(s) assigned to "${catName}".\n\nRemoving it will only remove it from the dropdown options. Existing products will retain their data.\n\nDo you want to proceed?`
      );
      if (!confirmed) return;
    }

    try {
      setDeletingCat(catName);
      await removeCategory(catName);
    } catch (err) {
      setError(err.message || 'Failed to remove category');
    } finally {
      setDeletingCat('');
    }
  };

  const handleMoveUp = (index) => {
    setError('');
    moveCategory(index, -1);
  };

  const handleMoveDown = (index) => {
    setError('');
    moveCategory(index, 1);
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/70 border border-gray-200 mb-8 overflow-hidden font-sans-clean">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white shadow-sm">
            <Layers className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              Category & Portion Dropdown Manager
            </h2>
            <p className="text-xs text-gray-500">
              Add new categories, reorder the dropdown sequence, or remove unused categories.
            </p>
          </div>
        </div>

        {saveStatus && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold animate-fade-in">
            <Check className="h-3.5 w-3.5" />
            <span>{saveStatus}</span>
          </div>
        )}
      </div>

      <div className="p-6 space-y-6">
        {/* Add Category Form */}
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => {
                setNewCatName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Type new category name (e.g. Unstitched Lawn, Velvet Pret, Formal Wear...)"
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-xs sm:text-sm text-gray-900 focus:bg-white focus:border-black focus:outline-none transition shadow-xs"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !newCatName.trim()}
            className="w-full sm:w-auto px-6 py-3 bg-black hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-wider rounded-2xl transition flex items-center justify-center gap-2 shadow-md cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add to Dropdown</span>
          </button>
        </form>

        {error && (
          <div className="flex items-center gap-2 text-xs font-medium text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Categories List with Reordering & Deletion */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 px-1">
            <span>Current Dropdown Sequence ({categories.length} categories)</span>
            <span className="text-[11px] text-gray-400">Use ⬆️ ⬇️ to reorder positions</span>
          </div>

          <div className="grid gap-2">
            {categories.map((catName, index) => {
              const productCount = courses.filter(
                c => (c.category || '').toLowerCase() === catName.toLowerCase()
              ).length;

              const isFirst = index === 0;
              const isLast = index === categories.length - 1;

              return (
                <div
                  key={catName}
                  className="flex items-center justify-between p-3.5 bg-gray-50/80 hover:bg-white rounded-2xl border border-gray-200/90 transition shadow-xs gap-3 group"
                >
                  {/* Left: Position Number & Category Name */}
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gray-200/80 text-gray-700 text-xs font-mono font-bold">
                      {index + 1}
                    </span>
                    <span className="font-semibold text-sm text-gray-900 truncate">
                      {catName}
                    </span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600 whitespace-nowrap">
                      {productCount} {productCount === 1 ? 'product' : 'products'}
                    </span>
                  </div>

                  {/* Right: Actions (Move Up, Move Down, Remove) */}
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMoveUp(index)}
                      disabled={isFirst || loading}
                      className="p-2 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-black hover:text-white disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer shadow-xs"
                      title="Move Up in Dropdown"
                      aria-label={`Move ${catName} Up`}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMoveDown(index)}
                      disabled={isLast || loading}
                      className="p-2 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-black hover:text-white disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer shadow-xs"
                      title="Move Down in Dropdown"
                      aria-label={`Move ${catName} Down`}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(catName)}
                      disabled={loading || categories.length <= 1 || deletingCat === catName}
                      className="p-2 rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer ml-1"
                      title="Remove from Dropdown"
                      aria-label={`Remove ${catName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Visual Preview of Dropdown Sequence */}
        <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span className="font-semibold text-gray-700">Dropdown Preview:</span>
          {categories.map((c, i) => (
            <React.Fragment key={c}>
              <span className="font-medium text-black bg-gray-100 px-2.5 py-1 rounded-lg">
                {c}
              </span>
              {i < categories.length - 1 && <span className="text-gray-300">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;
