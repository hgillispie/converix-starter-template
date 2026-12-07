# Converix partner starter: instructions for AI agents

This workspace is for an airline, or a contractor working for one, building apps on Converix. The people prompting you are often airline staff or contractors, not Converix experts. They don't know the Converix APIs, and they shouldn't need to: the SDK, design system and rules here cover that. Keep every change inside these patterns so it arrives as a clean pull request the Converix platform team can review.

## Start from a use case
- This starter covers several use cases, each in its own folder under `src/use-cases/` with its own `AGENTS.md`: `operations`, `cabin-systems`, `crew-maintenance`.
- Before building, work out which use case the request belongs to, and follow that folder's `AGENTS.md` as well as this file. If the first prompt doesn't make it clear, ask which use case it is, listing them.
- New screens go in that use case's folder and get one entry in its `screens` list in `src/use-cases/registry.tsx`. Only add a new use case (copy `src/use-cases/_template`) when none of the existing ones fits, and say so.

## Data: only through the Converix SDK
- Import data hooks and types from `@/sdk/converix`: `useFleet`, `useFlights`, `useCabinFaults`, `useCabinReports`, plus `useConverix()` for the workspace's airline.
- The SDK calls the Converix API at `VITE_CONVERIX_API_URL` for the airline in `VITE_CONVERIX_AIRLINE`. Never hard-code URLs, keys, airline IDs, tail numbers, flights or counts, and never call `fetch` in a screen.
- Wrap every query in `<QueryView query={...}>` from `@/app/QueryView`.
- Format with the SDK helpers: `formatAgo`, `formatDate`, `formatShortDate`, `formatSize`, `formatDuration`.
- If a feature needs a call the SDK doesn't have, add it to the SDK: a method on both clients in `client.ts` (HTTP and sample data), a hook in `hooks.ts`, types in `types.ts`. Mark the endpoint with `// TODO(converix-api): METHOD /path`.
- `sandbox-api/` stands in for the Converix sandbox, which the platform team owns. Read it to learn which endpoints exist and what they return. Don't edit it; if an endpoint is missing, say so.

## UI: only from the design system
- Build every screen from `@/design-system`: `Page`, `PageHeader`, `Panel`, `SummaryStrip`, `DataTable`, `CellStack`, `StatusTag`, `Button`, `Toolbar`, `SearchInput`, `Select`, `Tabs`, `Progress`, `DescriptionList`, `AttentionList`, `EmptyState`, `TextArea`, `Notice`.
- Word and color statuses with the maps in `@/app/status`. Add new statuses there, not inline.
- Style only with the `--gp-*` variables in `src/design-system/tokens.css`. No raw hex values, no new fonts, no CSS frameworks, no icon libraries, nothing loaded from external URLs (some apps run on the aircraft, offline).
- Screen pattern: `PageHeader` (breadcrumb = the use case), an optional `SummaryStrip`, then `Panel`s with tables or lists. A details panel goes beside a table in a `gp-split` layout.
- Copy: sentence case, plain verbs, no exclamation marks. Buttons say exactly what they do.

## Out of scope
- Seatback IFE apps are native Android and need a separate template. If asked, say so and offer a web view of the same data.
- Panasonic's internal ground-portal tools are not part of this workspace.
- TypeScript strict mode. Run `npm run typecheck` before finishing.
