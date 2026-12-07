# Starter templates for Converix partners

**Start with one partner template, organized by use case. Split it by use case when the use cases need different things. Never split it by airline.**

## Why not one template per airline

Airline differences are configuration, not code: which airline the workspace builds for, its sandbox key, which people have access. Those live in each airline's Builder workspace (environment variables and members). Copying templates per airline means every SDK or design-system update has to be repeated for every airline.

## Why one template first

This template holds several use cases, each in its own folder with its own rules. A partner says which use case they're building for in their first prompt ("In Cabin systems, add…"), and Builder works only inside that folder's rules and data. One template is one thing to keep up to date, and every partner starts from the same place.

## When to split into another template

Split a use case into its own template when it needs something the others don't:

| Reason to split | Example |
|---|---|
| A different runtime | A passenger Wi-Fi portal app that runs only on the aircraft, phone-first and offline |
| A different language or stack | Seatback IFE apps, which are native Android |
| A different SDK surface with its own access rules | A cabin-control app that changes equipment settings, not just reads them |
| A different audience that shouldn't see the rest | A vendor who should only ever see one use case |

Each new template still imports the same SDK and design system packages and inherits the same base rules, so a split costs a few hundred lines, not a new kit.

## In Builder

- Each airline (or partner) gets its own workspace, with this template registered and its own airline ID and sandbox key set.
- Updating the SDK or design system package updates every template and every airline at once.
- Open question for Builder: copying a template set into each new airline workspace in one step.
