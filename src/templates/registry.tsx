/**
 * Onramp registry: the one place onramps are declared.
 *
 * Every onramp shares the same SDK, design system, airline themes and AI rules.
 * Adding a scenario = one folder under src/templates/<id>/ + one entry here.
 * The home screen and routing read from this list, nothing else changes.
 */
import type { ReactNode } from 'react';
import type { AirlineTheme } from '@/airlines/themes';
import { WelcomePortal } from './airside-portal/WelcomePortal';
import { CabinOps } from './cabin-ops/CabinOps';

export interface Onramp {
  /** URL hash route, e.g. #/portal. */
  id: string;
  title: string;
  audience: string;
  description: string;
  /** "web" onramps render a live preview; "code-only" ones are listed but generate code without preview. */
  kind: 'web' | 'code-only';
  render?: (ctx: { airline: AirlineTheme }) => ReactNode;
}

export const onramps: Onramp[] = [
  {
    id: 'portal',
    title: 'Airside Wi-Fi portal',
    audience: 'Airline digital teams',
    description: 'Passenger web portal served from the aircraft intranet. Starts with flight progress and what is happening now.',
    kind: 'web',
    render: ({ airline }) => <WelcomePortal airline={airline} />,
  },
  {
    id: 'cabin',
    title: 'Cabin operations',
    audience: 'Airlines, crew-tool vendors',
    description: 'Crew-facing web tool for cabin lighting control and galley temperature monitoring.',
    kind: 'web',
    render: () => <CabinOps />,
  },
  {
    id: 'seatback',
    title: 'Seatback app (native Android)',
    audience: 'IFE developers',
    description: 'Same SDK concepts, Android project. Code generation works; there is no visual Android emulator, so no live preview.',
    kind: 'code-only',
  },
];

export function findOnramp(id: string): Onramp | undefined {
  return onramps.find((o) => o.id === id && o.render);
}
