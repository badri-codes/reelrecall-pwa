import { useState } from 'react';
import { Bell, Check, Clock, ExternalLink, SkipForward, X } from 'lucide-react';
import { PlatformIcon, PriorityDot } from './CategoryIcon';

export function NudgeQueue({
  reels,
  categoriesById,
  notificationPermission,
  onRequestNotifications,
  onMarkDone,
  onSnooze,
  onFinish,
}) {
  const [index, setIndex] = useState(0);

  const pendingHigh = reels.filter((r) => r.status !== 'done' && r.priority === 'High');
  const queue = pendingHigh.length > 0 ? pendingHigh : reels.filter((r) => r.status !== 'done');
  const current = queue[index] || queue[0] || null;

  const handleSnooze = () => {
    if (!current) return;
    onSnooze?.(current);
    if (queue.length <= 1) {
      onFinish?.();
    } else {
      setIndex((prev) => (prev + 1) % queue.length);
    }
  };

  const handleMarkDone = () => {
    if (!current) return;
    onMarkDone(current.id);
    if (queue.length <= 1) {
      onFinish?.();
    } else {
      setIndex((prev) => prev % Math.max(1, queue.length - 1));
    }
  };

  const catLabel = current
    ? categoriesById[current.categoryId || current.category]?.label || current.category
    : '';

  return (
    <div className="space-y-4">
      {notificationPermission !== 'unsupported' && notificationPermission !== 'granted' && (
        <div
          style={{
            backgroundColor: 'var(--bg-grouped)',
            borderColor: 'var(--border-hairline)',
          }}
          className="rounded-xl border px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Bell
              style={{ color: 'var(--accent)' }}
              className="w-4 h-4 shrink-0"
              strokeWidth={1.75}
            />
            <span
              style={{ color: 'var(--text-secondary)' }}
              className="text-[13px] truncate"
            >
              Enable browser notifications for nudges
            </span>
          </div>
          <button
            type="button"
            onClick={onRequestNotifications}
            style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
            className="shrink-0 px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer"
          >
            Enable
          </button>
        </div>
      )}

      {!current ? (
        <div
          style={{
            backgroundColor: 'var(--bg-grouped)',
            borderColor: 'var(--border-hairline)',
          }}
          className="rounded-xl border p-8 text-center space-y-1.5"
        >
          <p
            style={{ color: 'var(--text-primary)' }}
            className="text-[15px] font-semibold"
          >
            All caught up
          </p>
          <p style={{ color: 'var(--text-secondary)' }} className="text-[13px]">
            No pending reels left in your nudge queue.
          </p>
        </div>
      ) : (
        <div
          style={{
            backgroundColor: 'var(--bg-grouped)',
            borderColor: 'var(--border-hairline)',
          }}
          className="rounded-2xl border p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div
              style={{ color: 'var(--text-secondary)' }}
              className="flex items-center gap-2 text-[12px] min-w-0"
            >
              <PlatformIcon platform={current.platform || 'Web'} />
              <span>{current.platform}</span>
              <span>·</span>
              <span className="truncate">{catLabel}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <PriorityDot priority={current.priority} />
              <span
                style={{ color: 'var(--text-secondary)' }}
                className="text-[12px] tabular-nums"
              >
                {Math.min(index + 1, queue.length)} of {queue.length}
              </span>
            </div>
          </div>

          <div>
            <h3
              style={{ color: 'var(--text-primary)' }}
              className="text-[18px] font-semibold tracking-apple leading-snug"
            >
              {current.title}
            </h3>
            <p
              style={{ color: 'var(--text-secondary)' }}
              className="text-[14px] mt-1.5"
            >
              {current.actionNote || 'Open and review this reel'}
            </p>
          </div>

          <div
            style={{ color: 'var(--text-secondary)' }}
            className="flex items-center gap-1.5 text-[12px] tabular-nums"
          >
            <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Estimated {current.minutes} min</span>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <a
              href={current.url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!current.url) e.preventDefault();
              }}
              style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
              Open Now
            </a>
            <button
              type="button"
              onClick={handleSnooze}
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-medium cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" strokeWidth={1.75} />
              Snooze
            </button>
            <button
              type="button"
              onClick={handleMarkDone}
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--prio-low)',
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-semibold cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
              Mark Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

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
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-xs p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Nudges Walkthrough"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-hairline)',
        }}
        className="w-full max-w-md rounded-t-[24px] md:rounded-2xl border overflow-hidden animate-ios-sheet"
      >
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-9 h-1 rounded-full bg-zinc-500/40" />
        </div>

        <div
          style={{ borderColor: 'var(--border-hairline)' }}
          className="px-5 py-3.5 border-b flex items-center justify-between"
        >
          <h2
            style={{ color: 'var(--text-primary)' }}
            className="text-[16px] font-semibold tracking-apple"
          >
            Nudges
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Nudges"
            style={{ color: 'var(--text-secondary)' }}
            className="p-1.5 rounded-full hover:bg-[var(--bg-elevated)] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-5">
          <NudgeQueue
            reels={reels}
            categoriesById={categoriesById}
            notificationPermission={notificationPermission}
            onRequestNotifications={onRequestNotifications}
            onMarkDone={onMarkDone}
            onSnooze={onSnooze}
            onFinish={onClose}
          />
        </div>
      </div>
    </div>
  );
}
