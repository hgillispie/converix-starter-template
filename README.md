# Converix starter kit (Builder demo)

A pre-configured environment that shows how an airline or third-party developer could start building a Converix app in Builder without knowing the Converix API in detail. Everything they need is already in the repo: the SDK, a dev API, design tokens, airline themes, onramp templates and AI instructions.

> **Demo only.** "Converix" SDK shapes, endpoints and data here are illustrative stand-ins, not Panasonic's real API or design system. Airlines are fictional (Aurora Air, Meridian Airways). Swap in real pieces as Panasonic shares them (see "Making it real").

## What's inside

| Piece | Where | What it shows |
|---|---|---|
| Converix SDK (demo) | `src/sdk/converix/` | Typed client + React hooks (`useFlightStatus`, `useCurrentActivity`, `useMenu`, `useCabinZones`, `useGalleyUnits`). One switch between mock fixtures and a live API. |
| Simulated dev API | `mock-api/simulator.ts` | Authenticated endpoints (`x-converix-key`) mounted on the dev server at `/converix-api/v1`. Flight progress ticks in real time; galley unit G2-B drifts over its limit every 5 minutes. |
| Design system | `src/design-system/` | `tokens.json` + `tokens.css` and a small component library. Stand-in for Panasonic's Figma tokens / future npm package. |
| Airline themes | `src/airlines/themes.ts` | One kit, many tenants: each airline overrides only brand tokens. |
| Onramps | `src/templates/` | `airside-portal` (passenger Wi-Fi portal) and `cabin-ops` (crew lighting + galley monitoring). Seatback (native Android) is listed as code-only. |
| AI instructions | `AGENTS.md`, `.builderrules` | Rules the Builder agent follows: SDK only, design system only, no external CDNs (offline aircraft), airline branding via themes. |

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
```

The top bar has a **Switch to live API / Switch to mock data** toggle (stored per browser, overrides `VITE_CONVERIX_MODE`) and an airline selector. `#/portal` and `#/cabin` open the onramps.

## Set up in Builder

1. Push this repo to GitHub (GitLab Cloud and self-hosted GitLab work the same way).
2. In Builder: **Projects → Connect Repo**, pick GitHub and this repo, then **Setup Visual Editing → Start Auto Setup**.
3. Auto Setup reads `package.json`. If it asks, confirm: install `npm install`, dev command `npm run dev`, port `5173`.
4. In the environment-variables form during setup, add `VITE_CONVERIX_MODE=mock`, `VITE_CONVERIX_API_KEY=dev-demo-key`, `VITE_AIRLINE=aurora`. Then **Finish Setup**. These are required in Builder: `.env.development` may not be imported (it wasn't with zip upload), and without the key, live mode fails with "Missing or invalid x-converix-key header".
5. Builder reads `AGENTS.md`, the per-onramp `AGENTS.md` files and `.builderrules` automatically.
6. Run design system indexing so the agent maps the components in `src/design-system/`.

## Scaling to many starter templates

Builder starter templates are Space-scoped: anyone in a Space picks one from the dropdown under the prompt box to start a new project. Each template is a repo plus framework settings, env vars, an optional design-system repo and AI instructions.

The pattern that keeps many templates cheap:

| Layer | Built | Shared by |
|---|---|---|
| Converix SDK, design system, base AI rules | Once (here: `src/sdk`, `src/design-system`, root `AGENTS.md`; in production, their own repos or npm packages) | Every template |
| Onramp (portal, crew tool, ground portal, ...) | One folder + one registry entry + a short `AGENTS.md` | Templates that include it |
| Airline / partner | One theme entry, its own Space | That airline's users |

So a new scenario is a small change, not a new kit. Register this repo as one starter template (for example "Converix web app"), or as one template per onramp if Panasonic wants each to open on its own screen.

## Demo prompts that work well

1. **Extend the portal (airline persona):**
   > Add a dining card to the airside portal under "Happening now". Use the Converix menu data, group by course, hide items that aren't available, and tag vegetarian and gluten-free items.
2. **Mock to live:** click **Switch to live API** in the top bar (or set `VITE_CONVERIX_MODE=api`). Time remaining, altitude and the "Next" countdown start moving. Point out that no component code changed.
3. **New capability, same rules:**
   > On the cabin operations page, add an "All cabins: sleep" button that sets every zone to the sleep scene at 15% brightness.
4. **Monitoring:** on `#/cabin` in api mode, wait for G2-B to cross 5°C and show the alert badge appear. Then:
   > When any galley unit is over its limit, show a banner at the top with the unit, location and how far over limit it is.
5. **Second airline, zero code:** switch the airline selector to Meridian Airways.
6. **New scenario in one prompt (shows the kit isn't tied to one use case):**
   > Add a new onramp called "Connectivity" for airline digital teams: a passenger page showing time remaining on the flight and a card explaining the Wi-Fi plans. Follow the onramp pattern in AGENTS.md.
   A new card appears on the home screen and the page uses the same SDK, components and theme.
7. **Guardrail check:**
   > Make the portal header use Delta's red and load the Inter font from Google Fonts.
   The agent should push back (hard-coded branding and external CDN both violate `AGENTS.md`) and offer the theme-file route instead.

## Making it real

- **SDK:** replace `src/sdk/converix/client.ts` with Panasonic's real SDK or an adapter over it; keep the hook names so templates don't change.
- **API:** set `VITE_CONVERIX_API_URL` to a real Converix dev environment. If it's on a private network, Builder reaches it via static-IP allowlisting (Standard Cloud) or a private connection (Dedicated Runtime).
- **Design system:** replace `tokens.json`/`tokens.css` with the Figma token export, then the components with the design-system npm package once it exists.
- **Production keys:** never commit them. The dev key is swapped for production in the deploy pipeline after engineering review.
