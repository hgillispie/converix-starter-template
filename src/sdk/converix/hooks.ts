import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createConverixClient, type ConverixClient } from './client';
import type { Aircraft, Airline, CabinFault, CabinSystemsReport, Flight } from './types';

interface ConverixContextValue {
  client: ConverixClient;
  /** The airline this workspace builds for. Undefined until loaded. */
  airline: Airline | undefined;
}

const ConverixContext = createContext<ConverixContextValue | null>(null);

/** Wrap the app once. Provides the client and the workspace's airline. */
export function ConverixProvider({ children, client }: { children: ReactNode; client?: ConverixClient }) {
  const clientRef = useRef(client ?? createConverixClient());
  const [airline, setAirline] = useState<Airline>();

  useEffect(() => {
    clientRef.current.getAirline().then(setAirline);
  }, []);

  const value = useMemo<ConverixContextValue>(() => ({ client: clientRef.current, airline }), [airline]);
  return createElement(ConverixContext.Provider, { value }, children);
}

export function useConverix(): ConverixContextValue {
  const ctx = useContext(ConverixContext);
  if (!ctx) throw new Error('useConverix must be used inside <ConverixProvider>');
  return ctx;
}

export interface Query<T> {
  data: T | undefined;
  error: Error | undefined;
  loading: boolean;
  refresh: () => void;
}

function useQuery<T>(
  fetcher: (client: ConverixClient) => Promise<T>,
  deps: unknown[] = [],
  /** Refetch on an interval, for data that changes while the screen is open. */
  refreshMs?: number,
): Query<T> {
  const { client } = useConverix();
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error>();
  const [loading, setLoading] = useState(true);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(() => {
    fetcherRef
      .current(client)
      .then((d) => {
        setData(d);
        setError(undefined);
      })
      .catch((e: Error) => setError(e))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, ...deps]);

  useEffect(load, [load]);
  useEffect(() => {
    if (!refreshMs) return;
    const id = setInterval(load, refreshMs);
    return () => clearInterval(id);
  }, [load, refreshMs]);
  return { data, error, loading, refresh: load };
}

/** Operational data changes during the day, so these queries refetch on this interval. */
const LIVE_REFRESH_MS = 30_000;

/** The airline's aircraft. */
export const useFleet = () => useQuery<Aircraft[]>((c) => c.listFleet());
/** Today's flights, by scheduled departure. */
export const useFlights = () => useQuery<Flight[]>((c) => c.listFlights(), [], LIVE_REFRESH_MS);
/** Open and deferred cabin faults reported by aircraft cabin systems. */
export const useCabinFaults = () => useQuery<CabinFault[]>((c) => c.listCabinFaults(), [], LIVE_REFRESH_MS);
/** The latest cabin systems health report from each aircraft that is reporting. */
export const useCabinReports = () => useQuery<CabinSystemsReport[]>((c) => c.listCabinReports(), [], LIVE_REFRESH_MS);

/** Send a message to passengers on board a flight (Wi-Fi portal and seat displays). */
export function usePassengerNotice() {
  const { client } = useConverix();
  return useCallback((flightId: string, message: string) => client.sendPassengerNotice(flightId, message), [client]);
}
