/**
 * Bundled sample data, served when no Converix API URL is configured (the Converix sandbox serves the same records).
 * Deterministic (seeded), so screens look the same on every load.
 * Airlines are fictional.
 */
import type {
  Aircraft,
  AircraftType,
  Airline,
  CabinFault,
  CabinSystem,
  CabinSystemsReport,
  FaultSeverity,
  Flight,
  FlightStatus,
  SystemHealth,
  SyncStatus,
  SystemGeneration,
} from './types';

function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, items: readonly T[]): T {
  return items[Math.floor(rand() * items.length)];
}

function weighted<T>(rand: () => number, items: ReadonlyArray<[T, number]>): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let n = rand() * total;
  for (const [v, w] of items) {
    if ((n -= w) <= 0) return v;
  }
  return items[items.length - 1][0];
}

export const airlines: Airline[] = [
  { id: 'aurora', name: 'Aurora Air', code: 'AUR' },
  { id: 'meridian', name: 'Meridian Airways', code: 'MDA' },
];

interface FleetPlan {
  airlineId: string;
  prefix: string;
  suffix: string;
  start: number;
  mix: ReadonlyArray<[AircraftType, number]>;
  seed: number;
}

const fleetPlans: FleetPlan[] = [
  {
    airlineId: 'aurora',
    prefix: 'N',
    suffix: 'AR',
    start: 401,
    seed: 11,
    mix: [
      ['A321neo', 22],
      ['737 MAX 8', 12],
      ['787-9', 8],
      ['A350-900', 6],
    ],
  },
  {
    airlineId: 'meridian',
    prefix: 'N',
    suffix: 'MD',
    start: 201,
    seed: 29,
    mix: [
      ['A321neo', 14],
      ['787-9', 10],
      ['A350-900', 8],
    ],
  },
];

const systemFor: Record<AircraftType, ReadonlyArray<[SystemGeneration, number]>> = {
  A321neo: [
    ['Gen 3', 3],
    ['Gen 4', 6],
    ['Converix', 1],
  ],
  '737 MAX 8': [
    ['Gen 3', 6],
    ['Gen 4', 4],
  ],
  '787-9': [
    ['Gen 4', 7],
    ['Converix', 3],
  ],
  'A350-900': [
    ['Gen 4', 3],
    ['Converix', 7],
  ],
};

const softwareFor: Record<SystemGeneration, string[]> = {
  'Gen 3': ['3.18.4', '3.18.4', '3.17.9'],
  'Gen 4': ['4.13.0', '4.13.0', '4.12.2'],
  Converix: ['1.2.0', '1.2.0', '1.1.3'],
};

function buildFleet(plan: FleetPlan, airlineCode: string): Aircraft[] {
  const rand = seeded(plan.seed);
  const out: Aircraft[] = [];
  const usedFlights = new Set<number>();
  const nextFlight = () => {
    let f = 100 + Math.floor(rand() * 800);
    while (usedFlights.has(f)) f += 7;
    usedFlights.add(f);
    return f;
  };
  let n = plan.start;
  for (const [type, count] of plan.mix) {
    for (let i = 0; i < count; i++) {
      const system = weighted(rand, systemFor[type]);
      const syncStatus = weighted<SyncStatus>(rand, [
        ['synced', 30],
        ['syncing', 9],
        ['behind', 4],
        ['offline', 2],
      ]);
      const inService = syncStatus !== 'offline' && rand() > 0.25;
      out.push({
        tail: `${plan.prefix}${n++}${plan.suffix}`,
        airlineId: plan.airlineId,
        type,
        system,
        softwareVersion: pick(rand, softwareFor[system]),
        contentCycle: syncStatus === 'behind' ? 'Dec 2026' : 'Jan 2027',
        syncStatus,
        lastSyncMinutesAgo:
          syncStatus === 'offline'
            ? 2880 + Math.floor(rand() * 4000)
            : syncStatus === 'behind'
              ? 720 + Math.floor(rand() * 2000)
              : Math.floor(rand() * 240),
        flightNumber: inService ? `${airlineCode} ${nextFlight()}` : undefined,
        openCabinFaults: weighted(rand, [
          [0, 14],
          [1, 4],
          [2, 2],
          [3, 1],
        ]),
      });
    }
  }
  return out;
}

