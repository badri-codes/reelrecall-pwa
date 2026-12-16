import { Check, ExternalLink, RotateCcw, Trash2, X } from 'lucide-react';
import { PRIORITY_OPTIONS, TIME_CHIPS } from '../data/categories';
import { CategoryIcon, PlatformIcon, PriorityDot } from './CategoryIcon';

export function ReelDetailContent({
  reel,
  categories,
  onUpdate,
  onToggleDone,
  onDelete,
  onClose,
}) {
  if (!reel) return null;
  const isDone = reel.status === 'done';
  const currentCat = reel.categoryId || reel.category;

  return (
    <div className="flex flex-col h-full min-w-0">
      {/* Header */}
      <div
        style={{ borderColor: 'var(--border-hairline)' }}
        className="px-5 py-4 border-b flex items-center justify-between gap-2 shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span style={{ color: 'var(--text-secondary)' }}>
            <PlatformIcon platform={reel.platform || 'Web'} className="w-4 h-4" />
          </span>
          <span
            style={{ color: 'var(--text-secondary)' }}
            className="text-[13px] font-medium truncate"
          >
            {reel.platform || 'Web'}
          </span>
          <PriorityDot priority={reel.priority} />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close detail pane"
          style={{ color: 'var(--text-secondary)' }}
          className="p-1.5 rounded-full hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Body */}
      <div className="p-5 space-y-5 overflow-y-auto flex-1 min-w-0">
        <div>
          <label
            style={{ color: 'var(--text-secondary)' }}
            className="block text-[12px] font-medium mb-1.5"
          >
            Title
          </label>
          <input
            type="text"
            value={reel.title}
            onChange={(e) => onUpdate(reel.id, { title: e.target.value })}
            style={{
              backgroundColor: 'var(--bg-grouped)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
            className="w-full px-3 py-2 text-[15px] font-medium rounded-xl border focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label
            style={{ color: 'var(--text-secondary)' }}
            className="block text-[12px] font-medium mb-1.5"
          >
            Action Note
          </label>
          <textarea
            rows={2}
            value={reel.actionNote || ''}
            onChange={(e) => onUpdate(reel.id, { actionNote: e.target.value })}
            style={{
              backgroundColor: 'var(--bg-grouped)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
            className="w-full px-3 py-2 text-[13px] rounded-xl border resize-none focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <span
            style={{ color: 'var(--text-secondary)' }}
            className="block text-[12px] font-medium mb-2"
          >
            Category
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {categories.map((cat) => {
              const selected = currentCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onUpdate(reel.id, { category: cat.id, categoryId: cat.id })}
                  style={{
                    backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-grouped)',
                    borderColor: selected ? 'var(--accent)' : 'var(--border-hairline)',
                    color: selected ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[12px] font-medium border min-w-0 transition-colors cursor-pointer"
                >
                  <CategoryIcon icon={cat.icon} className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{cat.label}</span>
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
            Priority
          </span>
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
            }}
            className="grid grid-cols-3 p-0.5 rounded-xl"
          >
            {PRIORITY_OPTIONS.map((opt) => {
              const active = reel.priority === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onUpdate(reel.id, { priority: opt })}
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
            Estimated Time
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {TIME_CHIPS.map((mins) => {
              const active = Number(reel.minutes) === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onUpdate(reel.id, { minutes: mins })}
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-grouped)',
                    borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                    color: active ? '#ffffff' : 'var(--text-primary)',
                  }}
                  className="py-2 rounded-xl text-[12px] font-medium border tabular-nums transition-colors cursor-pointer"
                >
                  {mins}m
                </button>
              );
            })}
          </div>
        </div>

        {reel.url && (
          <div>
            <span
              style={{ color: 'var(--text-secondary)' }}
              className="block text-[12px] font-medium mb-1"
            >
              Link
            </span>
            <p
              style={{ color: 'var(--text-secondary)' }}
              className="text-[12px] break-all leading-relaxed"
            >
              {reel.url}
            </p>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div
        style={{ borderColor: 'var(--border-hairline)' }}
        className="p-4 border-t space-y-2 shrink-0"
      >
        <div className="grid grid-cols-2 gap-2">
          {reel.url ? (
            <a
              href={reel.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-semibold transition-opacity hover:opacity-90"
            >
              <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
              Open Reel
            </a>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => onToggleDone(reel.id)}
            style={{
              backgroundColor: 'var(--bg-elevated)',
              color: isDone ? 'var(--text-primary)' : 'var(--prio-low)',
            }}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-semibold transition-opacity hover:opacity-90 cursor-pointer"
          >
            {isDone ? (
              <>
                <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
                Mark Pending
              </>
            ) : (
              <>
                <Check className="w-4 h-4" strokeWidth={1.75} />
                Mark Done
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onDelete(reel.id)}
          style={{ color: 'var(--prio-high)' }}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-[13px] font-medium hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
          Delete Reel
        </button>
      </div>
    </div>
  );
}

export function ReelDetailSheet({
  reel,
  categories,
  onUpdate,
  onToggleDone,
  onDelete,
  onClose,
}) {
  if (!reel) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/55 backdrop-blur-xs lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Reel Details"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-hairline)',
        }}
        className="w-full md:max-w-md rounded-t-[24px] md:rounded-2xl border max-h-[88dvh] flex flex-col overflow-hidden animate-ios-sheet"
      >
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-9 h-1 rounded-full bg-zinc-500/40" />
        </div>
        <ReelDetailContent
          reel={reel}
          categories={categories}
          onUpdate={onUpdate}
          onToggleDone={onToggleDone}
          onDelete={onDelete}
          onClose={onClose}
        />
      </div>
    </div>
  );
}
