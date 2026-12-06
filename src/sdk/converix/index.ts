/**
 * Converix SDK (demo build for the Builder starter kit).
 *
 * Import everything from here:
 *   import { useFlightStatus, useCabinZones, formatDuration } from '@/sdk/converix'
 *
 * Mode is set by VITE_CONVERIX_MODE: "mock" returns static fixtures, "api" calls
 * the Converix dev API at VITE_CONVERIX_API_URL with VITE_CONVERIX_API_KEY.
 */
export * from './types';
export { createConverixClient, configFromEnv, getModeOverride, setModeOverride, ConverixError, type ConverixClient } from './client';
export {
  ConverixProvider,
  useConverix,
  useFlightStatus,
  useCurrentActivity,
  useMenu,
  useCabinZones,
  useGalleyUnits,
  formatDuration,
  type Query,
} from './hooks';
