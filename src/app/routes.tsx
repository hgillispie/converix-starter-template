import type { ReactNode } from 'react';
import { useCases } from '@/use-cases/registry';
import { StartHere } from './StartHere';
import { matchPath } from './router';

/** Resolves a path to a screen: "/" is Start here, "/<use case>/<screen>" comes from the registry. */
export function resolveRoute(pathname: string): ReactNode | null {
  if (pathname === '/') return <StartHere />;
  const m = matchPath('/:useCase/:screen', pathname);
  if (!m) return null;
  const screen = useCases.find((u) => u.id === m.useCase)?.screens.find((s) => s.id === m.screen);
  return screen ? screen.render() : null;
}

export const screenPath = (useCaseId: string, screenId: string) => `/${useCaseId}/${screenId}`;
