import { useEffect, useState } from 'react';
import { Link2, Plus, Sparkles, X } from 'lucide-react';
import { PRIORITY_OPTIONS, TIME_CHIPS, getSuggestedAction } from '../data/categories';
import { detectPlatform, extractFirstUrl } from '../utils/shareParser';
import { CategoryIcon, PlatformBadge } from './CategoryIcon';

export function ShareSheetModal({
  isOpen,
  initialData,
  categories,
  onAddCustomCategory,
  onSave,
  onClose,
}) {
  const defaultCategoryId = categories[0]?.id || 'food';
  const [url, setUrl] = useState(() => initialData?.url || '');
  const [title, setTitle] = useState(() => initialData?.title || '');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [priority, setPriority] = useState('High');
  const [minutes, setMinutes] = useState(5);
  const [actionNote, setActionNote] = useState(() =>
    getSuggestedAction(defaultCategoryId, categories)
  );
  const [hasCustomNote, setHasCustomNote] = useState(false);

  const [showCustomCatForm, setShowCustomCatForm] = useState(false);
  const [customCatLabel, setCustomCatLabel] = useState('');
  const [customCatAction, setCustomCatAction] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const defaultCat = categories[0]?.id || 'food';
    setUrl(initialData?.url || '');
    setTitle(initialData?.title || '');
    setCategoryId(defaultCat);
    setPriority('High');
    setMinutes(5);
    setActionNote(getSuggestedAction(defaultCat, categories));
    setHasCustomNote(false);
    setShowCustomCatForm(false);
    setCustomCatLabel('');
    setCustomCatAction('');
    setError('');
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const extractedUrl = extractFirstUrl(url) || url.trim();
  const detectedPlatform = extractedUrl ? detectPlatform(extractedUrl) : initialData?.platform || 'Web';

  const handleCategorySelect = (nextId) => {
    setCategoryId(nextId);
    if (!hasCustomNote) {
      setActionNote(getSuggestedAction(nextId, categories));
    }
  };

  const handleCreateCustomCategory = () => {
    const label = customCatLabel.trim();
    if (!label) return;
    const created = onAddCustomCategory(label, customCatAction.trim() || 'Review & take action');
    setCategoryId(created.id);
    if (!hasCustomNote) {
      setActionNote(created.suggestedAction);
    }
    setShowCustomCatForm(false);
    setCustomCatLabel('');
    setCustomCatAction('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalUrl = extractFirstUrl(url) || url.trim();
    if (!finalUrl && !title.trim()) {
      setError('Paste a reel link or enter a title.');
      return;
    }

    const finalTitle =
      title.trim() ||
      (detectedPlatform !== 'Web' ? `${detectedPlatform} Reel` : 'Saved Reel');

    onSave({
      id: `reel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: finalUrl,
      platform: finalUrl ? detectPlatform(finalUrl) : 'Web',
      title: finalTitle,
      category: categoryId,
      categoryId,
      priority,
      minutes: Number(minutes) || 5,
      actionNote: actionNote.trim() || getSuggestedAction(categoryId, categories),
      status: 'pending',
      createdAt: Date.now(),
    });
  };

  const suggestedForCurrent = getSuggestedAction(categoryId, categories);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Save Reel Sheet"
    >
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-sheet-up max-h-[92dvh] flex flex-col">
        {/* Grabber handle on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-zinc-700" />
        </div>

        <div className="px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-zinc-100">
              {initialData?.isShareTarget ? 'Shared to ReelRecall' : 'Save a Reel'}
            </h2>
            <PlatformBadge platform={detectedPlatform} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {/* Shared URL */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Reel Link
            </label>
            <div className="relative">
              <Link2 className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError('');
                }}
                placeholder="https://www.instagram.com/reel/..."
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g. Crispy Paneer Recipe"
              className="w-full px-3 py-2.5 text-sm rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* One-tap Category Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-zinc-400">One-Tap Category</span>
              <button
                type="button"
                onClick={() => setShowCustomCatForm((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                {showCustomCatForm ? 'Cancel' : 'Custom'}
              </button>
            </div>

            {showCustomCatForm && (
              <div className="mb-2.5 p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <input
                  type="text"
                  value={customCatLabel}
                  onChange={(e) => setCustomCatLabel(e.target.value)}
                  placeholder="Category name (e.g. Books)"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customCatAction}
                    onChange={(e) => setCustomCatAction(e.target.value)}
                    placeholder="Default next step (optional)"
                    className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCustomCategory}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const selected = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium border text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-indigo-500/20 border-indigo-500/70 text-indigo-200 shadow-sm'
                        : 'bg-zinc-950/80 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <CategoryIcon
                      icon={cat.icon}
                      className={`w-4 h-4 shrink-0 ${
                        selected ? 'text-indigo-300' : 'text-zinc-400'
                      }`}
                    />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority + Time Chips */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-medium text-zinc-400 mb-1.5">
                Priority
              </span>
              <div className="flex gap-1.5">
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPriority(opt)}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      priority === opt
                        ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-zinc-400 mb-1.5">
                Time Needed
              </span>
              <div className="grid grid-cols-4 gap-1">
                {TIME_CHIPS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setMinutes(mins)}
                    className={`py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      minutes === mins
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Note */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-400">
                Action Note
              </label>
              {actionNote !== suggestedForCurrent && (
                <button
                  type="button"
                  onClick={() => {
                    setActionNote(suggestedForCurrent);
                    setHasCustomNote(false);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  Use &ldquo;{suggestedForCurrent}&rdquo;
                </button>
              )}
            </div>
            <input
              type="text"
              value={actionNote}
              onChange={(e) => {
                setActionNote(e.target.value);
                setHasCustomNote(true);
              }}
              placeholder={suggestedForCurrent}
              className="w-full px-3 py-2.5 text-sm rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-white transition-all cursor-pointer shadow-lg shadow-indigo-950/40"
          >
            Save Reel
          </button>
        </form>
      </div>
    </div>
  );
}
