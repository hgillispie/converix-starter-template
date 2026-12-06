import { activityFixture, flightFixture, galleyFixture, menuFixture, zonesFixture } from './fixtures';
import type { CabinZone, ConverixConfig, ConverixMode, CurrentActivity, FlightStatus, GalleyUnit, LightingScene, MenuItem } from './types';

export class ConverixError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ConverixError';
  }
}

export interface ConverixClient {
  mode: ConverixMode;
  getFlightStatus(): Promise<FlightStatus>;
  getCurrentActivity(): Promise<CurrentActivity>;
  getMenu(): Promise<MenuItem[]>;
  getCabinZones(): Promise<CabinZone[]>;
  setZoneLighting(zoneId: string, change: { scene?: LightingScene; brightness?: number }): Promise<CabinZone>;
  getGalleyUnits(): Promise<GalleyUnit[]>;
}

const MODE_STORAGE_KEY = 'converix:mode';

/** Demo/dev override set by the in-app data toggle. Falls back to the env var when unset. */
export function getModeOverride(): ConverixMode | null {
  try {
    const v = window.localStorage.getItem(MODE_STORAGE_KEY);
    return v === 'api' || v === 'mock' ? v : null;
  } catch {
    return null;
  }
}

/** Switches data mode for this browser and reloads so a fresh client is created. */
export function setModeOverride(mode: ConverixMode) {
  try {
    window.localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Storage unavailable: the env var still decides.
  }
  window.location.reload();
}

/** Reads config from Vite env vars (see .env.example), with the in-app toggle taking precedence in dev. */
export function configFromEnv(): ConverixConfig {
  const env = import.meta.env;
  const override = typeof window !== 'undefined' ? getModeOverride() : null;
  const mode = override ?? env.VITE_CONVERIX_MODE;
  return {
    mode: mode === 'api' ? 'api' : 'mock',
    baseUrl: env.VITE_CONVERIX_API_URL || '/converix-api/v1',
    apiKey: env.VITE_CONVERIX_API_KEY || '',
  };
}

export function createConverixClient(config: ConverixConfig = configFromEnv()): ConverixClient {
  return config.mode === 'api' ? apiClient(config) : mockClient();
}

function mockClient(): ConverixClient {
  // Local copy so lighting changes persist within a session.
  const zones = zonesFixture.map((z) => ({ ...z }));
  const delay = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 120));
  return {
    mode: 'mock',
    getFlightStatus: () => delay(flightFixture),
    getCurrentActivity: () => delay(activityFixture),
    getMenu: () => delay(menuFixture),
    getCabinZones: () => delay(zones),
    setZoneLighting: (zoneId, change) => {
      const zone = zones.find((z) => z.id === zoneId);
      if (!zone) return Promise.reject(new ConverixError('Unknown zone', 404));
      Object.assign(zone, change);
      return delay({ ...zone });
    },
    getGalleyUnits: () => delay(galleyFixture),
  };
}

function apiClient({ baseUrl, apiKey }: ConverixConfig): ConverixClient {
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', 'x-converix-key': apiKey, ...(init?.headers ?? {}) },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ConverixError(body.message ?? `Converix request failed (${res.status})`, res.status);
    }
    return res.json() as Promise<T>;
  }
  return {
    mode: 'api',
    getFlightStatus: () => request<FlightStatus>('/flight'),
    getCurrentActivity: () => request<CurrentActivity>('/activity'),
    getMenu: () => request<{ items: MenuItem[] }>('/catalog/menu').then((r) => r.items),
    getCabinZones: () => request<{ zones: CabinZone[] }>('/cabin/zones').then((r) => r.zones),
    setZoneLighting: (zoneId, change) =>
      request<CabinZone>(`/cabin/zones/${encodeURIComponent(zoneId)}/lighting`, { method: 'POST', body: JSON.stringify(change) }),
    getGalleyUnits: () => request<{ units: GalleyUnit[] }>('/galley/units').then((r) => r.units),
  };
}
