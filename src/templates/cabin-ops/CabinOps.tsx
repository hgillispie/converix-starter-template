/**
 * Onramp 2: Cabin operations (crew tablet / web tool on the Converix server).
 * Shows control (lighting scenes per zone) and monitoring (galley temperatures)
 * against Converix cabin-system APIs. Renders on the "night" surface.
 */
import { Badge, Card, Page, SegmentedControl, Slider, StatTile, type BadgeTone } from '@/design-system';
import { useCabinZones, useGalleyUnits, type LightingScene, type UnitStatus } from '@/sdk/converix';

const SCENES: readonly LightingScene[] = ['boarding', 'dinner', 'sleep', 'sunrise', 'cleaning'];
const statusTone: Record<UnitStatus, BadgeTone> = { ok: 'ok', watch: 'watch', alert: 'alert' };
const statusLabel: Record<UnitStatus, string> = { ok: 'Normal', watch: 'Watch', alert: 'Over limit' };

export function CabinOps() {
  const zones = useCabinZones();
  const galley = useGalleyUnits();
  const alerts = galley.data?.filter((u) => u.status === 'alert') ?? [];

  return (
    <div data-surface="night" className="cx-surface">
      <Page>
        <section className="cx-row">
          <div>
            <p className="cx-eyebrow">Crew tools</p>
            <h1 className="cx-title">Cabin operations</h1>
          </div>
          <span className="cx-spacer" />
          {alerts.length > 0 ? (
            <Badge tone="alert">{alerts.length} galley alert{alerts.length > 1 ? 's' : ''}</Badge>
          ) : (
            <Badge tone="ok">All systems normal</Badge>
          )}
        </section>

        <Card eyebrow="Cabin systems" title="Lighting">
          {zones.error && <Badge tone="alert">{zones.error.message}</Badge>}
          <ul className="cx-list">
            {zones.data?.map((z) => (
              <li key={z.id} style={{ flexWrap: 'wrap' }}>
                <div style={{ minWidth: 170 }}>
                  <strong>{z.name}</strong>
                  <div className="cx-muted cx-mono" style={{ fontSize: 'var(--cx-text-xs)' }}>{z.brightness}% brightness</div>
                </div>
                <SegmentedControl label={`${z.name} lighting scene`} options={SCENES} value={z.scene} onChange={(scene) => zones.setLighting(z.id, { scene })} />
                <div style={{ flex: '1 1 160px', minWidth: 140 }}>
                  <Slider label={`${z.name} brightness`} value={z.brightness} onChange={(brightness) => zones.setLighting(z.id, { brightness })} />
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card eyebrow="Galley" title="Refrigeration">
          {galley.error && <Badge tone="alert">{galley.error.message}</Badge>}
          <div className="cx-grid">
            {galley.data?.map((u) => (
              <div
                key={u.id}
                className="cx-card"
                style={{
                  padding: 'var(--cx-space-4)',
                  borderColor: u.status === 'alert' ? 'var(--cx-alert)' : undefined,
                  background: 'var(--cx-sunken)',
                  boxShadow: 'none',
                }}
              >
                <div className="cx-row" style={{ marginBottom: 'var(--cx-space-3)' }}>
                  <strong className="cx-mono">{u.id}</strong>
                  <span className="cx-spacer" />
                  <Badge tone={statusTone[u.status]}>{statusLabel[u.status]}</Badge>
                </div>
                <StatTile
                  label={`${u.location} · ${u.kind}`}
                  value={u.tempC.toFixed(1)}
                  unit="°C"
                  hint={`Target ${u.targetC}°C, limit ${u.maxC}°C`}
                />
              </div>
            ))}
          </div>
        </Card>
      </Page>
    </div>
  );
}
