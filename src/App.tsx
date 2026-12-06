import { useEffect, useState } from 'react';
import { Badge, Card, Page } from '@/design-system';
import { setModeOverride, useConverix } from '@/sdk/converix';
import { airlines, applyAirlineTheme, getAirline } from '@/airlines/themes';
import { findOnramp, onramps } from '@/templates/registry';

/** "#/cabin", "#/cabin&reload=123" and "#cabin?x=1" all resolve to "cabin" (preview tools append params to the hash). */
function readRoute(): string {
  return window.location.hash.replace(/^#\/?/, '').split(/[?&/]/)[0];
}

export default function App() {
  const client = useConverix();
  const [route, setRoute] = useState(readRoute);
  const [airlineId, setAirlineId] = useState(() => new URLSearchParams(window.location.search).get('airline') ?? import.meta.env.VITE_AIRLINE ?? 'aurora');
  const airline = getAirline(airlineId);
  const active = findOnramp(route);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => applyAirlineTheme(airline), [airline]);

  return (
    <>
      <div className="cx-modebar">
        <div className="cx-modebar__inner">
          <strong>Converix starter kit</strong>
          <span>Data: {client.mode === 'api' ? 'live dev API' : 'mock fixtures'}</span>
          <button
            type="button"
            className="cx-modebar__toggle"
            onClick={() => setModeOverride(client.mode === 'api' ? 'mock' : 'api')}
          >
            {client.mode === 'api' ? 'Switch to mock data' : 'Switch to live API'}
          </button>
          <span className="cx-spacer" />
          <label>
            Airline{' '}
            <select value={airline.id} onChange={(e) => setAirlineId(e.target.value)} aria-label="Airline theme">
              {Object.values(airlines).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <a href="#/">All onramps</a>
        </div>
      </div>

      <header className="cx-header">
        <div className="cx-header__inner">
          <div className="cx-header__mark">{airline.shortCode}</div>
          <div>
            <div className="cx-header__name">{airline.name}</div>
            <div className="cx-header__sub">Powered by Converix</div>
          </div>
          <span className="cx-spacer" />
          <Badge tone="brand" plain>
            {client.mode === 'api' ? 'Live' : 'Mock'}
          </Badge>
        </div>
      </header>

      {active?.render ? (
        active.render({ airline })
      ) : (
        <Page>
          <section className="cx-stack" style={{ gap: 'var(--cx-space-2)' }}>
            <p className="cx-eyebrow">Start building</p>
            <h1 className="cx-title">Choose an onramp</h1>
            <p className="cx-muted" style={{ margin: 0, maxWidth: 620 }}>
              Each onramp comes pre-wired to the Converix SDK, design tokens and your airline theme. Pick one, then describe what you want to build.
            </p>
          </section>
          <div className="cx-grid">
            {onramps.map((o) => {
              const live = o.kind === 'web';
              return (
                <Card key={o.id} eyebrow={o.audience} title={o.title}>
                  <p className="cx-muted" style={{ marginTop: 0 }}>{o.description}</p>
                  <div className="cx-row">
                    <Badge tone={live ? 'ok' : 'watch'}>{live ? 'Web · live preview' : 'Code only'}</Badge>
                    <span className="cx-spacer" />
                    {live && (
                      <a className="cx-btn cx-btn--primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }} href={`#/${o.id}`}>
                        Open
                      </a>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </Page>
      )}
    </>
  );
}