export const fleet: Aircraft[] = fleetPlans.flatMap((p) => buildFleet(p, airlines.find((a) => a.id === p.airlineId)!.code));

/* ---------- Flights ---------- */

const routes: Record<string, Array<[string, string]>> = {
  aurora: [
    ['BOS', 'LIS'],
    ['BOS', 'KEF'],
    ['JFK', 'MEX'],
    ['BOS', 'ORD'],
    ['JFK', 'LAX'],
    ['BOS', 'MIA'],
    ['JFK', 'SFO'],
    ['BOS', 'DEN'],
    ['JFK', 'NRT'],
    ['BOS', 'ATL'],
  ],
  meridian: [
    ['SEA', 'NRT'],
    ['SEA', 'LAX'],
    ['SFO', 'HNL'],
    ['SEA', 'ANC'],
    ['SFO', 'MEX'],
    ['SEA', 'DEN'],
  ],
};

const disruptionReasons: Partial<Record<FlightStatus, string[]>> = {
  delayed: ['Late inbound aircraft', 'Air traffic control flow program', 'Crew rest requirement', 'De-icing queue', 'Cabin defect rectification'],
  cancelled: ['Aircraft technical issue', 'Crew unavailable'],
  diverted: ['Weather at destination', 'Medical event on board'],
};

function buildFlights(airlineId: string, seed: number): Flight[] {
  const rand = seeded(seed);
  const tails = fleet.filter((a) => a.airlineId === airlineId && a.flightNumber);
  return tails.map((a, i) => {
    const [origin, destination] = pick(rand, routes[airlineId]);
    const status = weighted<FlightStatus>(rand, [
      ['on_time', 10],
      ['boarding', 2],
      ['departed', 6],
      ['delayed', 4],
      ['cancelled', 1],
      ['diverted', 1],
    ]);
    const hour = 6 + Math.floor((i / tails.length) * 16);
    const minute = pick(rand, ['00', '10', '25', '40', '55']);
    const passengers = 120 + Math.floor(rand() * 180);
    const disrupted = status === 'delayed' || status === 'cancelled' || status === 'diverted';
    return {
      id: `${airlineId}-f${i + 1}`,
      airlineId,
      flightNumber: a.flightNumber!,
      tail: a.tail,
      origin,
      destination,
      scheduledDeparture: `${String(hour).padStart(2, '0')}:${minute}`,
      status,
      delayMinutes: status === 'delayed' ? pick(rand, [25, 40, 55, 75, 110, 150]) : 0,
      disruptionReason: disrupted ? pick(rand, disruptionReasons[status]!) : undefined,
      passengers,
      connectionsAtRisk: disrupted ? Math.floor(passengers * (0.05 + rand() * 0.2)) : 0,
      connectivity: weighted(rand, [
        ['online', 8],
        ['limited', 2],
        ['offline', 1],
      ]),
    };
  });
}

export const flights: Flight[] = [...buildFlights('aurora', 17), ...buildFlights('meridian', 19)].sort((a, b) =>
  a.scheduledDeparture.localeCompare(b.scheduledDeparture),
);

/* ---------- Cabin faults ---------- */

const faultTemplates: Array<[CabinSystem, string, string, FaultSeverity]> = [
  ['Seat display', 'Seat 23C', 'Display unresponsive to touch', 'deferrable'],
  ['Seat display', 'Seat 4A', 'No audio on headphone jack', 'deferrable'],
  ['Wi-Fi', 'Forward cabin', 'Access point offline', 'deferrable'],
  ['Galley', 'Aft galley', 'Chiller G2 above 5°C', 'fix_before_departure'],
  ['Cabin lighting', 'Rows 30–34', 'Reading lights not responding', 'monitor'],
  ['Audio and PA', 'Rear cabin', 'PA volume low in rear cabin', 'fix_before_departure'],
  ['Power outlets', 'Row 18', 'USB-C outlets not charging', 'monitor'],
  ['Seat display', 'Seat 41F', 'Screen flickers during playback', 'monitor'],
  ['Wi-Fi', 'Whole cabin', 'Portal loads slowly', 'monitor'],
  ['Galley', 'Forward galley', 'Oven 1 fault code E04', 'deferrable'],
];

