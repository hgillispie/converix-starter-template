# Use case: Crew and maintenance

- Audience: maintenance control and crew-tool vendors (CMI, MATE moving to web). Desktop for maintenance control; tablets for crew.
- Runs as a ground web app, or on crew tablets connected to the Converix onboard server. Code must work offline on the aircraft.
- Data: `useCabinFaults` and `useFleet`. Severity wording and color come from `faultSeverity` in `@/app/status`. Sort the most urgent first.
- Touch targets on crew screens are at least 44px. Keep screens readable in a dimmed cabin.
- Seatback apps themselves are native Android and out of scope here.
