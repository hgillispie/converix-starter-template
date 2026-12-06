# Onramp: cabin operations (crew)

- Audience: cabin crew on tablets, often in a dimmed cabin. Always render on `data-surface="night"`.
- Typical additions: cabin system controls (lighting, temperature), galley monitoring, alerts, service checklists.
- Any control that changes aircraft state goes through an SDK method (for example `setLighting`). Show the result from the refreshed data, not optimistic local state.
- Alerts use `Badge tone="alert"` and must say which unit, where, and by how much it is out of range.
