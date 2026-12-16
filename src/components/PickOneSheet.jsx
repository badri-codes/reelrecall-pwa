import { Check, Clock, ExternalLink, X } from 'lucide-react';
import { PICK_TIME_OPTIONS } from '../data/categories';
import { PlatformIcon, PriorityDot } from './CategoryIcon';

export function PickOneSheet({
  isOpen,
  selectedMaxMinutes,
  matchedReel,
  categoryLabel,
  onSelectTime,
  onMarkDone,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-xs p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pick One For Me"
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
            Pick One For Me
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Pick One"
            style={{ color: 'var(--text-secondary)' }}
            className="p-1.5 rounded-full hover:bg-[var(--bg-elevated)] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <span
              style={{ color: 'var(--text-secondary)' }}
              className="block text-[12px] font-medium mb-2"
            >
              Available time right now
            </span>
            <div
              style={{ backgroundColor: 'var(--bg-elevated)' }}
              className="grid grid-cols-3 p-0.5 rounded-xl"
            >
              {PICK_TIME_OPTIONS.map((opt) => {
                const active = selectedMaxMinutes === opt.maxMinutes;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onSelectTime(opt.maxMinutes)}
                    style={{
                      backgroundColor: active ? 'var(--bg-grouped)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                    className="py-1.5 rounded-[10px] text-[13px] font-medium tabular-nums transition-colors cursor-pointer"
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {matchedReel ? (
            <div
              style={{
                backgroundColor: 'var(--bg-grouped)',
                borderColor: 'var(--border-hairline)',
              }}
              className="rounded-2xl border p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  style={{ color: 'var(--text-secondary)' }}
                  className="flex items-center gap-2 text-[12px]"
                >
                  <PlatformIcon platform={matchedReel.platform || 'Web'} />
                  <span>{matchedReel.platform}</span>
                  <span>·</span>
                  <span>{categoryLabel}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <PriorityDot priority={matchedReel.priority} />
                  <span
                    style={{ color: 'var(--text-secondary)' }}
                    className="text-[12px] tabular-nums"
                  >
                    {matchedReel.minutes}m
                  </span>
                </div>
              </div>

              <div>
                <h3
                  style={{ color: 'var(--text-primary)' }}
                  className="text-[16px] font-semibold leading-snug"
                >
                  {matchedReel.title}
                </h3>
                <p
                  style={{ color: 'var(--text-secondary)' }}
                  className="text-[13px] mt-1"
                >
                  {matchedReel.actionNote}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {matchedReel.url ? (
                  <a
                    href={matchedReel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-semibold"
                  >
                    <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
                    Open Reel
                  </a>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => onMarkDone(matchedReel.id)}
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--prio-low)',
                  }}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-semibold cursor-pointer"
                >
                  <Check className="w-4 h-4" strokeWidth={1.75} />
                  Mark Done
                </button>
              </div>
            </div>
          ) : (
            <div
              style={{
                backgroundColor: 'var(--bg-grouped)',
                borderColor: 'var(--border-hairline)',
              }}
              className="rounded-2xl border p-6 text-center space-y-1"
            >
              <Clock
                style={{ color: 'var(--text-secondary)' }}
                className="w-5 h-5 mx-auto mb-2"
                strokeWidth={1.75}
              />
              <p
                style={{ color: 'var(--text-primary)' }}
                className="text-[14px] font-medium"
              >
                No pending reels fit under {selectedMaxMinutes}m
              </p>
              <p style={{ color: 'var(--text-secondary)' }} className="text-[12px]">
                Try selecting a longer time window above.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
