# Adding a screen or a use case

**A new screen in an existing use case** (most work):

1. Add a component to that use case's folder, named for what it shows (for example `operations/DisruptionBoard.tsx`). `ScreenTemplate.tsx` is a starting point.
2. Add one entry to that use case's `screens` in `src/use-cases/registry.tsx`. The sidebar, the route `/<use case>/<screen>` and Start here pick it up.

**A new use case** (only when no existing one fits):

1. Copy this folder to `src/use-cases/<id>/` and fill in `AGENTS.md`: who it's for, where it runs, which SDK hooks it reads, and its own rules.
2. Add one entry to `useCases` in `src/use-cases/registry.tsx`.

Screens read data only through `@/sdk/converix` and build UI only from `@/design-system`. See the root `AGENTS.md`.
