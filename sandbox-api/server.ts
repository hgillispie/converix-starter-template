/**
 * Converix sandbox (stand-in).
 *
 * The API partners build against before they get production access. Mounted on the
 * dev server at /converix-sandbox/v1 so the app calls it over HTTP with an API key,
 * the same way it will call the real Converix sandbox. Point VITE_CONVERIX_API_URL
 * at the real sandbox and this file is no longer used.
 *
 * Every route is scoped to an airline: /airlines/:airline/...
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import * as seed from '../src/sdk/converix/sample-data';

// Accepts the key the workspace is configured with (Builder project settings set it for both sides),
// so the app and its sandbox can't drift apart.
const API_KEY = process.env.CONVERIX_SANDBOX_KEY || process.env.VITE_CONVERIX_API_KEY || 'converix-sandbox-key';
const bootedAt = Date.now();

const db = {
  airlines: structuredClone(seed.airlines),
  fleet: structuredClone(seed.fleet),
  flights: structuredClone(seed.flights),
  cabinFaults: structuredClone(seed.cabinFaults),
  cabinReports: structuredClone(seed.cabinReports),
  passengerNotices: [] as Array<{ id: string; flightId: string; message: string; sentAt: string; delivery: 'delivered' | 'queued' }>,
};

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

/** Galley readings drift a little between requests, like live sensor data. */
function liveReports(airlineId: string) {
  const t = (Date.now() - bootedAt) / 1000;
  return db.cabinReports
    .filter((r) => r.airlineId === airlineId)
    .map((r, i) => ({
      ...r,
      reportedMinutesAgo: Math.floor((r.reportedMinutesAgo + t / 60) % 30),
      galley: r.galley.map((g, j) => ({ ...g, tempC: Math.round((g.tempC + Math.sin(t / 40 + i + j) * 0.2) * 10) / 10 })),
    }));
}

type Result = { status: number; body: unknown };
type Handler = (airlineId: string, params: Record<string, string>, req: IncomingMessage) => Result | Promise<Result>;
const ok = (body: unknown): Result => ({ status: 200, body });
const notFound = (message = 'Not found'): Result => ({ status: 404, body: { error: 404, message } });

const routes: Array<{ method: string; pattern: RegExp; keys: string[]; handle: Handler }> = [];
function route(method: string, path: string, handle: Handler) {
  const keys: string[] = [];
  const pattern = new RegExp(`^${path.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)'))}$`);
  routes.push({ method, pattern, keys, handle });
}

route('GET', '', (airlineId) => {
  const airline = db.airlines.find((a) => a.id === airlineId);
  return airline ? ok(airline) : notFound('Unknown airline');
});
route('GET', '/fleet', (id) => ok(db.fleet.filter((a) => a.airlineId === id)));
route('GET', '/flights', (id) => ok(db.flights.filter((f) => f.airlineId === id)));
route('GET', '/cabin-faults', (id) => ok(db.cabinFaults.filter((f) => f.airlineId === id)));
route('GET', '/cabin-systems', (id) => ok(liveReports(id)));

route('POST', '/flights/:flightId/passenger-notices', async (id, p, req) => {
  const flight = db.flights.find((f) => f.airlineId === id && f.id === p.flightId);
  if (!flight) return notFound('Flight not found');
  const { message } = await readBody(req);
  if (typeof message !== 'string' || !message.trim()) return { status: 400, body: { error: 400, message: 'A message is required' } };
  const notice = {
    id: `notice-${db.passengerNotices.length + 1}`,
    flightId: flight.id,
    message: message.trim(),
    sentAt: new Date().toISOString(),
    delivery: flight.connectivity === 'offline' ? ('queued' as const) : ('delivered' as const),
  };
  db.passengerNotices.push(notice);
  return ok(notice);
});

/** Connect-style middleware; `req.url` is relative to the mount point. */
export async function converixSandbox(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url ?? '/', 'http://sandbox');
  const path = url.pathname.replace(/\/+$/, '');

  if (path === '/health') return send(res, 200, { ok: true, environment: 'converix-sandbox' });
  if (req.headers.authorization !== `Bearer ${API_KEY}`) {
    return send(res, 401, { error: 401, message: 'Missing or invalid API key' });
  }

  const scoped = path.match(/^\/airlines\/([^/]+)(\/.*)?$/);
  if (!scoped) return send(res, 404, { error: 404, message: 'Routes are scoped to /airlines/:airline' });
  const [, airlineId, rest = ''] = scoped;

  for (const r of routes) {
    const m = r.method === req.method ? rest.match(r.pattern) : null;
    if (!m) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    const result = await r.handle(decodeURIComponent(airlineId), params, req);
    await new Promise((done) => setTimeout(done, 60 + Math.random() * 120));
    return send(res, result.status, result.body);
  }
  return send(res, 404, { error: 404, message: `No route for ${req.method} ${rest || '/'}` });
}
