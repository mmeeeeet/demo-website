/**
 * Content model for Maison Riviera.
 *
 * Everything the interactive modules render — the house levels and the
 * menus — lives here as typed data, so copy changes never touch logic.
 */

export interface Level {
  name: string;
  caption: string;
  image: string;
  alt: string;
  floorSpace: string;
  sleeps: string;
  /** Nightly rate in dollars; also drives the booking estimate. */
  pricePerNight: number;
}

export const LEVELS: Level[] = [
  {
    name: 'Le Lac',
    caption: 'Le Lac — the salon & the fire',
    image: 'assets/room-salon.jpg',
    alt: 'The grand salon on the lake level — sofas, fireplace and lamplight',
    floorSpace: '210 m²',
    sleeps: 'Sleeps 4',
    pricePerNight: 640,
  },
  {
    name: 'La Forêt',
    caption: 'La Forêt — the suite among the trees',
    image: 'assets/room-suite.jpg',
    alt: 'The forest-level suite — king bed, armchair, warm lamplight among the trees',
    floorSpace: '160 m²',
    sleeps: 'Sleeps 4',
    pricePerNight: 520,
  },
  {
    name: 'Le Ciel',
    caption: 'Le Ciel — the dock at last light',
    image: 'assets/dock-sunset.jpg',
    alt: "The top level's private dock at sunset, two chairs facing the water",
    floorSpace: '120 m²',
    sleeps: 'Sleeps 2',
    pricePerNight: 780,
  },
];

export interface MenuItem {
  name: string;
  price: string;
}

export type MenuKey = 'diner' | 'bar';

export const MENUS: Record<MenuKey, MenuItem[]> = {
  diner: [
    { name: 'Lac & Jardin', price: '$38' },
    { name: 'Le Canard', price: '$46' },
    { name: 'La Forêt', price: '$34' },
    { name: 'Le Dernier Mot', price: '$19' },
  ],
  bar: [
    { name: 'Riviera 75', price: '$18' },
    { name: 'Le Fumoir', price: '$21' },
    { name: "L'Heure Bleue", price: '$17' },
  ],
};
