import type { ReactNode } from 'react';
import { configFromEnv, useConverix } from '@/sdk/converix';
import { useCases } from '@/use-cases/registry';
import { icons } from './icons';
import { Link } from './router';
import { screenPath } from './routes';

/** Which Converix environment the SDK talks to, shown in the sidebar footer. */
const environment = configFromEnv().environmentName;

export function Shell({ pathname, children }: { pathname: string; children: ReactNode }) {
  const { airline } = useConverix();

  return (
    <div className="gp-shell">
      <aside className="gp-sidebar" aria-label="Main navigation">
        <div className="gp-sidebar__product">
          <span className="gp-sidebar__mark">{icons.mark}</span>
          <span className="gp-sidebar__name">
            <span className="gp-sidebar__org">Panasonic Avionics</span>
            Converix partner workspace
          </span>
        </div>

        <div className="gp-sidebar__tenant">
          <span className="gp-field-label">Building for</span>
          <div className="gp-sidebar__airline">{airline?.name ?? ' '}</div>
        </div>

        <nav className="gp-sidebar__section">
          <ul className="gp-nav">
            <li>
              <Link to="/" className="gp-nav__link" aria-current={pathname === '/' ? 'page' : undefined}>
                {icons.start}
                Start here
              </Link>
            </li>
          </ul>
        </nav>

        {useCases.map((u) => (
          <nav key={u.id} className="gp-sidebar__section" aria-labelledby={`uc-${u.id}`}>
            <p className="gp-sidebar__heading" id={`uc-${u.id}`}>
              {u.title}
            </p>
            <ul className="gp-nav">
              {u.screens.map((s) => {
                const path = screenPath(u.id, s.id);
                return (
                  <li key={s.id}>
                    <Link to={path} className="gp-nav__link" aria-current={pathname === path ? 'page' : undefined}>
                      {u.icon}
                      {s.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}

        <div className="gp-sidebar__footer">
          <span className="gp-avatar">SK</span>
          <span className="gp-sidebar__user">
            Sam Kerr, Northwind Digital
            {environment && <span className="gp-sidebar__env">{environment}</span>}
          </span>
        </div>
      </aside>

      <main className="gp-main">{children}</main>
    </div>
  );
}
