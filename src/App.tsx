import { useEffect, useState } from 'react';
import { Badge, Card, Page } from '@/design-system';
import { useConverix } from '@/sdk/converix';
import { airlines, applyAirlineTheme, getAirline } from '@/airlines/themes';
import { WelcomePortal } from '@/templates/airside-portal/WelcomePortal';
import { CabinOps } from '@/templates/cabin-ops/CabinOps';

type Route = 'home' | 'portal' | 'cabin';

const ONRAMPS: Array<{ id: Route | 'seatback'; title: string; audience: string; body: string; badge: string }> = [
  {
    id: 'portal',
    title: 'Airside Wi-Fi portal',
    audience: 'Airline digital teams',
    body: 'Passenger web portal served from the aircraft intranet. Starts with flight progress and what is happening now.',
    badge: 'Web · live preview',
  },
  {
    id: 'cabin',
    title: 'Cabin operations',
    audience: 'Airlines, crew-tool vendors',
    body: 'Crew-facing web tool for cabin lighting control and galley temperature monitoring.',
    badge: 'Web · live preview',
  },
  {
    id: 'seatback',
    title: 'Seatback app (native Android)',
    audience: 'IFE developers',
    body: 'Same SDK concepts, Android project. Code generation works; there is no visual Android emulator, so no live preview.',
    badge: 'Code only',
  },
];

function readRoute(): Route {
  const h = window.location.hash.replace('#/', '');
  return h === 'portal' || h === 'cabin' ? h : 'home';
}

export default function App() {
  const client = useConverix();
  const [route, setRoute] = useState<Route>(readRoute);
  const [airlineId, setAirlineId] = useState(() => new URLSearchParams(window.location.search).get('airline') ?? import.meta.env.VITE_AIRLINE ?? 'aurora');
  const airline = getAirline(airlineId);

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
          <span>
            Data: {client.mode === 'api' ? 'live dev API' : 'mock fixtures'}
          </span>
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

      {route === 'portal' && <WelcomePortal airline={airline} />}
      {route === 'cabin' && <CabinOps />}
      {route === 'home' && (
        <Page>
          <section className="cx-stack" style={{ gap: 'var(--cx-space-2)' }}>
            <p className="cx-eyebrow">Start building</p>
            <h1 className="cx-title">Choose an onramp</h1>
            <p className="cx-muted" style={{ margin: 0, maxWidth: 620 }}>
              Each onramp comes pre-wired to the Converix SDK, design tokens and your airline theme. Pick one, then describe what you want to build.
            </p>
          </section>
          <div className="cx-grid">
            {ONRAMPS.map((o) => {
              const live = o.id === 'portal' || o.id === 'cabin';
              return (
                <Card key={o.id} eyebrow={o.audience} title={o.title}>
                  <p className="cx-muted" style={{ marginTop: 0 }}>{o.body}</p>
                  <div className="cx-row">
                    <Badge tone={live ? 'ok' : 'watch'}>{o.badge}</Badge>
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
