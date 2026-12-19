export const CATEGORY_VISUALS = {
  'Fruits & Vegetables': {
    image: '/images/produce-3d.jpg',
    badge: 'bg-lime-50 text-lime-700 border-lime-200',
    tint: 'from-lime-50 to-emerald-50',
    description: 'Farm-fresh greens, citrus, tomatoes & bananas',
  },
  'Dairy & Bakery': {
    image: '/images/dairy-bakery-3d.jpg',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    tint: 'from-amber-50 to-orange-50',
    description: 'Daily milk, curd, farm eggs & fresh-baked loaves',
  },
  'Grains & Staples': {
    image: '/images/pantry-staples-3d.jpg',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    tint: 'from-sky-50 to-emerald-50',
    description: 'Basmati rice, Matta rice, oils, tea & coffee',
  },
  Beverages: {
    image: '/images/pantry-staples-3d.jpg',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    tint: 'from-sky-50 to-cyan-50',
    description: 'Filter coffee, green tea & everyday refreshments',
  },
  Snacks: {
    image: '/images/dairy-bakery-3d.jpg',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    tint: 'from-purple-50 to-pink-50',
    description: 'Crisps, roasted cashews & banana chips',
  },
  Household: {
    image: '/images/storefront-3d.jpg',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    tint: 'from-emerald-50 to-teal-50',
    description: 'Home care, dishwash & cleaning essentials',
  },
};

export function getCategoryVisual(category) {
  return CATEGORY_VISUALS[category] || {
    image: '/images/storefront-3d.jpg',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    tint: 'from-emerald-50 to-teal-50',
    description: 'Daily grocery essentials near you',
  };
}
