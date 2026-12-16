import { Check, ExternalLink } from 'lucide-react';
import { PriorityDot } from './CategoryIcon';

export function ReelRow({ reel, categoryLabel, isSelected, onSelect, onToggleDone }) {
  const isDone = reel.status === 'done';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(reel.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(reel.id);
        }
      }}
      style={{
        backgroundColor: isSelected ? 'var(--row-active)' : 'transparent',
      }}
      className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors cursor-pointer hover:bg-[var(--row-active)] focus:outline-none"
    >
      {/* Circular iOS completion checkbox */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleDone(reel.id);
        }}
        aria-label={isDone ? `Mark ${reel.title} pending` : `Mark ${reel.title} done`}
        style={{
          borderColor: isDone ? 'var(--prio-low)' : 'var(--text-secondary)',
          backgroundColor: isDone ? 'var(--prio-low)' : 'transparent',
        }}
        className="w-[22px] h-[22px] rounded-full border-[1.5px] shrink-0 flex items-center justify-center transition-colors cursor-pointer"
      >
        {isDone && <Check className="w-3.5 h-3.5 text-white" strokeWidth={2.4} />}
      </button>

      {/* Title & muted one-line action note */}
      <div className="flex-1 min-w-0">
        <p
          style={{ color: isDone ? 'var(--text-secondary)' : 'var(--text-primary)' }}
          className={`text-[15px] font-medium leading-snug truncate ${
            isDone ? 'line-through' : ''
          }`}
        >
          {reel.title}
        </p>
        <p
          style={{ color: 'var(--text-secondary)' }}
          className="text-[13px] leading-snug truncate mt-0.5"
        >
          {reel.actionNote || reel.platform || 'Saved reel'}
        </p>
      </div>

      {/* Compact inline metadata */}
      <div className="shrink-0 flex items-center gap-2.5">
        <span
          style={{ color: 'var(--text-secondary)' }}
          className="hidden sm:inline text-[12px] max-w-[96px] truncate"
        >
          {categoryLabel}
        </span>

        <PriorityDot priority={reel.priority} />

        <span
          style={{ color: 'var(--text-secondary)' }}
          className="text-[12px] tabular-nums w-8 text-right"
        >
          {reel.minutes}m
        </span>

        {reel.url ? (
          <a
            href={reel.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label={`Open ${reel.title}`}
            style={{ color: 'var(--text-secondary)' }}
            className="p-1 rounded-md hover:text-[var(--accent)] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
          </a>
        ) : (
          <span className="w-[22px]" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
