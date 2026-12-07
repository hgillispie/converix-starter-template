import * as sample from './sample-data';
import type { Aircraft, Airline, CabinFault, CabinSystemsReport, ConverixConfig, Flight, PassengerNotice } from './types';

export class ConverixError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ConverixError';
  }
}

/**
 * Every Converix call a partner app can make. Screens never call fetch directly.
 * All calls are scoped to the workspace's airline by the client.
 */
export interface ConverixClient {
  getAirline(): Promise<Airline>;
  listFleet(): Promise<Aircraft[]>;
  listFlights(): Promise<Flight[]>;
  listCabinFaults(): Promise<CabinFault[]>;
  listCabinReports(): Promise<CabinSystemsReport[]>;
  /** Sends a message to passengers on board a flight, shown on the Wi-Fi portal and seat displays. */
  sendPassengerNotice(flightId: string, message: string): Promise<PassengerNotice>;
}

export function configFromEnv(): ConverixConfig {
  return {
    baseUrl: import.meta.env.VITE_CONVERIX_API_URL ?? '',
    apiKey: import.meta.env.VITE_CONVERIX_API_KEY ?? '',
    airlineId: import.meta.env.VITE_CONVERIX_AIRLINE || 'aurora',
    environmentName: import.meta.env.VITE_CONVERIX_ENV_NAME ?? '',
  };
}

export function createConverixClient(config: ConverixConfig = configFromEnv()): ConverixClient {
  return config.baseUrl ? httpClient(config) : sampleClient(config.airlineId);
}

function sampleClient(airlineId: string): ConverixClient {
  const respond = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(value)), 80));
  const mine = <T extends { airlineId: string }>(list: T[]) => list.filter((x) => x.airlineId === airlineId);
  return {
    getAirline: () => {
      const airline = sample.airlines.find((a) => a.id === airlineId);
      return airline ? respond(airline) : Promise.reject(new ConverixError(`Unknown airline "${airlineId}"`, 404));
    },
    listFleet: () => respond(mine(sample.fleet)),
    listFlights: () => respond(mine(sample.flights)),
    listCabinFaults: () => respond(mine(sample.cabinFaults)),
    listCabinReports: () => respond(mine(sample.cabinReports)),
    sendPassengerNotice: (flightId, message) => {
      const flight = mine(sample.flights).find((f) => f.id === flightId);
      if (!flight) return Promise.reject(new ConverixError('Flight not found', 404));
      return respond({
        id: `notice-${Date.now()}`,
        flightId,
        message,
        sentAt: new Date().toISOString(),
        delivery: flight.connectivity === 'offline' ? 'queued' : 'delivered',
      });
    },
  };
}

function httpClient({ baseUrl, apiKey, airlineId }: ConverixConfig): ConverixClient {
  const airline = encodeURIComponent(airlineId);
  async function get<T>(path: string): Promise<T> {
    const res = await fetch(`${baseUrl}/airlines/${airline}${path}`, { headers: { Authorization: `Bearer ${apiKey}` } });
    if (!res.ok) throw new ConverixError(`Converix request failed (${res.status})`, res.status);
    return res.json() as Promise<T>;
  }
  async function post<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${baseUrl}/airlines/${airline}${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new ConverixError(`Converix request failed (${res.status})`, res.status);
    return res.json() as Promise<T>;
  }
  return {
    getAirline: () => get(''),
    listFleet: () => get('/fleet'),
    listFlights: () => get('/flights'),
    listCabinFaults: () => get('/cabin-faults'),
    listCabinReports: () => get('/cabin-systems'),
    // TODO(converix-api): POST /airlines/:airline/flights/:id/passenger-notices { message } (exists in the sandbox; confirm for production)
    sendPassengerNotice: (flightId, message) => post(`/flights/${encodeURIComponent(flightId)}/passenger-notices`, { message }),
  };
}
