import {
  BookOpen,
  Dumbbell,
  Globe,
  Instagram,
  Lightbulb,
  MapPin,
  ShoppingBag,
  Tag,
  Utensils,
  Youtube,
} from 'lucide-react';

const ICON_MAP = {
  utensils: Utensils,
  'book-open': BookOpen,
  'map-pin': MapPin,
  dumbbell: Dumbbell,
  'shopping-bag': ShoppingBag,
  lightbulb: Lightbulb,
  tag: Tag,
};

export function CategoryIcon({ icon, className = 'w-4 h-4' }) {
  const Icon = ICON_MAP[icon] || Tag;
  return <Icon className={className} strokeWidth={1.75} />;
}

export function PlatformIcon({ platform, className = 'w-3.5 h-3.5' }) {
  if (platform === 'Instagram') return <Instagram className={className} strokeWidth={1.75} />;
  if (platform === 'YouTube') return <Youtube className={className} strokeWidth={1.75} />;
  if (platform === 'X') {
    return (
      <span className="text-[11px] font-semibold leading-none inline-flex items-center justify-center w-3.5 h-3.5">
        𝕏
      </span>
    );
  }
  return <Globe className={className} strokeWidth={1.75} />;
}

export function PriorityDot({ priority }) {
  const color =
    priority === 'High'
      ? 'var(--prio-high)'
      : priority === 'Medium'
        ? 'var(--prio-medium)'
        : 'var(--prio-low)';

  return (
    <span
      className="inline-block w-2 h-2 rounded-full shrink-0"
      style={{ backgroundColor: color }}
      title={`${priority} priority`}
      aria-label={`${priority} priority`}
    />
  );
}
