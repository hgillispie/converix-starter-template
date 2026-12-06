/**
 * Onramp 1: Airside Wi-Fi portal (passenger phone/laptop on the aircraft intranet).
 *
 * Deliberately a starting point, not a finished product. Airlines extend it by
 * prompting in Builder, e.g. "Add a dining menu card using useMenu()".
 */
import { Badge, Card, Page, RouteProgress, StatTile } from '@/design-system';
import { formatDuration, useCurrentActivity, useFlightStatus } from '@/sdk/converix';
import type { AirlineTheme } from '@/airlines/themes';

export function WelcomePortal({ airline }: { airline: AirlineTheme }) {
  const flight = useFlightStatus();
  const activity = useCurrentActivity();
  const f = flight.data;

  return (
    <Page>
      <section className="cx-stack" style={{ gap: 'var(--cx-space-2)' }}>
        <p className="cx-eyebrow">{airline.tagline}</p>
        <h1 className="cx-title">
          {f ? `${f.origin.city} to ${f.destination.city}` : 'Loading your flight'}
        </h1>
        {f && (
          <div className="cx-row">
            <Badge tone="info">{f.phase === 'descent' ? 'Descending' : 'Cruising'}</Badge>
            <span className="cx-muted cx-mono">{f.flightNumber}</span>
          </div>
        )}
      </section>

      {flight.error && (
        <Card>
          <Badge tone="alert">Flight data unavailable</Badge>
          <p className="cx-muted">{flight.error.message}</p>
        </Card>
      )}

      {f && (
        <Card>
          <div className="cx-stack" style={{ gap: 'var(--cx-space-5)' }}>
            <div>
              <p className="cx-eyebrow">Time to {f.destination.city}</p>
              <p className="cx-display">{formatDuration(f.minutesRemaining)}</p>
              <p className="cx-muted" style={{ margin: 0 }}>
                Local time in {f.destination.city}: <span className="cx-mono">{f.destination.localTime}</span>
              </p>
            </div>
            <RouteProgress
              fromCode={f.origin.code}
              fromLabel={f.origin.city}
              toCode={f.destination.code}
              toLabel={f.destination.city}
              progress={f.progress}
            />
            <div className="cx-grid">
              <StatTile label="Altitude" value={f.altitudeFt.toLocaleString()} unit="ft" />
              <StatTile label="Ground speed" value={f.groundSpeedKts} unit="kts" />
              <StatTile label="Outside" value={f.outsideTempC} unit="°C" />
            </div>
          </div>
        </Card>
      )}

      {activity.data && (
        <Card eyebrow="Happening now" title={activity.data.label}>
          <p className="cx-muted" style={{ marginTop: 0 }}>{activity.data.detail}</p>
          <div className="cx-row">
            <Badge tone="info" plain>Next</Badge>
            <span>
              {activity.data.next.label} in <strong>{formatDuration(activity.data.next.inMinutes)}</strong>
            </span>
          </div>
        </Card>
      )}
    </Page>
  );
}
