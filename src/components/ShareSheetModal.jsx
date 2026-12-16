import { useEffect, useState } from 'react';
import { Link2, Plus, X } from 'lucide-react';
import { PRIORITY_OPTIONS, TIME_CHIPS, getSuggestedAction } from '../data/categories';
import { detectPlatform, extractFirstUrl } from '../utils/shareParser';
import { CategoryIcon, PlatformIcon } from './CategoryIcon';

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
    const nextDefault = categories[0]?.id || 'food';
    setUrl(initialData?.url || '');
    setTitle(initialData?.title || '');
    setCategoryId(nextDefault);
    setPriority('High');
    setMinutes(5);
    setActionNote(getSuggestedAction(nextDefault, categories));
    setHasCustomNote(false);
    setShowCustomCatForm(false);
    setCustomCatLabel('');
    setCustomCatAction('');
    setError('');
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const extractedUrl = extractFirstUrl(url) || url.trim();
  const detectedPlatform = extractedUrl ? detectPlatform(extractedUrl) : initialData?.platform || 'Web';
  const suggestedForCurrent = getSuggestedAction(categoryId, categories);

  const handleCategorySelect = (nextId) => {
    setCategoryId(nextId);
    if (!hasCustomNote) {
      setActionNote(getSuggestedAction(nextId, categories));
    }
  };

  const handleCreateCustomCategory = () => {
    const label = customCatLabel.trim();
    if (!label) return;
    const created = onAddCustomCategory(label, customCatAction.trim() || 'Review and take next step');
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
      actionNote: actionNote.trim() || suggestedForCurrent,
      status: 'pending',
      createdAt: Date.now(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-xs p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Save Reel Sheet"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-hairline)',
        }}
        className="w-full max-w-md rounded-t-[24px] md:rounded-2xl border overflow-hidden animate-ios-sheet max-h-[92dvh] flex flex-col"
      >
        <div className="md:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-9 h-1 rounded-full bg-zinc-500/40" />
        </div>

        <div
          style={{ borderColor: 'var(--border-hairline)' }}
          className="px-5 py-3.5 border-b flex items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <h2
              style={{ color: 'var(--text-primary)' }}
              className="text-[16px] font-semibold tracking-apple truncate"
            >
              {initialData?.isShareTarget ? 'Save Shared Reel' : 'Save Reel'}
            </h2>
            <span
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0"
            >
              <PlatformIcon platform={detectedPlatform} className="w-3 h-3" />
              {detectedPlatform}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            style={{ color: 'var(--text-secondary)' }}
            className="p-1.5 rounded-full hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label
              style={{ color: 'var(--text-secondary)' }}
              className="block text-[12px] font-medium mb-1.5"
            >
              Link
            </label>
            <div className="relative">
              <Link2
                style={{ color: 'var(--text-secondary)' }}
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError('');
                }}
                placeholder="https://www.instagram.com/reel/..."
                style={{
                  backgroundColor: 'var(--bg-grouped)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
                className="w-full pl-9 pr-3 py-2.5 text-[14px] rounded-xl border focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label
              style={{ color: 'var(--text-secondary)' }}
              className="block text-[12px] font-medium mb-1.5"
            >
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g. High Protein Soya Bowl"
              style={{
                backgroundColor: 'var(--bg-grouped)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
              className="w-full px-3 py-2.5 text-[14px] rounded-xl border focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span
                style={{ color: 'var(--text-secondary)' }}
                className="text-[12px] font-medium"
              >
                Category
              </span>
              <button
                type="button"
                onClick={() => setShowCustomCatForm((prev) => !prev)}
                style={{ color: 'var(--accent)' }}
                className="inline-flex items-center gap-1 text-[12px] font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                {showCustomCatForm ? 'Cancel' : 'New'}
              </button>
            </div>

            {showCustomCatForm && (
              <div
                style={{
                  backgroundColor: 'var(--bg-grouped)',
                  borderColor: 'var(--border-hairline)',
                }}
                className="mb-2.5 p-2.5 rounded-xl border space-y-2"
              >
                <input
                  type="text"
                  value={customCatLabel}
                  onChange={(e) => setCustomCatLabel(e.target.value)}
                  placeholder="Category name"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                  className="w-full px-2.5 py-1.5 text-[13px] rounded-lg focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customCatAction}
                    onChange={(e) => setCustomCatAction(e.target.value)}
                    placeholder="Default next step"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-[13px] rounded-lg focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCustomCategory}
                    style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
                    className="px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {categories.map((cat) => {
                const selected = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    style={{
                      backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-grouped)',
                      borderColor: selected ? 'var(--accent)' : 'var(--border-hairline)',
                      color: selected ? 'var(--accent)' : 'var(--text-primary)',
                    }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-[13px] font-medium border text-left min-w-0 transition-colors cursor-pointer"
                  >
                    <CategoryIcon icon={cat.icon} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span
                style={{ color: 'var(--text-secondary)' }}
                className="block text-[12px] font-medium mb-1.5"
              >
                Priority
              </span>
              <div
                style={{ backgroundColor: 'var(--bg-elevated)' }}
                className="grid grid-cols-3 p-0.5 rounded-xl"
              >
                {PRIORITY_OPTIONS.map((opt) => {
                  const active = priority === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPriority(opt)}
                      style={{
                        backgroundColor: active ? 'var(--bg-grouped)' : 'transparent',
                        color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                      }}
                      className="py-1.5 rounded-[10px] text-[12px] font-medium transition-colors cursor-pointer"
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span
                style={{ color: 'var(--text-secondary)' }}
                className="block text-[12px] font-medium mb-1.5"
              >
                Time
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {TIME_CHIPS.map((mins) => {
                  const active = minutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setMinutes(mins)}
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'var(--bg-grouped)',
                        borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                        color: active ? '#ffffff' : 'var(--text-primary)',
                      }}
                      className="py-1.5 rounded-xl text-[12px] font-medium border tabular-nums transition-colors cursor-pointer"
                    >
                      {mins}m
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                style={{ color: 'var(--text-secondary)' }}
                className="text-[12px] font-medium"
              >
                Action Note
              </label>
              {actionNote !== suggestedForCurrent && (
                <button
                  type="button"
                  onClick={() => {
                    setActionNote(suggestedForCurrent);
                    setHasCustomNote(false);
                  }}
                  style={{ color: 'var(--accent)' }}
                  className="text-[11px] font-medium cursor-pointer"
                >
                  Reset suggestion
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
              style={{
                backgroundColor: 'var(--bg-grouped)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
              className="w-full px-3 py-2.5 text-[14px] rounded-xl border focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {error && (
            <p style={{ color: 'var(--prio-high)' }} className="text-[12px]">
              {error}
            </p>
          )}

          <button
            type="submit"
            style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
            className="w-full py-3 rounded-xl text-[15px] font-semibold transition-opacity hover:opacity-90 cursor-pointer"
          >
            Save Reel
          </button>
        </form>
      </div>
    </div>
  );
}
