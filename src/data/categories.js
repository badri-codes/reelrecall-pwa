export const DEFAULT_CATEGORIES = [
  { id: 'food', label: 'Food & Recipes', icon: 'utensils', suggestedAction: 'Try recipe' },
  { id: 'learning', label: 'Learning & Tech', icon: 'cpu', suggestedAction: 'Write 3 key notes' },
  { id: 'places', label: 'Places & Cafes', icon: 'map-pin', suggestedAction: 'Pin on Google Maps' },
  { id: 'fitness', label: 'Fitness', icon: 'dumbbell', suggestedAction: 'Add to workout routine' },
  { id: 'shopping', label: 'Shopping / Wishlist', icon: 'shopping-bag', suggestedAction: 'Check price & reviews' },
  { id: 'ideas', label: 'Ideas & Other', icon: 'sparkles', suggestedAction: 'Review & take next step' },
];

export const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];
export const TIME_CHIPS = [2, 5, 15, 30];

export function getSuggestedAction(categoryId, categories = DEFAULT_CATEGORIES) {
  return categories.find((category) => category.id === categoryId)?.suggestedAction || 'Take the first 2-minute step';
}
