/**
 * One place for how Converix statuses are worded and colored.
 * Every screen uses these maps so the same status always reads the same way.
 */
import type { Tone } from '@/design-system';
import type { FaultSeverity, Flight, FlightStatus, SyncStatus, SystemHealth } from '@/sdk/converix';

type StatusMap<K extends string> = Record<K, { label: string; tone: Tone }>;

export const syncStatus: StatusMap<SyncStatus> = {
  synced: { label: 'Synced', tone: 'ok' },
  syncing: { label: 'Syncing', tone: 'info' },
  behind: { label: 'Behind', tone: 'warn' },
  offline: { label: 'Offline', tone: 'neutral' },
};

export const flightStatus: StatusMap<FlightStatus> = {
  on_time: { label: 'On time', tone: 'ok' },
  boarding: { label: 'Boarding', tone: 'info' },
  departed: { label: 'Departed', tone: 'neutral' },
  delayed: { label: 'Delayed', tone: 'warn' },
  cancelled: { label: 'Cancelled', tone: 'critical' },
  diverted: { label: 'Diverted', tone: 'critical' },
};

export const connectivity: StatusMap<Flight['connectivity']> = {
  online: { label: 'Online', tone: 'ok' },
  limited: { label: 'Limited', tone: 'warn' },
  offline: { label: 'Offline', tone: 'neutral' },
};

export const faultSeverity: StatusMap<FaultSeverity> = {
  fix_before_departure: { label: 'Fix before departure', tone: 'critical' },
  deferrable: { label: 'Deferrable', tone: 'warn' },
  monitor: { label: 'Monitor', tone: 'neutral' },
};

export const systemHealth: StatusMap<SystemHealth> = {
  ok: { label: 'Normal', tone: 'ok' },
  degraded: { label: 'Degraded', tone: 'warn' },
  down: { label: 'Down', tone: 'critical' },
};
