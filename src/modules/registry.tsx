/**
 * Airline modules: features built by airlines, their partners or contractors on top of
 * the ground portal, using the same design system and Converix SDK as the core pages.
 *
 * Adding a module = one folder under src/modules/<id>/ (copy src/modules/_template)
 * plus one entry here. Navigation and routing read from this list; nothing else changes.
 */
import type { ReactNode } from 'react';
import { icons } from '@/portal/icons';
import { FlightOperations } from './flight-ops/FlightOperations';
import { DisruptionBoard } from './disruptions/DisruptionBoard';

export interface PortalModule {
  /** URL segment: the module lives at /modules/<id>. */
  id: string;
  title: string;
  /** Who builds and maintains the module, shown in the module's header. */
  maintainer: string;
  description: string;
  icon: ReactNode;
  render: () => ReactNode;
}

export const modules: PortalModule[] = [
  {
    id: 'flight-ops',
    title: 'Flight operations',
    maintainer: 'Airline operations team',
    description: "Today's flights with each aircraft's connectivity and open cabin faults, for the operations control center.",
    icon: icons.operations,
    render: () => <FlightOperations />,
  },
  {
    id: 'disruptions',
    title: 'Disruptions',
    maintainer: 'Airline operations team',
    description: 'Delayed, cancelled and diverted flights ranked by connections at risk, with messaging to passengers on board.',
    icon: icons.disruption,
    render: () => <DisruptionBoard />,
  },
];
