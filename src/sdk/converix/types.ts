/**
 * Converix SDK types (demo).
 * Illustrative shapes for the starter kit, not Panasonic's published API.
 */

export type FlightPhase = 'boarding' | 'taxi' | 'climb' | 'cruise' | 'descent' | 'arrived';

export interface Airport {
  code: string;
  city: string;
  /** Local wall-clock time at the airport, "HH:MM". */
  localTime: string;
}

export interface FlightStatus {
  flightNumber: string;
  airlineCode: string;
  origin: Airport;
  destination: Airport;
  phase: FlightPhase;
  /** 0 to 1, share of the route flown. */
  progress: number;
  minutesRemaining: number;
  altitudeFt: number;
  groundSpeedKts: number;
  outsideTempC: number;
  updatedAt: string;
}

export interface CurrentActivity {
  label: string;
  detail: string;
  next: { label: string; inMinutes: number };
}

export type LightingScene = 'boarding' | 'dinner' | 'sleep' | 'sunrise' | 'cleaning';

export interface CabinZone {
  id: string;
  name: string;
  scene: LightingScene;
  /** 0 to 100. */
  brightness: number;
}

export type UnitStatus = 'ok' | 'watch' | 'alert';

export interface GalleyUnit {
  id: string;
  location: string;
  kind: 'chiller' | 'freezer';
  tempC: number;
  targetC: number;
  maxC: number;
  status: UnitStatus;
}

export interface MenuItem {
  id: string;
  course: 'main' | 'dessert' | 'drink';
  name: string;
  description: string;
  tags: string[];
  cabin: string;
  available: boolean;
}

export type ConverixMode = 'mock' | 'api';

export interface ConverixConfig {
  mode: ConverixMode;
  baseUrl: string;
  apiKey: string;
}
