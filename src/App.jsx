import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookmarkCheck,
  Check,
  Clock,
  Download,
  ExternalLink,
  Plus,
  Search,
  Share2,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { DEFAULT_CATEGORIES, PRIORITY_OPTIONS, TIME_CHIPS } from './data/categories';
import { parseShareParams } from './utils/shareParser';
import {
  computeStats,
  filterReels,
  loadCustomCategories,
  loadReels,
  pickOneForMe,
  saveCustomCategories,
  saveReels,
} from './utils/reelStore';
import { CategoryIcon, PlatformBadge, PriorityBadge } from './components/CategoryIcon';
import { ReelCard } from './components/ReelCard';
import { ShareSheetModal } from './components/ShareSheetModal';
import { NudgeModal } from './components/NudgeModal';

const BASE_URL = import.meta.env.BASE_URL || '/';
const SIMULATE_SHARE_URL =
  `${BASE_URL}share-target?text=Check%20this%20out%20https://www.instagram.com/reel/demo123/&title=Crispy%20Paneer%20Recipe`;

function readShareTargetState() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const isSharePath = window.location.pathname.endsWith('/share-target');
  const hasShareParams = params.has('text') || params.has('url') || params.has('title');
  if (!isSharePath && !hasShareParams) return null;
  const parsed = parseShareParams(window.location.search);
  return { ...parsed, isShareTarget: true };
}

