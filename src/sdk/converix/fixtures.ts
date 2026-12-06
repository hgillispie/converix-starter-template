import type { CabinZone, CurrentActivity, FlightStatus, GalleyUnit, MenuItem } from './types';

/** Static data used in "mock" mode. Values never change, which is the point: it looks right but isn't live. */

export const flightFixture: FlightStatus = {
  flightNumber: 'AUR 214',
  airlineCode: 'aurora',
  origin: { code: 'BOS', city: 'Boston', localTime: '22:15' },
  destination: { code: 'LIS', city: 'Lisbon', localTime: '03:15' },
  phase: 'cruise',
  progress: 0.4,
  minutesRemaining: 246,
  altitudeFt: 37000,
  groundSpeedKts: 486,
  outsideTempC: -54,
  updatedAt: '2026-12-07T03:15:00Z',
};

export const activityFixture: CurrentActivity = {
  label: 'Dinner service',
  detail: 'Cabin crew are serving from the front of each cabin',
  next: { label: 'Cabin lights dimmed', inMinutes: 35 },
};

export const zonesFixture: CabinZone[] = [
  { id: 'business', name: 'Business', scene: 'dinner', brightness: 70 },
  { id: 'premium', name: 'Premium Economy', scene: 'dinner', brightness: 65 },
  { id: 'economy-fwd', name: 'Economy (forward)', scene: 'dinner', brightness: 60 },
  { id: 'economy-aft', name: 'Economy (aft)', scene: 'dinner', brightness: 60 },
];

export const galleyFixture: GalleyUnit[] = [
  { id: 'G1-A', location: 'Forward galley', kind: 'chiller', tempC: 3.1, targetC: 3, maxC: 5, status: 'ok' },
  { id: 'G1-B', location: 'Forward galley', kind: 'chiller', tempC: 3.4, targetC: 3, maxC: 5, status: 'ok' },
  { id: 'G2-A', location: 'Aft galley', kind: 'chiller', tempC: 2.9, targetC: 3, maxC: 5, status: 'ok' },
  { id: 'G2-B', location: 'Aft galley', kind: 'chiller', tempC: 3.2, targetC: 3, maxC: 5, status: 'ok' },
  { id: 'G2-F', location: 'Aft galley', kind: 'freezer', tempC: -18.4, targetC: -18, maxC: -15, status: 'ok' },
];

export const menuFixture: MenuItem[] = [
  { id: 'm1', course: 'main', name: 'Braised short rib', description: 'Root vegetable mash, red wine jus', tags: ['gluten-free'], cabin: 'all', available: true },
  { id: 'm2', course: 'main', name: 'Lemon herb chicken', description: 'Orzo, roasted peppers', tags: [], cabin: 'all', available: true },
  { id: 'm3', course: 'main', name: 'Mushroom risotto', description: 'Parmesan, thyme', tags: ['vegetarian'], cabin: 'all', available: true },
  { id: 'm4', course: 'dessert', name: 'Pastel de nata', description: 'A taste of Lisbon', tags: ['vegetarian'], cabin: 'all', available: true },
  { id: 'm5', course: 'drink', name: 'Vinho verde', description: 'Minho, Portugal', tags: [], cabin: 'all', available: true },
];
