# Use case: Cabin systems

- Audience: cabin product and engineering teams, and cabin equipment vendors (Wi-Fi, seat displays, lighting, galley equipment).
- Runs as a ground web app, or on the Converix onboard server. Code must work offline on the aircraft: no external fonts, scripts, images or APIs.
- Data: `useCabinReports` (one report per reporting aircraft) and `useFleet`. Health wording and color come from `systemHealth` in `@/app/status`.
- This template monitors and reports. Changing cabin equipment settings (lighting scenes, temperatures) needs a control API the Converix platform team must approve: ask before adding one, and mark it with `// TODO(converix-api)`.
- Show temperatures with their limit ("G2-B at 6.1°C, limit 5°C"), never a number on its own.
