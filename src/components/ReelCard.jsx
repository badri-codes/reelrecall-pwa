import { Check, Clock, ExternalLink, RotateCcw, Trash2 } from 'lucide-react';
import { CategoryIcon, PlatformBadge, PriorityBadge } from './CategoryIcon';

export function ReelCard({ reel, categoryObj, onToggleDone, onDelete }) {
  const isDone = reel.status === 'done';

  return (
    <article
      className={`group rounded-2xl border p-4 transition-all duration-200 ${
        isDone
          ? 'bg-zinc-900/40 border-zinc-800/70 opacity-65'
          : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <PlatformBadge platform={reel.platform || 'Web'} />
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-800/90 text-zinc-300 border border-zinc-700/70">
            <CategoryIcon icon={categoryObj?.icon} className="w-3 h-3 text-indigo-400" />
            {categoryObj?.label || reel.category}
          </span>
        </div>

        <PriorityBadge priority={reel.priority} />
      </div>

      <div className="mt-3">
        <h3
          className={`text-[15px] font-semibold leading-snug ${
            isDone ? 'line-through text-zinc-400' : 'text-zinc-100'
          }`}
        >
          {reel.title}
        </h3>

        {reel.actionNote && (
          <p className="mt-1.5 text-xs text-zinc-400 flex items-center gap-1.5">
            <span className="text-indigo-400 font-medium">Next:</span>
            <span>{reel.actionNote}</span>
          </p>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Clock className="w-3.5 h-3.5 text-zinc-500" />
          <span>{reel.minutes} min</span>
        </div>

        <div className="flex items-center gap-1.5">
          {reel.url && (
            <a
              href={reel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/80 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Reel
            </a>
          )}

          <button
            type="button"
            onClick={() => onToggleDone(reel.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              isDone
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'
                : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
            }`}
          >
            {isDone ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                Undo
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                Mark Done
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onDelete(reel.id)}
            aria-label={`Delete ${reel.title}`}
            className="p-1.5 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