function buildFaults(): CabinFault[] {
  const rand = seeded(41);
  const out: CabinFault[] = [];
  for (const a of fleet) {
    for (let i = 0; i < a.openCabinFaults; i++) {
      const [system, location, description, severity] = pick(rand, faultTemplates);
      out.push({
        id: `${a.tail}-${i + 1}`,
        airlineId: a.airlineId,
        tail: a.tail,
        system,
        location,
        description,
        severity,
        reportedMinutesAgo: 20 + Math.floor(rand() * 4000),
        status: severity === 'deferrable' && rand() > 0.5 ? 'deferred' : 'open',
      });
    }
  }
  return out;
}

export const cabinFaults: CabinFault[] = buildFaults();

/* ---------- Cabin systems ---------- */

const seatsFor: Record<AircraftType, number> = { A321neo: 196, '737 MAX 8': 172, '787-9': 290, 'A350-900': 306 };
const zonesFor: Record<AircraftType, number> = { A321neo: 4, '737 MAX 8': 4, '787-9': 6, 'A350-900': 6 };

function healthOf(ok: number, total: number): SystemHealth {
  if (ok === total) return 'ok';
  return ok / total < 0.6 ? 'down' : 'degraded';
}

function buildCabinReports(): CabinSystemsReport[] {
  const rand = seeded(53);
  return fleet
    .filter((a) => a.syncStatus !== 'offline')
    .map((a) => {
      const faults = cabinFaults.filter((f) => f.tail === a.tail && f.status === 'open');
      const has = (system: CabinSystem) => faults.filter((f) => f.system === system).length;
      const seats = seatsFor[a.type];
      const seatsDown = has('Seat display') * (1 + Math.floor(rand() * 2));
      const apTotal = a.type === 'A321neo' || a.type === '737 MAX 8' ? 3 : 5;
      const apDown = Math.min(apTotal, has('Wi-Fi'));
      const zones = zonesFor[a.type];
      const zonesDown = Math.min(zones, has('Cabin lighting'));
      const outlets = seats;
      const outletsDown = has('Power outlets') * (4 + Math.floor(rand() * 6));
      const galleyWarm = has('Galley') > 0;
      const units = [
        { unit: 'G1-A', location: 'Forward galley', kind: 'chiller' as const, limitC: 5 },
        { unit: 'G2-A', location: 'Aft galley', kind: 'chiller' as const, limitC: 5 },
        { unit: 'G2-B', location: 'Aft galley', kind: 'chiller' as const, limitC: 5 },
        { unit: 'G2-F', location: 'Aft galley', kind: 'freezer' as const, limitC: -15 },
      ];
      return {
        tail: a.tail,
        airlineId: a.airlineId,
        reportedMinutesAgo: Math.floor(rand() * 30),
        wifi: { health: healthOf(apTotal - apDown, apTotal), accessPointsUp: apTotal - apDown, accessPointsTotal: apTotal, connectedDevices: a.flightNumber ? 40 + Math.floor(rand() * 160) : 0 },
        seatDisplays: { health: healthOf(seats - seatsDown, seats), working: seats - seatsDown, total: seats },
        lighting: { health: healthOf(zones - zonesDown, zones), zonesOk: zones - zonesDown, zonesTotal: zones },
        power: { health: healthOf(outlets - outletsDown, outlets), outletsOk: outlets - outletsDown, outletsTotal: outlets },
        galley: units.map((u, i) => ({
          ...u,
          tempC: Math.round(((u.kind === 'freezer' ? -18.5 : 3.1) + rand() * 0.8 + (galleyWarm && i === 2 ? 2.6 : 0)) * 10) / 10,
        })),
      };
    });
}

export const cabinReports: CabinSystemsReport[] = buildCabinReports();
