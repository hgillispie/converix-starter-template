# Converix partner starter

The starting point an airline, or a contractor working for one, gets when they build on Converix. It already knows the Converix SDK, the shared design system and the rules for each kind of app, so a partner can describe what they want and get code ready for review, without learning the Converix APIs first.

> Demo build: SDK shapes, the sandbox and its data are illustrative stand-ins, and the airlines are fictional. In a pilot they're replaced by the published Converix SDK, the real Converix sandbox and the design system package.

## What's inside

| Layer | Where | Owned by |
|---|---|---|
| Converix SDK | `src/sdk/converix/` | Converix platform team |
| Design system | `src/design-system/` | Converix design team |
| Base rules | `AGENTS.md`, `.builderrules` | Converix platform team |
| Use cases | `src/use-cases/<id>/`, each with an example screen and its own `AGENTS.md` | Converix platform team; partners add screens |
| Sandbox | `sandbox-api/` (stand-in for the Converix sandbox) | Converix platform team |

Use cases today: **Operations** (flight operations), **Cabin systems** (cabin health across the fleet), **Crew and maintenance** (fault log). Partners say which one they're building for in their first prompt.

## Run it

```bash
npm install
npm run dev    # app and Converix sandbox on http://localhost:5173
```

## How it connects to data

The SDK calls the Converix API at `VITE_CONVERIX_API_URL` with `VITE_CONVERIX_API_KEY`, for the airline in `VITE_CONVERIX_AIRLINE`. In this repo the URL points at `sandbox-api/`, which runs inside the same dev server. In a real partner workspace it points at the Converix sandbox, and each airline's workspace sets its own airline and key. The code is identical for every airline.

## Set up in Builder

1. Connect this repo as a project: install `npm install`, dev `npm run dev`, port `5173`.
2. In Project Settings, Environment Variables, add the four values from `.env.development`. Mark the key as secret.
3. Register the project as a starter template in each partner workspace.

See [STARTER_TEMPLATES.md](STARTER_TEMPLATES.md) for how this grows to more use cases and airlines.
