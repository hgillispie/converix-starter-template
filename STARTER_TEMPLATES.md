# Starter templates: one set of layers, many templates

Converix will need many starting points: different app types, different APIs, different audiences. Building each as its own kit doesn't scale. Instead, the expensive parts are built once and every template is a thin layer on top.

## The layers

| Layer | What it contains | Built | Changes when |
|---|---|---|---|
| Design system | Tokens and components from the ground-portal Figma library, published as a package | Once | The design team publishes a new version |
| Converix SDK | Typed client and hooks for each API surface (fleet, content, deployments, flight ops, cabin systems) | Once, one module per API surface | An API is added or changes |
| Base AI rules | Root `AGENTS.md`: use the SDK, use the design system, page patterns, copy rules | Once | Conventions change |
| Scenario | A shell, one or two example screens, the SDK modules it needs, and its own `AGENTS.md` | Per template, usually a few hundred lines | A new kind of app is opened up |
| Tenant | An airline's Space, with the templates enabled for it and its own users | Per airline or partner | An airline joins the programme |

A new template is the scenario layer only. It imports the shared design system and SDK and inherits the base rules.

## Example catalog

| Template | For | Starts with | SDK modules |
|---|---|---|---|
| Ground portal page | Panasonic product and design teams | The full portal (this repo) | All |
| Airline module | Airlines, partners and contractors | Portal shell plus `src/modules/_template` | Fleet, flights, cabin faults |
| Crew and maintenance tool | Crew-tool teams and vendors (CMI, MATE moving to web) | Tablet layout, fault list | Cabin systems, faults |
| Cabin systems app | Converix developers | Converix app shell | Cabin systems |
| Legacy refactor | Platform teams modernising old tools | Empty page in the portal, refactor rules in `AGENTS.md` | As needed |

## In Builder

- A starter template is registered per Space from a project, and appears in the dropdown under the prompt box.
- Each airline or partner Space enables only the templates relevant to it, so a contractor sees "Airline module" and not internal tools.
- Updating the design system or SDK package updates every template that depends on it; templates don't copy them.
