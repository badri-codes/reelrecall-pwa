export const REELS_STORAGE_KEY = 'reelrecall_reels_v1';
export const CUSTOM_CATEGORIES_STORAGE_KEY = 'reelrecall_custom_categories_v1';
export const THEME_STORAGE_KEY = 'reelrecall_theme_v1';

export const INITIAL_SAMPLE_REELS = [
  {
    id: 'sample-soya-bowl', title: 'High Protein Soya Bowl', platform: 'Instagram',
    url: 'https://www.instagram.com/reel/soya-bowl-demo/', category: 'food', categoryId: 'food',
    minutes: 15, priority: 'High', status: 'pending', actionNote: 'Try this recipe',
  },
  {
    id: 'sample-postgres-indexing', title: 'PostgreSQL Indexing Explained', platform: 'YouTube',
    url: 'https://www.youtube.com/shorts/pg-index-demo', category: 'learning', categoryId: 'learning',
    minutes: 5, priority: 'High', status: 'pending', actionNote: 'Write 3 key notes',
  },
  {
    id: 'sample-courtyard-cafe', title: 'Hidden Courtyard Cafe', platform: 'Instagram',
    url: 'https://www.instagram.com/reel/courtyard-cafe/', category: 'places', categoryId: 'places',
    minutes: 30, priority: 'Medium', status: 'pending', actionNote: 'Pin on Maps',
  },
  {
    id: 'sample-mobility-flow', title: '10-Min Morning Mobility', platform: 'YouTube',
    url: 'https://www.youtube.com/shorts/mobility-flow', category: 'fitness', categoryId: 'fitness',
    minutes: 10, priority: 'Low', status: 'pending', actionNote: 'Add to workout routine',
  },
];

function loadArray(storage, key, fallback) {
  if (!storage || typeof storage.getItem !== 'function') return fallback;
  try {
    const saved = storage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch {
    return fallback;
  }
}

function saveArray(value, storage, key) {
  if (!storage || typeof storage.setItem !== 'function') return;
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable or full. */ }
}

export function loadReels(storage) {
  return loadArray(storage, REELS_STORAGE_KEY, INITIAL_SAMPLE_REELS);
}

export function saveReels(reels, storage) {
  saveArray(reels, storage, REELS_STORAGE_KEY);
}

export function loadCustomCategories(storage) {
  return loadArray(storage, CUSTOM_CATEGORIES_STORAGE_KEY, []);
}

export function saveCustomCategories(cats, storage) {
  saveArray(cats, storage, CUSTOM_CATEGORIES_STORAGE_KEY);
}

export function computeStats(reels) {
  const pending = reels.filter((reel) => reel.status !== 'done' && !reel.done);
  const doneCount = reels.length - pending.length;
  return { pendingCount: pending.length, doneCount, pendingMinutes: pending.reduce((total, reel) => total + (Number(reel.minutes) || 0), 0) };
}

export function computeCounts(reels) {
  const pending = reels.filter((reel) => reel.status !== 'done' && !reel.done);
  const byCategory = {};
  for (const reel of pending) {
    const categoryId = reel.categoryId || reel.category;
    if (categoryId) byCategory[categoryId] = (byCategory[categoryId] || 0) + 1;
  }
  return {
    inbox: pending.length,
    high: pending.filter((reel) => reel.priority === 'High').length,
    completed: reels.length - pending.length,
    byCategory,
  };
}

export function loadTheme(storage) {
  const theme = loadArray(storage, THEME_STORAGE_KEY, 'dark');
  return typeof theme === 'string' ? theme : 'dark';
}

export function saveTheme(theme, storage) {
  saveArray(theme, storage, THEME_STORAGE_KEY);
}

export function filterReels(reels, { category = 'all', priority = 'all', status = 'all', query = '' } = {}) {
  const needle = String(query).trim().toLowerCase();
  return reels.filter((reel) => {
    const reelCategory = reel.categoryId || reel.category;
    const categoryText = typeof reel.category === 'string' ? reel.category : reel.category?.label;
    const done = reel.status === 'done' || reel.done === true;
    return (category === 'all' || reelCategory === category || categoryText === category)
      && (priority === 'all' || reel.priority === priority)
      && (status === 'all' || (status === 'done' ? done : !done))
      && (!needle || [reel.title, reel.actionNote, reel.url, reel.platform, categoryText, reelCategory]
        .some((value) => String(value || '').toLowerCase().includes(needle)));
  });
}

export function pickOneForMe(reels, maxMinutes) {
  const rank = { High: 0, Medium: 1, Low: 2 };
  const hasLimit = maxMinutes !== null && maxMinutes !== undefined && maxMinutes !== 999;
  return reels
    .filter((reel) => reel.status !== 'done' && !reel.done && (!hasLimit || Number(reel.minutes) <= maxMinutes))
    .sort((a, b) => (rank[a.priority] ?? 3) - (rank[b.priority] ?? 3) || Number(a.minutes) - Number(b.minutes))[0] || null;
}
