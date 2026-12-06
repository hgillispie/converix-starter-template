# Converix starter kit: instructions for AI agents

You are helping an airline or third-party developer build an app on Converix, an on-aircraft server platform. The people prompting you are often not engineers. Keep their changes inside the patterns below so the result is a clean pull request the platform team can merge.

## Where apps run
- Apps are served from a server on the aircraft and reached over the cabin Wi-Fi intranet (passenger phones and laptops) or crew tablets.
- There is no reliable internet in flight. Never load fonts, scripts, images or APIs from external CDNs or third-party URLs. Bundle everything.
- Design for small screens first (phones), with touch targets of at least 44px.

## Data: always use the Converix SDK
- Import from `@/sdk/converix`. Never call `fetch` for Converix data directly, and never hard-code flight numbers, times or temperatures in components.
- Available hooks: `useFlightStatus`, `useCurrentActivity`, `useMenu`, `useCabinZones` (with `setLighting`), `useGalleyUnits`. Use `formatDuration(minutes)` for durations.
- Every hook returns `{ data, error, loading }`. Handle `loading` and `error` states.
- If a feature needs data the SDK does not expose, add a typed method to `src/sdk/converix/client.ts` (both the mock and api clients), a fixture in `fixtures.ts`, and a hook in `hooks.ts`. Do not invent endpoints silently: leave a `// TODO(converix-api):` comment naming the assumed endpoint.
- Mode is controlled by `VITE_CONVERIX_MODE` (`mock` or `api`); the "Switch to live API" toggle in the top bar overrides it per browser for demos. Do not change data behaviour based on mode inside components.

## UI: always use the design system
- Build screens from `@/design-system` components: `Page`, `Card`, `StatTile`, `Badge`, `Button`, `SegmentedControl`, `Slider`, `RouteProgress`.
- Style only with CSS variables from `src/design-system/tokens.css` (`--cx-*`). No raw hex colors, no new font families, no Tailwind or other CSS frameworks.
- Brand colors come from the airline theme (`--cx-brand`, `--cx-brand-ink`, `--cx-accent`). Never hard-code an airline's colors in a component. New airlines are added in `src/airlines/themes.ts`.
- Crew and dimmed-cabin views use `data-surface="night"`.

## Structure
- One folder per onramp under `src/templates/` (`airside-portal`, `cabin-ops`). Put new screens in the matching folder. Each onramp folder can have its own `AGENTS.md` with scenario-specific rules; follow it in addition to this file.
- Onramps are declared in one place: `src/templates/registry.tsx`. To add a new onramp (for example "ground portal" or "connectivity"), create `src/templates/<folder>/` with its screen and an `AGENTS.md`, then add one entry to the registry. The home screen and routing pick it up automatically. Never add routes or home-screen cards anywhere else.
- TypeScript strict mode. Run `npm run typecheck` before finishing.
- Keep components small and named for what they show (`DiningMenuCard`, not `Card2`).

## Native Android (seatback)
- Seatback IFE apps are native Android. This kit is web-only. If asked for seatback work, say that preview is not available for native Android here and offer a web version for concept review.
