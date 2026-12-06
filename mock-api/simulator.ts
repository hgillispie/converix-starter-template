/**
 * Simulated Converix "dev" API.
 *
 * DEMO ONLY: this stands in for a Converix development backend so the starter
 * kit can show the jump from fixture data to a live, authenticated API. It is
 * mounted on the Vite dev server (see vite.config.ts) at /converix-api/v1.
 * Endpoint shapes are illustrative, not Panasonic's real API. Swap in the real
 * dev base URL and key via env vars when one is available.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';

const DEMO_API_KEY = process.env.CONVERIX_DEV_API_KEY ?? 'dev-demo-key';
const BOOT = Date.now();

// Flight: AUR 214, Boston (BOS) to Lisbon (LIS), fictional Aurora Air.
const TOTAL_MIN = 410; // 6h50m block time
const START_PROGRESS = 0.38; // already ~38% through when the server boots
const SIM_SPEED = 20; // 1 real second = 20 simulated seconds, so numbers move during a demo

function elapsedSimMin() {
  return ((Date.now() - BOOT) / 1000) * (SIM_SPEED / 60);
}

function flightStatus() {
  const progress = Math.min(0.995, START_PROGRESS + elapsedSimMin() / TOTAL_MIN);
  const remaining = Math.max(1, Math.round(TOTAL_MIN * (1 - progress)));
  const descending = remaining < 35;
  return {
    flightNumber: 'AUR 214',
    airlineCode: 'aurora',
    origin: { code: 'BOS', city: 'Boston', localTime: localTime(-5, progress) },
    destination: { code: 'LIS', city: 'Lisbon', localTime: localTime(0, progress) },
    phase: descending ? 'descent' : 'cruise',
    progress: Number(progress.toFixed(4)),
    minutesRemaining: remaining,
    altitudeFt: descending ? Math.round(9000 + remaining * 700) : 37000 + Math.round(Math.sin(Date.now() / 60000) * 200),
    groundSpeedKts: 486 + Math.round(Math.sin(Date.now() / 45000) * 9),
    outsideTempC: -54,
    updatedAt: new Date().toISOString(),
  };
}

function localTime(utcOffset: number, progress: number) {
  // Departure 19:40 BOS local; derive "now" in a given zone.
  const depUtcMin = 19 * 60 + 40 + 5 * 60;
  const nowUtc = depUtcMin + TOTAL_MIN * progress;
  const m = (((nowUtc + utcOffset * 60) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
}

function currentActivity() {
  const f = flightStatus();
  if (f.phase === 'descent') {
    return { label: 'Preparing for arrival', detail: 'Seatbacks upright, trays stowed', next: { label: 'Landing', inMinutes: f.minutesRemaining } };
  }
  const intoFlight = TOTAL_MIN * f.progress;
  if (intoFlight < 200) {
    return { label: 'Dinner service', detail: 'Cabin crew are serving from the front of each cabin', next: { label: 'Cabin lights dimmed', inMinutes: Math.round(200 - intoFlight) } };
  }
  return { label: 'Rest period', detail: 'Cabin lights dimmed. Snacks available in the galley', next: { label: 'Breakfast service', inMinutes: Math.max(1, Math.round(f.minutesRemaining - 75)) } };
}

type Zone = { id: string; name: string; scene: string; brightness: number };
const zones: Zone[] = [
  { id: 'business', name: 'Business', scene: 'dinner', brightness: 70 },
  { id: 'premium', name: 'Premium Economy', scene: 'dinner', brightness: 65 },
  { id: 'economy-fwd', name: 'Economy (forward)', scene: 'dinner', brightness: 60 },
  { id: 'economy-aft', name: 'Economy (aft)', scene: 'dinner', brightness: 60 },
];
const SCENES = ['boarding', 'dinner', 'sleep', 'sunrise', 'cleaning'];

function galleyUnits() {
  const t = Date.now() / 1000;
  // Unit G2-B drifts warm on a 5-minute cycle (real time), crossing its limit about
  // 2.5 minutes in, so an alert reliably appears during a demo and then clears.
  const cycle = (((Date.now() - BOOT) / 1000) % 300) / 300;
  const drift = cycle * 4.5;
  return [
    { id: 'G1-A', location: 'Forward galley', kind: 'chiller', tempC: round(3.1 + Math.sin(t / 40) * 0.3), targetC: 3, maxC: 5 },
    { id: 'G1-B', location: 'Forward galley', kind: 'chiller', tempC: round(3.4 + Math.sin(t / 55) * 0.25), targetC: 3, maxC: 5 },
    { id: 'G2-A', location: 'Aft galley', kind: 'chiller', tempC: round(2.9 + Math.sin(t / 35) * 0.3), targetC: 3, maxC: 5 },
    { id: 'G2-B', location: 'Aft galley', kind: 'chiller', tempC: round(3.2 + drift + Math.sin(t / 30) * 0.2), targetC: 3, maxC: 5 },
    { id: 'G2-F', location: 'Aft galley', kind: 'freezer', tempC: round(-18.4 + Math.sin(t / 50) * 0.4), targetC: -18, maxC: -15 },
  ].map((u) => ({ ...u, status: u.tempC > u.maxC ? 'alert' : u.tempC > u.maxC - 0.8 ? 'watch' : 'ok' }));
}
const round = (n: number) => Math.round(n * 10) / 10;

const menu = [
  { id: 'm1', course: 'main', name: 'Braised short rib', description: 'Root vegetable mash, red wine jus', tags: ['gluten-free'], cabin: 'all', available: true },
  { id: 'm2', course: 'main', name: 'Lemon herb chicken', description: 'Orzo, roasted peppers', tags: [], cabin: 'all', available: true },
  { id: 'm3', course: 'main', name: 'Mushroom risotto', description: 'Parmesan, thyme', tags: ['vegetarian'], cabin: 'all', available: false },
  { id: 'm4', course: 'dessert', name: 'Pastel de nata', description: 'A taste of Lisbon', tags: ['vegetarian'], cabin: 'all', available: true },
  { id: 'm5', course: 'drink', name: 'Vinho verde', description: 'Minho, Portugal', tags: [], cabin: 'all', available: true },
];

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });
}

/** Connect-style middleware. `url` is relative to the mount point. */
export async function handleConverix(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://local');
  const path = url.pathname.replace(/\/+$/, '') || '/';

  if (path === '/health') return send(res, 200, { ok: true, service: 'converix-dev-simulator' });

  if (req.headers['x-converix-key'] !== DEMO_API_KEY) {
    return send(res, 401, { error: 'unauthorized', message: 'Missing or invalid x-converix-key header' });
  }

  if (req.method === 'GET' && path === '/flight') return send(res, 200, flightStatus());
  if (req.method === 'GET' && path === '/activity') return send(res, 200, currentActivity());
  if (req.method === 'GET' && path === '/catalog/menu') return send(res, 200, { items: menu });
  if (req.method === 'GET' && path === '/galley/units') return send(res, 200, { units: galleyUnits() });
  if (req.method === 'GET' && path === '/cabin/zones') return send(res, 200, { zones, scenes: SCENES });

  const lighting = path.match(/^\/cabin\/zones\/([\w-]+)\/lighting$/);
  if (req.method === 'POST' && lighting) {
    const zone = zones.find((z) => z.id === lighting[1]);
    if (!zone) return send(res, 404, { error: 'not_found' });
    const body = await readBody(req);
    if (typeof body.scene === 'string' && SCENES.includes(body.scene)) zone.scene = body.scene;
    if (typeof body.brightness === 'number') zone.brightness = Math.max(0, Math.min(100, Math.round(body.brightness)));
    return send(res, 200, zone);
  }

  return send(res, 404, { error: 'not_found', path });
}
