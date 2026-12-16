import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Flame,
  FolderOpen,
  Inbox,
  Moon,
  Plus,
  Search,
  Share2,
  Shuffle,
  Sun,
  X,
} from 'lucide-react';
import { DEFAULT_CATEGORIES } from './data/categories';
import { parseShareParams } from './utils/shareParser';
import {
  computeCounts,
  computeStats,
  filterReels,
  loadCustomCategories,
  loadReels,
  loadTheme,
  pickOneForMe,
  saveCustomCategories,
  saveReels,
  saveTheme,
} from './utils/reelStore';
import { CategoryIcon } from './components/CategoryIcon';
import { ReelRow } from './components/ReelRow';
import { ReelDetailContent, ReelDetailSheet } from './components/ReelDetailPanel';
import { ShareSheetModal } from './components/ShareSheetModal';
import { PickOneSheet } from './components/PickOneSheet';
import { NudgeModal, NudgeQueue } from './components/NudgeView';

const BASE_URL = import.meta.env.BASE_URL || '/';
const SIMULATE_SHARE_URL =
  `${BASE_URL}share-target?text=Check%20https://www.instagram.com/reel/abc123/&title=High%20Protein%20Soya%20Bowl`;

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

  const [theme, setTheme] = useState(() => loadTheme(storage));
  const [reels, setReels] = useState(() => loadReels(storage));
  const [customCategories, setCustomCategories] = useState(() =>
    loadCustomCategories(storage)
  );

  // Smart view / filtering
  const [smartView, setSmartView] = useState('inbox'); // 'inbox' | 'high' | 'completed'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');

  // Selection & navigation
  const [selectedReelId, setSelectedReelId] = useState(null);
  const [mobileTab, setMobileTab] = useState('inbox'); // 'inbox' | 'categories' | 'nudges'
  const [isScrolled, setIsScrolled] = useState(false);

  // Sheets & modals
  const [shareSheetData, setShareSheetData] = useState(() => readShareTargetState());
  const [isShareOpen, setIsShareOpen] = useState(() => Boolean(readShareTargetState()));
  const [isPickOpen, setIsPickOpen] = useState(false);
  const [pickMaxMinutes, setPickMaxMinutes] = useState(5);
  const [isNudgeModalOpen, setIsNudgeModalOpen] = useState(false);

  // Sidebar / mobile inline New Category input
  const [showSidebarNewCat, setShowSidebarNewCat] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Notifications & toast
  const [notificationPermission, setNotificationPermission] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#000000' : '#f2f2f7');
    }
    saveTheme(theme, storage);
  }, [theme, storage]);

  useEffect(() => {
    saveReels(reels, storage);
  }, [reels, storage]);

  useEffect(() => {
    saveCustomCategories(customCategories, storage);
  }, [customCategories, storage]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 28);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const allCategories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...customCategories],
    [customCategories]
  );

  const categoriesById = useMemo(() => {
    const map = {};
    for (const cat of allCategories) map[cat.id] = cat;
    return map;
  }, [allCategories]);

  const stats = useMemo(() => computeStats(reels), [reels]);
  const counts = useMemo(() => computeCounts(reels), [reels]);

  const activePriorityFilter = smartView === 'high' ? 'High' : 'all';
  const effectiveStatusFilter =
    smartView === 'completed' ? 'done' : smartView === 'high' ? 'pending' : statusFilter;

  const filteredReels = useMemo(
    () =>
      filterReels(reels, {
        category: categoryFilter,
        priority: activePriorityFilter,
        status: effectiveStatusFilter,
        query: searchQuery,
      }),
    [reels, categoryFilter, activePriorityFilter, effectiveStatusFilter, searchQuery]
  );

  const selectedReel = useMemo(
    () => reels.find((r) => r.id === selectedReelId) || null,
    [reels, selectedReelId]
  );

  const pickedReel = useMemo(
    () => (isPickOpen ? pickOneForMe(reels, pickMaxMinutes) : null),
    [isPickOpen, reels, pickMaxMinutes]
  );

  const navigateHomeIfShareTarget = () => {
    if (window.location.pathname.endsWith('/share-target') || window.location.search) {
      window.history.replaceState({}, '', BASE_URL);
    }
  };

  const handleSelectSmartView = (view) => {
    setSmartView(view);
    setCategoryFilter('all');
    if (view === 'completed') setStatusFilter('done');
    else setStatusFilter('pending');
  };

  const handleSelectCategory = (catId) => {
    setSmartView('inbox');
    setCategoryFilter(catId);
    setStatusFilter('pending');
  };

  const handleSimulateShare = () => {
    window.history.pushState({}, '', SIMULATE_SHARE_URL);
    const parsed = parseShareParams(window.location.search);
    setShareSheetData({ ...parsed, isShareTarget: true });
    setIsShareOpen(true);
  };

  const handleOpenSaveSheet = () => {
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
    setSelectedReelId(newReel.id);
    setMobileTab('inbox');
    navigateHomeIfShareTarget();
    setToast(`Saved "${newReel.title}"`);
  };

  const handleAddCustomCategory = (label, suggestedAction = 'Review and take next step') => {
    const slug = `custom-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}-${Date.now().toString(36).slice(-3)}`;
    const newCat = { id: slug, label, icon: 'tag', suggestedAction };
    setCustomCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const handleInlineCategoryCreate = (e) => {
    e.preventDefault();
    const label = newCategoryName.trim();
    if (!label) return;
    const created = handleAddCustomCategory(label);
    setNewCategoryName('');
    setShowSidebarNewCat(false);
    handleSelectCategory(created.id);
    setToast(`Added "${created.label}"`);
  };

  const handleUpdateReel = (id, patch) => {
    setReels((prev) =>
      prev.map((reel) => (reel.id === id ? { ...reel, ...patch } : reel))
    );
  };

  const handleToggleDone = (id) => {
    setReels((prev) =>
      prev.map((reel) => {
        if (reel.id !== id) return reel;
        const nextStatus = reel.status === 'done' ? 'pending' : 'done';
        setToast(nextStatus === 'done' ? `Completed "${reel.title}"` : `Moved "${reel.title}" to Inbox`);
        return { ...reel, status: nextStatus };
      })
    );
  };

  const handleDelete = (id) => {
    const target = reels.find((r) => r.id === id);
    setReels((prev) => prev.filter((reel) => reel.id !== id));
    if (selectedReelId === id) setSelectedReelId(null);
    if (target) setToast(`Deleted "${target.title}"`);
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      new Notification('ReelRecall Nudges Enabled', {
        body: `${stats.pendingCount} pending reels (${stats.pendingMinutes}m backlog).`,
        icon: `${BASE_URL}icons/icon-192.png`,
      });
      setToast('Notifications enabled');
    }
  };

  const handleSnoozeNudge = (reel) => {
    if (notificationPermission === 'granted') {
      new Notification(`Snoozed: ${reel.title}`, {
        body: `${reel.minutes}m · ${reel.actionNote}`,
        icon: `${BASE_URL}icons/icon-192.png`,
      });
    }
    setToast(`Snoozed "${reel.title}"`);
  };

  const currentHeading =
    categoryFilter !== 'all'
      ? categoriesById[categoryFilter]?.label || 'Category'
      : smartView === 'high'
        ? 'High Priority'
        : smartView === 'completed'
          ? 'Completed'
          : 'Inbox';

  const summaryLine = `${stats.pendingCount} pending · ${stats.pendingMinutes} min backlog · ${stats.doneCount} completed`;

  const renderReelList = () => {
    if (filteredReels.length === 0) {
      return (
        <div
          style={{
            backgroundColor: 'var(--bg-grouped)',
            borderColor: 'var(--border-hairline)',
          }}
          className="rounded-xl border px-6 py-12 text-center space-y-1.5"
        >
          <p style={{ color: 'var(--text-primary)' }} className="text-[15px] font-medium">
            No reels here
          </p>
          <p style={{ color: 'var(--text-secondary)' }} className="text-[13px]">
            Save a link from your Share Sheet or tap Save Reel to add one.
          </p>
        </div>
      );
    }

    return (
      <div
        style={{
          backgroundColor: 'var(--bg-grouped)',
          borderColor: 'var(--border-hairline)',
        }}
        className="rounded-xl border overflow-hidden"
      >
        {filteredReels.map((reel, idx) => (
          <div
            key={reel.id}
            style={{
              borderTopColor: 'var(--border-hairline)',
              borderTopWidth: idx === 0 ? '0px' : '1px',
            }}
          >
            <ReelRow
              reel={reel}
              categoryLabel={categoriesById[reel.categoryId || reel.category]?.label || reel.category}
              isSelected={selectedReelId === reel.id}
              onSelect={setSelectedReelId}
              onToggleDone={handleToggleDone}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-hidden">
      {/* ==================== DESKTOP (>= 1024px) ==================== */}
      <div className="hidden lg:flex min-h-dvh w-full">
        {/* Left Sidebar (250px fixed) */}
        <aside
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            borderColor: 'var(--border-hairline)',
          }}
          className="w-[250px] shrink-0 border-r flex flex-col justify-between min-h-dvh sticky top-0 max-h-dvh"
        >
          <div className="p-4 space-y-6 overflow-y-auto">
            {/* Brand + Theme Toggle */}
            <div className="flex items-center justify-between px-2">
              <span
                style={{ color: 'var(--text-primary)' }}
                className="text-[17px] font-bold tracking-apple"
              >
                ReelRecall
              </span>
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                style={{
                  color: 'var(--text-secondary)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
                className="p-1.5 rounded-lg hover:opacity-80 transition-opacity cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <Moon className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            </div>

            {/* Smart Views */}
            <div className="space-y-0.5">
              <p
                style={{ color: 'var(--text-secondary)' }}
                className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider"
              >
                Views
              </p>
              {[
                { id: 'inbox', label: 'Inbox', icon: Inbox, count: counts.inbox },
                { id: 'high', label: 'High Priority', icon: Flame, count: counts.high },
                { id: 'completed', label: 'Completed', icon: CheckCircle2, count: counts.completed },
              ].map((item) => {
                const active = categoryFilter === 'all' && smartView === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSmartView(item.id)}
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                      color: active ? 'var(--accent)' : 'var(--text-primary)',
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer hover:bg-[var(--row-active)]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
                      className="text-[12px] tabular-nums"
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Categories */}
            <div className="space-y-0.5">
              <div className="flex items-center justify-between px-2 pb-1">
                <p
                  style={{ color: 'var(--text-secondary)' }}
                  className="text-[11px] font-semibold uppercase tracking-wider"
                >
                  Categories
                </p>
                <button
                  type="button"
                  onClick={() => setShowSidebarNewCat((v) => !v)}
                  style={{ color: 'var(--accent)' }}
                  className="text-[11px] font-medium cursor-pointer"
                >
                  {showSidebarNewCat ? 'Cancel' : '+ New'}
                </button>
              </div>

              {showSidebarNewCat && (
                <form onSubmit={handleInlineCategoryCreate} className="px-1 pb-2 flex gap-1.5">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Category name"
                    autoFocus
                    style={{
                      backgroundColor: 'var(--bg-grouped)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-[12px] rounded-lg border focus:outline-none focus:border-[var(--accent)]"
                  />
                  <button
                    type="submit"
                    style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
                    className="px-2.5 py-1.5 rounded-lg text-[12px] font-medium cursor-pointer"
                  >
                    Add
                  </button>
                </form>
              )}

              {allCategories.map((cat) => {
                const active = categoryFilter === cat.id;
                const count = counts.byCategory[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                      color: active ? 'var(--accent)' : 'var(--text-primary)',
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer hover:bg-[var(--row-active)]"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <CategoryIcon icon={cat.icon} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{cat.label}</span>
                    </span>
                    <span
                      style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
                      className="text-[12px] tabular-nums"
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sidebar Footer */}
          <div
            style={{ borderColor: 'var(--border-hairline)' }}
            className="p-4 border-t space-y-2.5"
          >
            <button
              type="button"
              onClick={handleSimulateShare}
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[12px] font-medium hover:opacity-85 transition-opacity cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              Simulate Share
            </button>
            <p
              style={{ color: 'var(--text-secondary)' }}
              className="text-[11px] text-center tabular-nums"
            >
              {stats.pendingCount} pending · {stats.pendingMinutes}m backlog
            </p>
          </div>
        </aside>

        {/* Main Center Workspace */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* Sticky Translucent Toolbar */}
          <header
            style={{
              backgroundColor: 'var(--bg-header-blur)',
              borderColor: 'var(--border-hairline)',
            }}
            className="sticky top-0 z-20 ios-blur border-b px-6 py-3 flex items-center justify-between gap-4"
          >
            <div className="relative w-64 max-w-full min-w-0">
              <Search
                style={{ color: 'var(--text-secondary)' }}
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reels..."
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
                className="w-full pl-9 pr-3 py-1.5 text-[13px] rounded-lg focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {/* iOS Segmented Control */}
              {smartView === 'inbox' && (
                <div
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                  className="grid grid-cols-3 p-0.5 rounded-lg"
                >
                  {[
                    { id: 'pending', label: 'Pending' },
                    { id: 'done', label: 'Done' },
                    { id: 'all', label: 'All' },
                  ].map((tab) => {
                    const active = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        style={{
                          backgroundColor: active ? 'var(--bg-grouped)' : 'transparent',
                          color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                        }}
                        className="px-3 py-1 rounded-[7px] text-[12px] font-medium transition-colors cursor-pointer"
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsPickOpen(true)}
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium hover:opacity-85 transition-opacity cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" strokeWidth={1.75} />
                Pick One
              </button>

              <button
                type="button"
                onClick={() => setIsNudgeModalOpen(true)}
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium hover:opacity-85 transition-opacity cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" strokeWidth={1.75} />
                Nudges
                {counts.high > 0 && (
                  <span
                    style={{ backgroundColor: 'var(--prio-high)' }}
                    className="px-1.5 rounded-full text-[11px] font-semibold text-white tabular-nums"
                  >
                    {counts.high}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenSaveSheet}
                style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
                Save Reel
              </button>
            </div>
          </header>

          {/* List Canvas */}
          <div className="p-6 w-full space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h1
                style={{ color: 'var(--text-primary)' }}
                className="text-[30px] font-bold tracking-apple leading-tight"
              >
                {currentHeading}
              </h1>
              <p
                style={{ color: 'var(--text-secondary)' }}
                className="text-[13px] tabular-nums shrink-0"
              >
                {summaryLine}
              </p>
            </div>

            {renderReelList()}
          </div>
        </main>

        {/* Right Detail Pane (340px, shown when a reel is selected) */}
        {selectedReel && (
          <aside
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderColor: 'var(--border-hairline)',
            }}
            className="w-[340px] shrink-0 border-l sticky top-0 max-h-dvh flex flex-col"
          >
            <ReelDetailContent
              reel={selectedReel}
              categories={allCategories}
              onUpdate={handleUpdateReel}
              onToggleDone={handleToggleDone}
              onDelete={handleDelete}
              onClose={() => setSelectedReelId(null)}
            />
          </aside>
        )}
      </div>

      {/* ==================== MOBILE & TABLET (< 1024px) ==================== */}
      <div className="lg:hidden min-h-dvh w-full max-w-full overflow-x-hidden pb-24 md:pb-10">
        {/* Sticky Translucent iOS Header (collapses cleanly on scroll) */}
        <header
          style={{
            backgroundColor: isScrolled ? 'var(--bg-header-blur)' : 'transparent',
            borderBottomColor: isScrolled ? 'var(--border-hairline)' : 'transparent',
          }}
          className={`sticky top-0 z-30 transition-all duration-200 border-b ${
            isScrolled ? 'ios-blur py-2.5 px-4' : 'pt-4 pb-2 px-4'
          }`}
        >
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              {isScrolled ? (
                <p
                  style={{ color: 'var(--text-primary)' }}
                  className="text-[17px] font-semibold tracking-apple text-center truncate"
                >
                  {mobileTab === 'categories'
                    ? 'Categories'
                    : mobileTab === 'nudges'
                      ? 'Nudges'
                      : currentHeading}
                </p>
              ) : (
                <h1
                  style={{ color: 'var(--text-primary)' }}
                  className="text-[28px] font-bold tracking-apple leading-tight truncate"
                >
                  {mobileTab === 'categories'
                    ? 'Categories'
                    : mobileTab === 'nudges'
                      ? 'Nudges'
                      : 'ReelRecall'}
                </h1>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsPickOpen(true)}
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-medium cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" strokeWidth={1.75} />
                Pick One
              </button>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)',
                }}
                className="p-1.5 rounded-lg cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <Moon className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>

          {/* Tablet-only top segmented nav (md..lg where bottom bar is hidden) */}
          <div className="hidden md:flex items-center justify-between gap-3 max-w-2xl mx-auto mt-3">
            <div
              style={{ backgroundColor: 'var(--bg-elevated)' }}
              className="grid grid-cols-3 p-0.5 rounded-xl w-72"
            >
              {[
                { id: 'inbox', label: 'Inbox' },
                { id: 'categories', label: 'Categories' },
                { id: 'nudges', label: 'Nudges' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMobileTab(t.id)}
                  style={{
                    backgroundColor: mobileTab === t.id ? 'var(--bg-grouped)' : 'transparent',
                    color: mobileTab === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                  className="py-1.5 rounded-[10px] text-[12px] font-medium cursor-pointer"
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleOpenSaveSheet}
              style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              Save Reel
            </button>
          </div>
        </header>

        {/* Mobile / Tablet Body */}
        <div className="max-w-2xl mx-auto px-4 pt-2 space-y-4">
          {mobileTab === 'inbox' && (
            <>
              {/* Quiet inline summary strip */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p
                  style={{ color: 'var(--text-secondary)' }}
                  className="text-[12px] tabular-nums"
                >
                  {summaryLine}
                </p>

                {(categoryFilter !== 'all' || smartView !== 'inbox') && (
                  <button
                    type="button"
                    onClick={() => handleSelectSmartView('inbox')}
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                    }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[12px] font-medium cursor-pointer"
                  >
                    <span>{currentHeading}</span>
                    <X className="w-3 h-3" strokeWidth={2} />
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="relative">
                <Search
                  style={{ color: 'var(--text-secondary)' }}
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                  strokeWidth={1.75}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reels, notes, links..."
                  style={{
                    backgroundColor: 'var(--bg-grouped)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                  className="w-full pl-9 pr-3 py-2 text-[14px] rounded-xl border focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {/* iOS Segmented Control */}
              {smartView === 'inbox' && (
                <div
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                  className="grid grid-cols-3 p-0.5 rounded-xl"
                >
                  {[
                    { id: 'pending', label: 'Pending' },
                    { id: 'done', label: 'Done' },
                    { id: 'all', label: 'All' },
                  ].map((tab) => {
                    const active = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        style={{
                          backgroundColor: active ? 'var(--bg-grouped)' : 'transparent',
                          color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                        }}
                        className="py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer"
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {renderReelList()}
            </>
          )}

          {mobileTab === 'categories' && (
            <div className="space-y-5">
              {/* Smart Views Grouped List */}
              <section className="space-y-1.5">
                <p
                  style={{ color: 'var(--text-secondary)' }}
                  className="px-1 text-[12px] font-semibold uppercase tracking-wider"
                >
                  Smart Views
                </p>
                <div
                  style={{
                    backgroundColor: 'var(--bg-grouped)',
                    borderColor: 'var(--border-hairline)',
                  }}
                  className="rounded-xl border overflow-hidden divide-y"
                >
                  {[
                    { id: 'inbox', label: 'Inbox', icon: Inbox, count: counts.inbox },
                    { id: 'high', label: 'High Priority', icon: Flame, count: counts.high },
                    { id: 'completed', label: 'Completed', icon: CheckCircle2, count: counts.completed },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          handleSelectSmartView(item.id);
                          setMobileTab('inbox');
                        }}
                        style={{ borderColor: 'var(--border-hairline)' }}
                        className="w-full flex items-center justify-between px-4 py-3 text-left cursor-pointer hover:bg-[var(--row-active)]"
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            style={{ color: 'var(--accent)' }}
                            className="w-4 h-4"
                            strokeWidth={1.75}
                          />
                          <span
                            style={{ color: 'var(--text-primary)' }}
                            className="text-[15px] font-medium"
                          >
                            {item.label}
                          </span>
                        </span>
                        <span
                          style={{ color: 'var(--text-secondary)' }}
                          className="text-[14px] tabular-nums"
                        >
                          {item.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Categories Grouped List */}
              <section className="space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <p
                    style={{ color: 'var(--text-secondary)' }}
                    className="text-[12px] font-semibold uppercase tracking-wider"
                  >
                    Categories
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowSidebarNewCat((v) => !v)}
                    style={{ color: 'var(--accent)' }}
                    className="text-[12px] font-medium cursor-pointer"
                  >
                    {showSidebarNewCat ? 'Cancel' : '+ New Category'}
                  </button>
                </div>

                {showSidebarNewCat && (
                  <form onSubmit={handleInlineCategoryCreate} className="flex gap-2 pb-1">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="New category name"
                      style={{
                        backgroundColor: 'var(--bg-grouped)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                      className="flex-1 min-w-0 px-3 py-2 text-[14px] rounded-xl border focus:outline-none focus:border-[var(--accent)]"
                    />
                    <button
                      type="submit"
                      style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
                      className="px-4 py-2 rounded-xl text-[13px] font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                )}

                <div
                  style={{
                    backgroundColor: 'var(--bg-grouped)',
                    borderColor: 'var(--border-hairline)',
                  }}
                  className="rounded-xl border overflow-hidden divide-y"
                >
                  {allCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        handleSelectCategory(cat.id);
                        setMobileTab('inbox');
                      }}
                      style={{ borderColor: 'var(--border-hairline)' }}
                      className="w-full flex items-center justify-between px-4 py-3 text-left cursor-pointer hover:bg-[var(--row-active)]"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <CategoryIcon
                          icon={cat.icon}
                          className="w-4 h-4 shrink-0 text-[var(--accent)]"
                        />
                        <span
                          style={{ color: 'var(--text-primary)' }}
                          className="text-[15px] font-medium truncate"
                        >
                          {cat.label}
                        </span>
                      </span>
                      <span
                        style={{ color: 'var(--text-secondary)' }}
                        className="text-[14px] tabular-nums"
                      >
                        {counts.byCategory[cat.id] || 0}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Settings & Share Simulator */}
              <section className="space-y-1.5">
                <p
                  style={{ color: 'var(--text-secondary)' }}
                  className="px-1 text-[12px] font-semibold uppercase tracking-wider"
                >
                  Tools
                </p>
                <div
                  style={{
                    backgroundColor: 'var(--bg-grouped)',
                    borderColor: 'var(--border-hairline)',
                  }}
                  className="rounded-xl border overflow-hidden divide-y"
                >
                  <button
                    type="button"
                    onClick={handleSimulateShare}
                    style={{ borderColor: 'var(--border-hairline)' }}
                    className="w-full flex items-center justify-between px-4 py-3 text-left cursor-pointer hover:bg-[var(--row-active)]"
                  >
                    <span className="flex items-center gap-3">
                      <Share2
                        style={{ color: 'var(--accent)' }}
                        className="w-4 h-4"
                        strokeWidth={1.75}
                      />
                      <span
                        style={{ color: 'var(--text-primary)' }}
                        className="text-[15px] font-medium"
                      >
                        Simulate Share Sheet
                      </span>
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }} className="text-[12px]">
                      Test
                    </span>
                  </button>
                </div>
              </section>
            </div>
          )}

          {mobileTab === 'nudges' && (
            <NudgeQueue
              reels={reels}
              categoriesById={categoriesById}
              notificationPermission={notificationPermission}
              onRequestNotifications={handleRequestNotifications}
              onMarkDone={handleToggleDone}
              onSnooze={handleSnoozeNudge}
              onFinish={() => setMobileTab('inbox')}
            />
          )}
        </div>

        {/* Fixed iOS Bottom Tab Bar (< 768px) */}
        <nav
          aria-label="Mobile Navigation"
          style={{
            backgroundColor: 'var(--bg-tabbar-blur)',
            borderColor: 'var(--border-hairline)',
          }}
          className="md:hidden fixed bottom-0 inset-x-0 z-40 ios-blur border-t pb-safe"
        >
          <div className="grid grid-cols-4 items-center px-2 pt-1.5">
            {[
              { id: 'inbox', label: 'Inbox', icon: Inbox },
              { id: 'categories', label: 'Categories', icon: FolderOpen },
              { id: 'nudges', label: 'Nudges', icon: Bell, badge: counts.high },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = mobileTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMobileTab(tab.id)}
                  style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
                  className="relative flex flex-col items-center justify-center py-1 gap-0.5 cursor-pointer"
                >
                  <div className="relative">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                    {tab.badge > 0 && (
                      <span
                        style={{ backgroundColor: 'var(--prio-high)' }}
                        className="absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] rounded-full text-[9px] font-bold text-white flex items-center justify-center tabular-nums"
                      >
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium">{tab.label}</span>
                </button>
              );
            })}

            <div className="flex items-center justify-center py-1">
              <button
                type="button"
                onClick={handleOpenSaveSheet}
                aria-label="Save new reel"
                style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
                className="w-11 h-9 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <Plus className="w-5 h-5" strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </nav>
      </div>

      {/* Tablet / Mobile Detail Sheet */}
      <ReelDetailSheet
        reel={selectedReel}
        categories={allCategories}
        onUpdate={handleUpdateReel}
        onToggleDone={handleToggleDone}
        onDelete={handleDelete}
        onClose={() => setSelectedReelId(null)}
      />

      {/* Instant Share-to-Save Sheet */}
      <ShareSheetModal
        isOpen={isShareOpen}
        initialData={shareSheetData}
        categories={allCategories}
        onAddCustomCategory={handleAddCustomCategory}
        onSave={handleSaveReel}
        onClose={handleCloseShareSheet}
      />

      {/* Pick One For Me Sheet */}
      <PickOneSheet
        isOpen={isPickOpen}
        selectedMaxMinutes={pickMaxMinutes}
        matchedReel={pickedReel}
        categoryLabel={
          pickedReel
            ? categoriesById[pickedReel.categoryId || pickedReel.category]?.label || pickedReel.category
            : ''
        }
        onSelectTime={setPickMaxMinutes}
        onMarkDone={handleToggleDone}
        onClose={() => setIsPickOpen(false)}
      />

      {/* Desktop/Tablet Nudges Modal */}
      <NudgeModal
        isOpen={isNudgeModalOpen}
        reels={reels}
        categoriesById={categoriesById}
        notificationPermission={notificationPermission}
        onRequestNotifications={handleRequestNotifications}
        onMarkDone={handleToggleDone}
        onSnooze={handleSnoozeNudge}
        onClose={() => setIsNudgeModalOpen(false)}
      />

      {/* iOS Pill Toast */}
      {toast && (
        <div
          style={{
            backgroundColor: 'var(--text-primary)',
            color: 'var(--bg-canvas)',
          }}
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-[13px] font-medium whitespace-nowrap max-w-[90vw] truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
