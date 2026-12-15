import { useEffect, useState } from 'react';
import { Bell, Check, Clock, ExternalLink, SkipForward, X } from 'lucide-react';
import { CategoryIcon, PlatformBadge, PriorityBadge } from './CategoryIcon';

export function NudgeModal({
  isOpen,
  reels,
  categoriesById,
  notificationPermission,
  onRequestNotifications,
  onMarkDone,
  onSnooze,
  onClose,
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setIndex(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Walk through High priority pending reels first, then any remaining pending reels.
  const pendingHigh = reels.filter((r) => r.status !== 'done' && r.priority === 'High');
  const queue = pendingHigh.length > 0 ? pendingHigh : reels.filter((r) => r.status !== 'done');
  const current = queue[index] || queue[0] || null;

  const handleNext = () => {
    if (queue.length <= 1) {
      onClose();
      return;
    }
    setIndex((prev) => (prev + 1) % queue.length);
  };

  const handleMarkDoneAndNext = () => {
    if (!current) return;
    onMarkDone(current.id);
    if (queue.length <= 1) {
      onClose();
    } else {
      setIndex((prev) => prev % Math.max(1, queue.length - 1));
    }
  };

  const handleSnooze = () => {
    if (!current) return;
    onSnooze?.(current);
    handleNext();
  };

  const categoryObj = current ? categoriesById[current.categoryId || current.category] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Nudge Me Review"
    >
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-sheet-up">
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-semibold text-zinc-100">Nudge Me</h2>
            {queue.length > 0 && (
              <span className="text-xs text-zinc-400">
                {Math.min(index + 1, queue.length)} of {queue.length}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close nudge modal"
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {notificationPermission !== 'unsupported' && notificationPermission !== 'granted' && (
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3">
              <p className="text-xs text-zinc-400">
                Enable browser alerts for reel nudges?
              </p>
              <button
                type="button"
                onClick={onRequestNotifications}
                className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              >
                Enable
              </button>
            </div>
          )}

          {!current ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm font-medium text-zinc-200">You&apos;re all caught up!</p>
              <p className="text-xs text-zinc-400">No pending reels left to nudge.</p>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <PlatformBadge platform={current.platform || 'Web'} />
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-zinc-800 text-zinc-300">
                    <CategoryIcon icon={categoryObj?.icon} className="w-3 h-3 text-indigo-400" />
                    {categoryObj?.label || current.category}
                  </span>
                </div>
                <PriorityBadge priority={current.priority} />
              </div>

              <div>
                <h3 className="text-base font-semibold text-zinc-100">{current.title}</h3>
                <p className="mt-1 text-xs text-indigo-300">
                  Action: {current.actionNote || 'Take a quick look'}
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Clock className="w-3.5 h-3.5" />
                <span>Estimated {current.minutes} min</span>
              </div>

              <div className="pt-2 grid grid-cols-3 gap-2">
                <a
                  href={current.url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!current.url) e.preventDefault();
                  }}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Do Now
                </a>
                <button
                  type="button"
                  onClick={handleSnooze}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Snooze
                </button>
                <button
                  type="button"
                  onClick={handleMarkDoneAndNext}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
