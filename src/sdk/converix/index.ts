/**
 * Converix partner SDK (starter-template build).
 *
 *   import { useFlights, useCabinReports, formatAgo } from '@/sdk/converix';
 *
 * Calls the Converix API at VITE_CONVERIX_API_URL for the airline in VITE_CONVERIX_AIRLINE.
 * With no URL configured the SDK serves bundled sample data, so the template works offline.
 */
export * from './types';
export * from './format';
export { createConverixClient, configFromEnv, ConverixError, type ConverixClient } from './client';
export { ConverixProvider, useConverix, useFleet, useFlights, useCabinFaults, useCabinReports, usePassengerNotice, type Query } from './hooks';
