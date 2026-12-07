# New airline module

Copy this folder to `src/modules/<module-id>/`, then:

1. Rename `ModuleTemplate.tsx` and its component to what the module shows (for example `DisruptionBoard`).
2. Fill in `AGENTS.md`: who uses the module, which SDK hooks it reads, and any rules specific to it.
3. Add one entry to `src/modules/registry.tsx`. The sidebar and the `/modules/<module-id>` route pick it up automatically.

Modules read data only through `@/sdk/converix` and build UI only from `@/design-system`. See the root `AGENTS.md`.
