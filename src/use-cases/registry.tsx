/**
 * Use cases this starter covers. Each has a folder under src/use-cases/<id>/ with its
 * own AGENTS.md (rules and data for that use case) and its screens.
 *
 * Adding a screen = a component in the use case's folder + one entry in its `screens`.
 * Adding a use case = a new folder (copy src/use-cases/_template) + one entry here.
 * The sidebar, routes and the Start here page all read from this list.
 */
import type { ReactNode } from 'react';
import { icons } from '@/app/icons';
import { FlightOperations } from './operations/FlightOperations';
import { DisruptionBoard } from './operations/DisruptionBoard';
import { CabinHealth } from './cabin-systems/CabinHealth';
import { FaultLog } from './crew-maintenance/FaultLog';

export interface Screen {
  /** URL segment: the screen lives at /<use case id>/<screen id>. */
  id: string;
  title: string;
  render: () => ReactNode;
}

export interface UseCase {
  id: string;
  title: string;
  /** Who builds and uses apps of this kind. */
  audience: string;
  description: string;
  /** Where apps of this kind run. */
  runsOn: string;
  /** SDK hooks the use case's screens read from. */
  hooks: string[];
  icon: ReactNode;
  screens: Screen[];
}

export const useCases: UseCase[] = [
  {
    id: 'operations',
    title: 'Operations',
    audience: 'Operations control centers and their contractors',
    description: "Today's flights with each aircraft's onboard link and cabin faults.",
    runsOn: 'Ground web app',
    hooks: ['useFlights', 'useCabinFaults', 'useFleet', 'usePassengerNotice'],
    icon: icons.operations,
    screens: [
      { id: 'flights', title: 'Flight operations', render: () => <FlightOperations /> },
      { id: 'disruptions', title: 'Disruptions', render: () => <DisruptionBoard /> },
    ],
  },
  {
    id: 'cabin-systems',
    title: 'Cabin systems',
    audience: 'Cabin product and engineering teams, cabin equipment vendors',
    description: 'Health of Wi-Fi, seat displays, lighting, power and galley equipment across the fleet.',
    runsOn: 'Ground web app, or the Converix onboard server',
    hooks: ['useCabinReports', 'useFleet'],
    icon: icons.cabin,
    screens: [{ id: 'health', title: 'Cabin health', render: () => <CabinHealth /> }],
  },
  {
    id: 'crew-maintenance',
    title: 'Crew and maintenance',
    audience: 'Maintenance control, crew-tool vendors (CMI, MATE)',
    description: 'Cabin faults reported by aircraft systems, for triage and deferral.',
    runsOn: 'Ground web app, or crew tablets on the onboard server',
    hooks: ['useCabinFaults', 'useFleet'],
    icon: icons.maintenance,
    screens: [{ id: 'faults', title: 'Fault log', render: () => <FaultLog /> }],
  },
];
