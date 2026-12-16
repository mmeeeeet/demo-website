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
  description: string;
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
    description:
      'Stone, lamplight and the long room. The salon, the dining room and the baths all live at water level — step off the terrace and your feet are nearly in the lake.',
    floorSpace: '210 m²',
    sleeps: 'Sleeps 4',
    pricePerNight: 640,
  },
  {
    name: 'La Forêt',
    caption: 'La Forêt — the suite among the trees',
    image: 'assets/room-suite.jpg',
    alt: 'The forest-level suite — king bed, armchair, warm lamplight among the trees',
    description:
      'The sleeping floor, wrapped in the treeline. Two suites with the lake framed in every window and not another house in sight.',
    floorSpace: '160 m²',
    sleeps: 'Sleeps 4',
    pricePerNight: 520,
  },
  {
    name: 'Le Ciel',
    caption: 'Le Ciel — the dock at last light',
    image: 'assets/dock-sunset.jpg',
    alt: "The top level's private dock at sunset, two chairs facing the water",
    description:
      'The whole top floor is one room under the roof beams — bed, bath and a private stair down to the dock. Sunrise on one side, sunset on the other.',
    floorSpace: '120 m²',
    sleeps: 'Sleeps 2',
    pricePerNight: 780,
  },
];

export interface MenuItem {
  name: string;
  description: string;
  price: string;
}

export type MenuKey = 'diner' | 'bar';

export const MENUS: Record<MenuKey, MenuItem[]> = {
  diner: [
    { name: 'Lac & Jardin', description: 'Trout from the lake, green herbs, brown butter', price: '$38' },
    { name: 'Le Canard', description: 'Duck, cherry, charred endive, jus of the roast', price: '$46' },
    { name: 'La Forêt', description: 'Wild mushrooms, chestnut, aged comté', price: '$34' },
    { name: 'Le Dernier Mot', description: 'Dark chocolate, champagne, gold leaf — the house signature', price: '$19' },
  ],
  bar: [
    { name: 'Riviera 75', description: 'Gin, champagne, lemon, a whisper of lavender', price: '$18' },
    { name: 'Le Fumoir', description: 'Smoked bourbon, maple, bitters, orange oils', price: '$21' },
    { name: "L'Heure Bleue", description: 'The blue-hour pour — ask the bar what tonight is', price: '$17' },
  ],
};
