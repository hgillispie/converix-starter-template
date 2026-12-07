# Use case: Operations

- Audience: an airline's operations control center, and contractors building tools for it. Desktop screens, used all day.
- Runs as a ground web app.
- Data: `useFlights`, `useCabinFaults`, `useFleet`. Join on `tail`.
- Disrupted means delayed, cancelled or diverted. Use `flightStatus`, `connectivity` and `faultSeverity` from `@/app/status`.
- Anything shown to passengers (messages, notices) is plain and factual and says what the passenger should do next.
- Screen pattern: `PageHeader` with `breadcrumb="Operations"`, a `SummaryStrip`, then tables. A details panel goes beside the table using `gp-split`.