export default function App() {
  const storage = typeof window !== 'undefined' ? window.localStorage : undefined;

  const [reels, setReels] = useState(() => loadReels(storage));
  const [customCategories, setCustomCategories] = useState(() =>
    loadCustomCategories(storage)
  );

  // Filters
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');

  // Sheets & modals
  const [shareSheetData, setShareSheetData] = useState(() => readShareTargetState());
  const [isShareOpen, setIsShareOpen] = useState(() => Boolean(readShareTargetState()));
  const [isNudgeOpen, setIsNudgeOpen] = useState(false);

  // Pick One For Me
  const [isPickOpen, setIsPickOpen] = useState(false);
  const [pickMinutes, setPickMinutes] = useState(5);
  const [pickedReelId, setPickedReelId] = useState(null);

  // Notifications & PWA install
  const [notificationPermission, setNotificationPermission] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });
  const [installPrompt, setInstallPrompt] = useState(null);
  const [toast, setToast] = useState('');

  const allCategories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...customCategories],
    [customCategories]
  );

  const categoriesById = useMemo(() => {
    const map = {};
    for (const cat of allCategories) {
      map[cat.id] = cat;
    }
    return map;
  }, [allCategories]);

  useEffect(() => {
    saveReels(reels, storage);
  }, [reels, storage]);

  useEffect(() => {
    saveCustomCategories(customCategories, storage);
  }, [customCategories, storage]);

  useEffect(() => {
    const handlePopState = () => {
      const next = readShareTargetState();
      if (next) {
        setShareSheetData(next);
        setIsShareOpen(true);
      } else {
        setIsShareOpen(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const showToast = (message) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const stats = useMemo(() => computeStats(reels), [reels]);

  const filteredReels = useMemo(
    () =>
      filterReels(reels, {
        category: categoryFilter,
        priority: priorityFilter,
        status: statusFilter,
        query: searchQuery,
      }),
    [reels, categoryFilter, priorityFilter, statusFilter, searchQuery]
  );

  const highPendingCount = useMemo(
    () => reels.filter((r) => r.status !== 'done' && r.priority === 'High').length,
    [reels]
  );

  const pickedReel = useMemo(() => {
    if (!isPickOpen) return null;
    if (pickedReelId) {
      const existing = reels.find((r) => r.id === pickedReelId && r.status !== 'done');
      if (existing) return existing;
    }
    return pickOneForMe(reels, pickMinutes);
  }, [isPickOpen, pickedReelId, reels, pickMinutes]);

  const navigateHomeIfShareTarget = () => {
    if (window.location.pathname.endsWith('/share-target') || window.location.search) {
      window.history.replaceState({}, '', BASE_URL);
    }
  };

  const handleSimulateShare = () => {
    window.history.pushState({}, '', SIMULATE_SHARE_URL);
    const parsed = parseShareParams(window.location.search);
    setShareSheetData({ ...parsed, isShareTarget: true });
    setIsShareOpen(true);
  };

  const handleOpenManualAdd = () => {
    setShareSheetData({ url: '', platform: 'Web', title: '', isShareTarget: false });
    setIsShareOpen(true);
  };

  const handleCloseShareSheet = () => {
    setIsShareOpen(false);
    navigateHomeIfShareTarget();
  };

  const handleSaveReel = (newReel) => {
    setReels((prev) => [newReel, ...prev]);
    setIsShareOpen(false);
    navigateHomeIfShareTarget();
    showToast(`Saved "${newReel.title}" to ${categoriesById[newReel.categoryId]?.label || 'Vault'}`);
  };

  const handleAddCustomCategory = (label, suggestedAction) => {
    const slug = `custom-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}-${Date.now().toString(36).slice(-3)}`;
    const newCat = { id: slug, label, icon: 'tag', suggestedAction };
    setCustomCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const handleToggleDone = (id) => {
    setReels((prev) =>
      prev.map((reel) => {
        if (reel.id !== id) return reel;
        const nextStatus = reel.status === 'done' ? 'pending' : 'done';
        showToast(nextStatus === 'done' ? `Completed "${reel.title}"` : `Moved "${reel.title}" back to pending`);
        return { ...reel, status: nextStatus };
      })
    );
  };

  const handleDelete = (id) => {
    const target = reels.find((r) => r.id === id);
    setReels((prev) => prev.filter((reel) => reel.id !== id));
    if (target) showToast(`Removed "${target.title}"`);
  };

  const handlePickTime = (mins) => {
    setPickMinutes(mins);
    const match = pickOneForMe(reels, mins);
    setPickedReelId(match?.id || null);
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      new Notification('ReelRecall Nudges Enabled', {
        body: `You have ${stats.pendingCount} pending reel(s) totaling ${stats.pendingMinutes} min.`,
        icon: `${BASE_URL}icons/icon-192.png`,
      });
      showToast('Browser notifications enabled');
    }
  };

  const handleSnoozeNudge = (reel) => {
    if (notificationPermission === 'granted') {
      new Notification(`Snoozed: ${reel.title}`, {
        body: `Next step (${reel.minutes}m): ${reel.actionNote}`,
        icon: `${BASE_URL}icons/icon-192.png`,
      });
    }
    showToast(`Snoozed "${reel.title}"`);
  };

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-md min-h-dvh px-4 pt-4 pb-28 relative">
        {/* Header */}
        <header className="flex items-center justify-between gap-2 pb-4 border-b border-zinc-800/80">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-950/60 shrink-0">
              <BookmarkCheck className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight text-zinc-50 leading-none">
                ReelRecall
              </h1>
              <p className="text-[10px] text-zinc-400 mt-0.5 whitespace-nowrap">
                Save &amp; act
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallClick}
                title="Install PWA"
                className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleSimulateShare}
              title="Simulate Android/iOS Share Sheet"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              Simulate Share
            </button>

            <button
              type="button"
              onClick={() => setIsNudgeOpen(true)}
              aria-label="Open Nudge Me modal"
              className="relative inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-200 transition-colors cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 shrink-0" />
              Nudge Me
              {highPendingCount > 0 && (
                <span className="ml-0.5 px-1.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                  {highPendingCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Stats Strip */}
        <section className="grid grid-cols-3 gap-2.5 mt-4" aria-label="Backlog Stats">
          <div className="rounded-2xl bg-zinc-900/90 border border-zinc-800 p-3">
            <p className="text-[11px] text-zinc-400">Pending</p>
            <p className="text-xl font-bold text-zinc-50 mt-0.5">{stats.pendingCount}</p>
          </div>
          <div className="rounded-2xl bg-zinc-900/90 border border-zinc-800 p-3">
            <p className="text-[11px] text-zinc-400">Done</p>
            <p className="text-xl font-bold text-emerald-400 mt-0.5">{stats.doneCount}</p>
          </div>
          <div className="rounded-2xl bg-zinc-900/90 border border-zinc-800 p-3">
            <p className="text-[11px] text-zinc-400">Backlog</p>
            <p className="text-xl font-bold text-indigo-300 mt-0.5">
              {stats.pendingMinutes}
              <span className="text-xs font-normal text-zinc-400 ml-0.5">m</span>
            </p>
          </div>
        </section>

        {/* Pick One For Me + Quick Nudge Trigger */}
        <section className="mt-3">
          <button
            type="button"
            onClick={() => {
              setIsPickOpen((prev) => !prev);
              if (!isPickOpen) {
                const match = pickOneForMe(reels, pickMinutes);
                setPickedReelId(match?.id || null);
              }
            }}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-900/80 border border-zinc-800 hover:border-indigo-500/50 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
                <Shuffle className="w-4 h-4 text-indigo-300" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-zinc-100">Pick One For Me</p>
                <p className="text-[11px] text-zinc-400">
                  Got a few free minutes? Knock out one reel right now.
                </p>
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          </button>

          {isPickOpen && (
            <div className="mt-2 p-4 rounded-2xl bg-zinc-900 border border-indigo-500/40 space-y-3 animate-fade-in">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-300">
                  How much time do you have?
                </span>
                <button
                  type="button"
                  onClick={() => setIsPickOpen(false)}
                  aria-label="Close Pick One For Me"
                  className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {TIME_CHIPS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => handlePickTime(mins)}
                    className={`py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      pickMinutes === mins
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    ≤ {mins}m
                  </button>
                ))}
              </div>

              {pickedReel ? (
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <PlatformBadge platform={pickedReel.platform || 'Web'} />
                    <PriorityBadge priority={pickedReel.priority} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">
                      {pickedReel.title}
                    </p>
                    <p className="text-xs text-indigo-300 mt-0.5">
                      Next: {pickedReel.actionNote}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                      <Clock className="w-3.5 h-3.5" />
                      {pickedReel.minutes} min
                    </span>
                    <div className="flex items-center gap-1.5">
                      {pickedReel.url && (
                        <a
                          href={pickedReel.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleDone(pickedReel.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Done
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-400 py-2 text-center">
                  No pending reels fit under {pickMinutes} min. Try a longer window!
                </p>
              )}
            </div>
          )}
        </section>

        {/* Search & Filters */}
        <section className="mt-4 space-y-2.5" aria-label="Filters">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reels, notes, platforms..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Category chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
              }`}
            >
              All
            </button>
            {allCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                }`}
              >
                <CategoryIcon icon={cat.icon} className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            ))}
          </div>

          {/* Priority + Status pills */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              {['all', ...PRIORITY_OPTIONS].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriorityFilter(p)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    priorityFilter === p
                      ? 'bg-zinc-800 text-zinc-100 border-zinc-600'
                      : 'bg-zinc-950 text-zinc-500 border-zinc-800/80 hover:text-zinc-300'
                  }`}
                >
                  {p === 'all' ? 'Any Priority' : p}
                </button>
              ))}
            </div>

            <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-0.5">
              {[
                { id: 'pending', label: 'Pending' },
                { id: 'done', label: 'Done' },
                { id: 'all', label: 'All' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Reel List */}
        <main className="mt-4 space-y-3">
          {filteredReels.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center space-y-2">
              <p className="text-sm font-medium text-zinc-300">No matching reels</p>
              <p className="text-xs text-zinc-500">
                Tap + to save a reel, try &ldquo;Simulate Share&rdquo;, or adjust your filters.
              </p>
            </div>
          ) : (
            filteredReels.map((reel) => (
              <ReelCard
                key={reel.id}
                reel={reel}
                categoryObj={categoriesById[reel.categoryId || reel.category]}
                onToggleDone={handleToggleDone}
                onDelete={handleDelete}
              />
            ))
          )}
        </main>

        {/* Floating + Button */}
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-full max-w-md px-4 pointer-events-none flex justify-end z-40">
          <button
            type="button"
            onClick={handleOpenManualAdd}
            aria-label="Add reel manually"
            className="pointer-events-auto w-14 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white shadow-xl shadow-indigo-950/70 border border-indigo-400/30 flex items-center justify-center transition-all cursor-pointer"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-22 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-zinc-100 text-zinc-950 text-xs font-semibold shadow-xl animate-fade-in whitespace-nowrap">
            {toast}
          </div>
        )}
      </div>

      {/* Instant Share-to-Save Sheet */}
      <ShareSheetModal
        isOpen={isShareOpen}
        initialData={shareSheetData}
        categories={allCategories}
        onAddCustomCategory={handleAddCustomCategory}
        onSave={handleSaveReel}
        onClose={handleCloseShareSheet}
      />

      {/* Interactive Nudge Modal */}
      <NudgeModal
        isOpen={isNudgeOpen}
        reels={reels}
        categoriesById={categoriesById}
        notificationPermission={notificationPermission}
        onRequestNotifications={handleRequestNotifications}
        onMarkDone={handleToggleDone}
        onSnooze={handleSnoozeNudge}
        onClose={() => setIsNudgeOpen(false)}
      />
    </div>
  );
}
