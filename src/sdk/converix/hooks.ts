import { createContext, createElement, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createConverixClient, type ConverixClient } from './client';
import type { CabinZone, CurrentActivity, FlightStatus, GalleyUnit, LightingScene, MenuItem } from './types';

const ConverixContext = createContext<ConverixClient | null>(null);

/** Wrap the app once. Every hook below reads the client from here. */
export function ConverixProvider({ client, children }: { client?: ConverixClient; children: ReactNode }) {
  const ref = useRef(client ?? createConverixClient());
  return createElement(ConverixContext.Provider, { value: ref.current }, children);
}

export function useConverix(): ConverixClient {
  const client = useContext(ConverixContext);
  if (!client) throw new Error('useConverix must be used inside <ConverixProvider>');
  return client;
}

export interface Query<T> {
  data: T | undefined;
  error: Error | undefined;
  loading: boolean;
  refresh: () => void;
}

/** Polls in "api" mode (live data), fetches once in "mock" mode. */
function usePolling<T>(fetcher: (c: ConverixClient) => Promise<T>, intervalMs = 3000): Query<T> {
  const client = useConverix();
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error>();
  const [loading, setLoading] = useState(true);
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;

  const load = useCallback(() => {
    fetchRef
      .current(client)
      .then((d) => {
        setData(d);
        setError(undefined);
      })
      .catch((e: Error) => setError(e))
      .finally(() => setLoading(false));
  }, [client]);

  useEffect(() => {
    load();
    if (client.mode !== 'api') return;
    const id = setInterval(load, intervalMs);
    return () => clearInterval(id);
  }, [client, load, intervalMs]);

  return { data, error, loading, refresh: load };
}

export const useFlightStatus = () => usePolling<FlightStatus>((c) => c.getFlightStatus());
export const useCurrentActivity = () => usePolling<CurrentActivity>((c) => c.getCurrentActivity(), 5000);
export const useMenu = () => usePolling<MenuItem[]>((c) => c.getMenu(), 15000);
export const useGalleyUnits = () => usePolling<GalleyUnit[]>((c) => c.getGalleyUnits(), 2000);

export function useCabinZones() {
  const client = useConverix();
  const query = usePolling<CabinZone[]>((c) => c.getCabinZones(), 4000);
  const setLighting = useCallback(
    async (zoneId: string, change: { scene?: LightingScene; brightness?: number }) => {
      await client.setZoneLighting(zoneId, change);
      query.refresh();
    },
    [client, query],
  );
  return { ...query, setLighting };
}

/** "4h 06m" style formatting for minutes. */
export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}
