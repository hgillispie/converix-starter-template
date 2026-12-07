# Module: Flight operations

- Audience: an airline's operations control center and maintenance controllers, on desktop screens.
- Data: `useFlights` and `useCabinFaults` from `@/sdk/converix`. Join on `tail`.
- Disrupted means delayed, cancelled or diverted. Use the `flightStatus` and `faultSeverity` maps from `@/portal/status` for wording and color.
- Keep the summary strip at the top and tables below it. New views go in this folder as their own components.
