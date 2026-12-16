export const DEFAULT_CATEGORIES = [
  { id: 'food', label: 'Food', icon: 'utensils', suggestedAction: 'Try this recipe' },
  { id: 'learning', label: 'Learning', icon: 'book-open', suggestedAction: 'Write 3 key notes' },
  { id: 'places', label: 'Places', icon: 'map-pin', suggestedAction: 'Pin on Maps' },
  { id: 'fitness', label: 'Fitness', icon: 'dumbbell', suggestedAction: 'Add to workout routine' },
  { id: 'wishlist', label: 'Wishlist', icon: 'shopping-bag', suggestedAction: 'Check price and reviews' },
  { id: 'ideas', label: 'Ideas', icon: 'lightbulb', suggestedAction: 'Review and take first step' },
];

export const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];
export const TIME_CHIPS = [2, 5, 15, 30];
export const PICK_TIME_OPTIONS = [
  { label: '5m', maxMinutes: 5 },
  { label: '15m', maxMinutes: 15 },
  { label: '30m+', maxMinutes: 999 },
];

export function getSuggestedAction(categoryId, categories = DEFAULT_CATEGORIES) {
  return categories.find((category) => category.id === categoryId)?.suggestedAction || 'Take the first 2-minute step';
}
