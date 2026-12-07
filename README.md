# Ground portal starter template

A starter template for building on the Converix ground portal, the web portal airlines use to manage their fleet, content and deployments. It's set up so that a designer, a product manager or an airline's contractor can prompt in Builder and get code that already follows the platform's design system, SDK and conventions, ready for a pull request.

> Demo build: the Converix SDK shapes and sample data are illustrative stand-ins, and the airlines (Aurora Air, Meridian Airways) are fictional. In a pilot they're replaced by the real SDK, a dev API and the ground-portal design system package.

## What's inside

| Layer | Where | Owned by |
|---|---|---|
| Design system | `src/design-system/` (tokens + components) | Platform design team. Stand-in for the ground-portal Figma library published as a package. |
| Converix SDK | `src/sdk/converix/` (typed client, React hooks, formatters) | Platform engineering. Serves bundled sample data until `VITE_CONVERIX_API_URL` points at an API. |
| AI rules | `AGENTS.md`, `.builderrules`, one `AGENTS.md` per module | Platform team. Builder follows them on every prompt. |
| Core portal pages | `src/portal/pages/` (Overview, Fleet, Content, Deployments) | Panasonic product and design teams. |
| Airline modules | `src/modules/` (Flight operations, plus `_template`) | Airlines, partners and contractors. |

## Run it

```bash
npm install
npm run dev    # http://localhost:5173
```

No environment variables are needed. To use a real API, set `VITE_CONVERIX_API_URL` and `VITE_CONVERIX_API_KEY`.

## Set up in Builder

1. Connect this GitHub repo as a project (Projects, Connect Repo). Auto Setup reads `package.json`: install `npm install`, dev `npm run dev`, port `5173`.
2. Builder reads `AGENTS.md` and `.builderrules`. Run design system indexing on `src/design-system/`.
3. Register the project as a Space starter template so new projects start from it.

## Starter templates

See [STARTER_TEMPLATES.md](STARTER_TEMPLATES.md) for how one set of shared layers becomes a catalog of scenario templates.

## Demo material

- `docs/prd/deployment-approvals.md`: the PRD used for the internal-team demo prompt.
- `docs/legacy/content-load-manager.png`: a legacy desktop screen used for the refactor demo prompt.
- Branches `demo/1-deployment-approvals`, `demo/2-disruptions-module` and `demo/3-legacy-refactor` hold the finished result of each demo prompt.
