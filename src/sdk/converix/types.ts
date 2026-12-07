/**
 * Converix partner SDK types.
 * Illustrative shapes for the starter template; replace with the published SDK types.
 * Every call is scoped to the airline the partner workspace is set up for.
 */

export interface Airline {
  id: string;
  name: string;
  code: string;
}

export type AircraftType = 'A321neo' | 'A350-900' | '787-9' | '737 MAX 8';
export type SystemGeneration = 'Gen 3' | 'Gen 4' | 'Converix';
export type SyncStatus = 'synced' | 'syncing' | 'behind' | 'offline';

export interface Aircraft {
  tail: string;
  airlineId: string;
  type: AircraftType;
  system: SystemGeneration;
  softwareVersion: string;
  contentCycle: string;
  syncStatus: SyncStatus;
  /** Minutes since the aircraft last completed a sync with the ground. */
  lastSyncMinutesAgo: number;
  /** Current or next flight number, if the aircraft is in service today. */
  flightNumber?: string;
  openCabinFaults: number;
}

export type FlightStatus = 'on_time' | 'boarding' | 'departed' | 'delayed' | 'cancelled' | 'diverted';

export interface Flight {
  id: string;
  airlineId: string;
  flightNumber: string;
  tail: string;
  origin: string;
  destination: string;
  /** Scheduled departure, local "HH:MM". */
  scheduledDeparture: string;
  status: FlightStatus;
  delayMinutes: number;
  /** Plain-language reason for a delay, cancellation or diversion. */
  disruptionReason?: string;
  passengers: number;
  /** Passengers whose onward connection is at risk because of this flight. */
  connectionsAtRisk: number;
  /** The aircraft's link to the ground right now. */
  connectivity: 'online' | 'limited' | 'offline';
}

export type CabinSystem = 'Seat display' | 'Wi-Fi' | 'Galley' | 'Cabin lighting' | 'Audio and PA' | 'Power outlets';
export type FaultSeverity = 'fix_before_departure' | 'deferrable' | 'monitor';

export interface CabinFault {
  id: string;
  airlineId: string;
  tail: string;
  system: CabinSystem;
  location: string;
  description: string;
  severity: FaultSeverity;
  reportedMinutesAgo: number;
  status: 'open' | 'deferred';
}

export type SystemHealth = 'ok' | 'degraded' | 'down';

export interface GalleyUnitReading {
  unit: string;
  location: string;
  kind: 'chiller' | 'freezer';
  tempC: number;
  limitC: number;
}

/** The latest health report from one aircraft's cabin systems, sent through the Converix onboard server. */
export interface CabinSystemsReport {
  tail: string;
  airlineId: string;
  reportedMinutesAgo: number;
  wifi: { health: SystemHealth; accessPointsUp: number; accessPointsTotal: number; connectedDevices: number };
  seatDisplays: { health: SystemHealth; working: number; total: number };
  lighting: { health: SystemHealth; zonesOk: number; zonesTotal: number };
  power: { health: SystemHealth; outletsOk: number; outletsTotal: number };
  galley: GalleyUnitReading[];
}

export interface PassengerNotice {
  id: string;
  flightId: string;
  message: string;
  sentAt: string;
  /** "delivered": shown on board now, on the Wi-Fi portal and seat displays. "queued": sent when the aircraft next connects. */
  delivery: 'delivered' | 'queued';
}

export interface ConverixConfig {
  /** Base URL of the Converix API. Empty means the SDK serves bundled sample data. */
  baseUrl: string;
  apiKey: string;
  /** The airline this workspace builds for. */
  airlineId: string;
  /** Display name of the connected environment, for example "Converix sandbox". */
  environmentName: string;
}
