import {
  Cpu,
  Dumbbell,
  Globe,
  Instagram,
  MapPin,
  ShoppingBag,
  Sparkles,
  Tag,
  Utensils,
  Youtube,
} from 'lucide-react';

const ICON_MAP = {
  utensils: Utensils,
  cpu: Cpu,
  'map-pin': MapPin,
  dumbbell: Dumbbell,
  'shopping-bag': ShoppingBag,
  sparkles: Sparkles,
  tag: Tag,
};

export function CategoryIcon({ icon, className = 'w-4 h-4' }) {
  const Icon = ICON_MAP[icon] || Tag;
  return <Icon className={className} />;
}

export function PlatformBadge({ platform }) {
  const styles = {
    Instagram: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
    YouTube: 'bg-red-500/15 text-red-300 border-red-500/30',
    X: 'bg-zinc-100/10 text-zinc-200 border-zinc-600/50',
    Web: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
        styles[platform] || styles.Web
      }`}
    >
      {platform === 'Instagram' && <Instagram className="w-3 h-3" />}
      {platform === 'YouTube' && <Youtube className="w-3 h-3" />}
      {platform === 'X' && <span className="text-[10px] font-bold leading-none">𝕏</span>}
      {platform === 'Web' && <Globe className="w-3 h-3" />}
      {platform}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const styles = {
    High: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
    Medium: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
    Low: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  };
  const dot = {
    High: 'bg-rose-400',
    Medium: 'bg-amber-400',
    Low: 'bg-emerald-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
        styles[priority] || styles.Medium
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot[priority] || dot.Medium}`} />
      {priority}
    </span>
  );
}
