import React, { useState } from 'react';
import { Plus, ArrowUp, ArrowDown, Trash2, Check, AlertCircle, Scissors } from 'lucide-react';
import { useApparelFabrics } from '../utils/fabrics.js';

export const FabricManager = ({ courses = [] }) => {
  const {
    fabrics,
    loading,
    saveStatus,
    addFabric,
    removeFabric,
    moveFabric
  } = useApparelFabrics();

  const [newFabricName, setNewFabricName] = useState('');
  const [error, setError] = useState('');
  const [deletingFabric, setDeletingFabric] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = newFabricName.trim();
    if (!trimmed) {
      setError('Please type a fabric/material name first.');
      return;
    }

    try {
      await addFabric(trimmed);
      setNewFabricName('');
    } catch (err) {
      setError(err.message || 'Failed to add fabric option');
    }
  };

  const handleRemove = async (fabName) => {
    setError('');
    // Check if courses use this fabric (level field)
    const usedCount = courses.filter(
      c => (c.level || '').toLowerCase() === fabName.toLowerCase()
    ).length;

    if (usedCount > 0) {
      const confirmed = window.confirm(
        `Notice: There are currently ${usedCount} product(s) using "${fabName}".\n\nRemoving it will only remove it from the dropdown options. Existing products will retain their fabric details.\n\nDo you want to proceed?`
      );
      if (!confirmed) return;
    }

    try {
      setDeletingFabric(fabName);
      await removeFabric(fabName);
    } catch (err) {
      setError(err.message || 'Failed to remove fabric option');
    } finally {
      setDeletingFabric('');
    }
  };

  const handleMoveUp = (index) => {
    setError('');
    moveFabric(index, -1);
  };

  const handleMoveDown = (index) => {
    setError('');
    moveFabric(index, 1);
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/70 border border-gray-200 overflow-hidden font-sans-clean">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white shadow-sm">
            <Scissors className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              Fabric / Outfit Material Dropdown Manager
            </h2>
            <p className="text-xs text-gray-500">
              Add new fabrics, reorder the dropdown options sequence, or delete unused materials.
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
        {/* Add Fabric Form */}
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={newFabricName}
              onChange={(e) => {
                setNewFabricName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Type new fabric name (e.g. Pure Cotton Lawn, Organza Jacquard, Velvet Pret...)"
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-xs sm:text-sm text-gray-900 focus:bg-white focus:border-black focus:outline-none transition shadow-xs"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !newFabricName.trim()}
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

        {/* Fabrics List with Reordering & Deletion */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 px-1">
            <span>Current Fabric Dropdown Options ({fabrics.length} options)</span>
            <span className="text-[11px] text-gray-400">Use ⬆️ ⬇️ to reorder positions</span>
          </div>

          <div className="grid gap-2 max-h-[380px] overflow-y-auto pr-1">
            {fabrics.map((fabName, index) => {
              const productCount = courses.filter(
                c => (c.level || '').toLowerCase() === fabName.toLowerCase()
              ).length;

              const isFirst = index === 0;
              const isLast = index === fabrics.length - 1;

              return (
                <div
                  key={fabName}
                  className="flex items-center justify-between p-3.5 bg-gray-50/80 hover:bg-white rounded-2xl border border-gray-200/90 transition shadow-xs gap-3 group"
                >
                  {/* Left: Position Number & Fabric Name */}
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gray-200/80 text-gray-700 text-xs font-mono font-bold">
                      {index + 1}
                    </span>
                    <span className="font-semibold text-sm text-gray-900 truncate">
                      {fabName}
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
                      aria-label={`Move ${fabName} Up`}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMoveDown(index)}
                      disabled={isLast || loading}
                      className="p-2 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-black hover:text-white disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer shadow-xs"
                      title="Move Down in Dropdown"
                      aria-label={`Move ${fabName} Down`}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(fabName)}
                      disabled={loading || fabrics.length <= 1 || deletingFabric === fabName}
                      className="p-2 rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer ml-1"
                      title="Remove from Dropdown"
                      aria-label={`Remove ${fabName}`}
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
          {fabrics.map((f, i) => (
            <React.Fragment key={f}>
              <span className="font-medium text-black bg-gray-100 px-2.5 py-1 rounded-lg">
                {f}
              </span>
              {i < fabrics.length - 1 && <span className="text-gray-300">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FabricManager;
