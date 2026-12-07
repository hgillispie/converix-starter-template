# Module: Disruptions

- Audience: an airline's operations control center during irregular operations, on desktop screens.
- Data: `useFlights` and `useCabinFaults`; `usePassengerNotice` sends messages to passengers on board.
- Disrupted means delayed, cancelled or diverted. Rank by `connectionsAtRisk`, highest first.
- Passenger messages are plain, factual and say what the passenger should do next. No marketing language.
