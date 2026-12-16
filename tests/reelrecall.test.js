import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPlatform, extractFirstUrl, parseShareParams } from '../src/utils/shareParser.js';
import { computeCounts, computeStats, filterReels, loadReels, loadTheme, pickOneForMe, saveReels, saveTheme, THEME_STORAGE_KEY } from '../src/utils/reelStore.js';
import { PICK_TIME_OPTIONS } from '../src/data/categories.js';

test('parseShareParams extracts a URL from text and cleans the title', () => {
  const parsed = parseShareParams({ title: '  Crispy chili paneer  ', text: 'Try this recipe https://www.instagram.com/reel/abc/?x=1).', url: '' });
  assert.deepEqual(parsed, {
    url: 'https://www.instagram.com/reel/abc/?x=1', platform: 'Instagram',
    title: 'Crispy chili paneer', rawText: 'Try this recipe https://www.instagram.com/reel/abc/?x=1).',
  });
});

test('parseShareParams supports URLSearchParams and query strings', () => {
  assert.equal(parseShareParams(new URLSearchParams('text=Shorts&url=https%3A%2F%2Fyoutube.com%2Fshorts%2Fabc')).platform, 'YouTube');
  assert.equal(parseShareParams('title=Tweet&text=https%3A%2F%2Fx.com%2Fuser%2Fstatus%2F1').platform, 'X');
});

test('share URL helpers identify platforms, web links, and trailing punctuation', () => {
  assert.equal(extractFirstUrl('See https://youtu.be/abc).,;!'), 'https://youtu.be/abc');
  assert.equal(detectPlatform('https://instagr.am/p/abc'), 'Instagram');
  assert.equal(detectPlatform('https://youtu.be/abc'), 'YouTube');
  assert.equal(detectPlatform('https://twitter.com/user/status/1'), 'X');
  assert.equal(detectPlatform('https://example.com/path'), 'Web');
  assert.equal(parseShareParams({ title: 'A useful link', url: 'https://example.com' }).platform, 'Web');
});

const reels = [
  { id: 'a', title: 'Paneer recipe', category: 'food', categoryId: 'food', priority: 'High', minutes: 15, status: 'pending', platform: 'Instagram', url: 'https://instagram.com/a', actionNote: 'Cook this' },
  { id: 'b', title: 'Design systems', category: 'learning', categoryId: 'learning', priority: 'Medium', minutes: 5, status: 'done', platform: 'YouTube', url: 'https://youtube.com/b', actionNote: 'Take notes' },
  { id: 'c', title: 'Cafe review', category: 'places', categoryId: 'places', priority: 'Low', minutes: 2, status: 'pending', platform: 'Instagram', url: 'https://instagram.com/c', actionNote: 'Save location' },
];

test('computeStats counts pending, done, and pending minutes', () => {
  assert.deepEqual(computeStats(reels), { pendingCount: 2, doneCount: 1, pendingMinutes: 17 });
});

test('computeCounts returns inbox, high priority, completed, and pending category counts', () => {
  assert.deepEqual(computeCounts(reels), {
    inbox: 2, high: 1, completed: 1, byCategory: { food: 1, places: 1 },
  });
});

test('pick time options include an unrestricted 30m+ option', () => {
  assert.deepEqual(PICK_TIME_OPTIONS, [
    { label: '5m', maxMinutes: 5 }, { label: '15m', maxMinutes: 15 }, { label: '30m+', maxMinutes: 999 },
  ]);
  assert.equal(pickOneForMe(reels, 999).id, 'a');
  assert.equal(pickOneForMe(reels, null).id, 'a');
  assert.equal(pickOneForMe(reels, undefined).id, 'a');
});

test('filterReels combines category, priority, status, and case-insensitive search', () => {
  assert.deepEqual(filterReels(reels, { category: 'food' }).map((reel) => reel.id), ['a']);
  assert.deepEqual(filterReels(reels, { priority: 'Low', status: 'pending' }).map((reel) => reel.id), ['c']);
  assert.deepEqual(filterReels(reels, { query: 'YOUTUBE' }).map((reel) => reel.id), ['b']);
  assert.deepEqual(filterReels(reels, { query: 'notes', status: 'done' }).map((reel) => reel.id), ['b']);
});

test('pickOneForMe prefers priority, then shortest time, among eligible pending reels', () => {
  assert.equal(pickOneForMe(reels, 15).id, 'a');
  assert.equal(pickOneForMe(reels, 2).id, 'c');
  assert.equal(pickOneForMe(reels, 1), null);
  assert.equal(pickOneForMe([
    { id: 'long', priority: 'High', minutes: 5 },
    { id: 'short', priority: 'High', minutes: 2 },
  ], 5).id, 'short');
});

test('loadReels seeds only missing storage and preserves an intentionally empty list', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.has(key) ? values.get(key) : null, setItem: (key, value) => values.set(key, value) };
  assert.equal(loadReels(storage).length, 4);
  saveReels([], storage);
  assert.deepEqual(loadReels(storage), []);
  assert.equal(loadReels(undefined).length, 4);
});

test('theme storage defaults to dark and saves under the versioned key', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.has(key) ? values.get(key) : null, setItem: (key, value) => values.set(key, value) };
  assert.equal(loadTheme(storage), 'dark');
  saveTheme('light', storage);
  assert.equal(values.get(THEME_STORAGE_KEY), '"light"');
  assert.equal(loadTheme(storage), 'light');
});
