# Ground portal starter: instructions for AI agents

This repo is a starter template for building on the Converix ground portal: the web portal airlines use to manage their fleet, content and deployments. Two kinds of people build here:

- **Platform teams** extend the core portal pages in `src/portal/pages/`.
- **Airlines, partners and contractors** build airline modules in `src/modules/`.

Many people prompting you are designers, product managers or airline staff, not front-end engineers. Keep every change inside the patterns below so it arrives as a clean pull request the platform team can merge without rework.

## Data: only through the Converix SDK
- Import data hooks and types from `@/sdk/converix`: `useFleet`, `useContent`, `useDeployments`, `useDeployment(id)`, `useFlights`, `useCabinFaults`, plus `useConverix()` for the current airline.
- Never call `fetch` in a page or module, and never hard-code tail numbers, flights, dates or counts.
- Wrap every query in `<QueryView query={...}>` from `@/portal/QueryView` so loading and error states are handled the same way everywhere.
- Format with the SDK helpers: `formatAgo`, `formatDate`, `formatShortDate`, `formatSize`, `formatDuration`.
- If a feature needs data the SDK doesn't expose, add it to the SDK: a type in `types.ts`, a method on both clients in `client.ts`, sample records in `sample-data.ts`, and a hook in `hooks.ts`. Mark the assumed endpoint with `// TODO(converix-api): GET /path` so the platform team can confirm it.

## UI: only from the design system
- Build every screen from `@/design-system`: `Page`, `PageHeader`, `Panel`, `SummaryStrip`, `DataTable`, `CellStack`, `StatusTag`, `Button`, `Toolbar`, `SearchInput`, `Select`, `Tabs`, `Progress`, `FleetStrip`, `DescriptionList`, `AttentionList`, `EmptyState`.
- Word and color statuses with the maps in `@/portal/status` (`deploymentStatus`, `syncStatus`, `flightStatus`, ...). Add new statuses there, not inline.
- Style only with the `--gp-*` variables in `src/design-system/tokens.css`. No raw hex values, no new fonts, no Tailwind or other CSS frameworks, no icon libraries (add icons to `src/portal/icons.tsx`).
- Layout pattern for every page: `PageHeader`, then an optional `SummaryStrip`, then `Panel`s holding tables or lists. Tables are the main element; avoid decorative cards, gradients and large hero numbers.
- Copy: sentence case, plain verbs, no exclamation marks. Buttons say exactly what they do ("Approve", "Retry failed aircraft").

## Structure
- Core pages: `src/portal/pages/`, registered in `src/portal/routes.tsx`.
- Airline modules: one folder per module in `src/modules/<id>/`, each with its own `AGENTS.md`; register it in `src/modules/registry.tsx`. The sidebar and `/modules/<id>` route come from the registry. To start a module, copy `src/modules/_template/`.
- Links use `Link` and `navigate` from `@/portal/router`.
- TypeScript strict mode. Run `npm run typecheck` before finishing.
- Name components for what they show (`ApprovalQueue`, not `Panel2`).

## Native apps
- Seatback IFE apps are native Android and are out of scope for this template. If asked for seatback work, say so and offer a web view of the same data for review.
