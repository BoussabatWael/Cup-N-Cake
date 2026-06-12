/** Menu category order + the matching emoji from the printed menu. */
export const CATEGORIES = [
  { key: 'chaud', icon: '☕' },
  { key: 'the', icon: '🍵' },
  { key: 'froid', icon: '❄️' },
  { key: 'viennoiserie', icon: '🥐' },
  { key: 'offre', icon: '🌅' },
]

/** Pick the item's name in the active language. */
export function itemName(item, lang) {
  return lang === 'ar' ? item.name_ar : item.name_fr
}
