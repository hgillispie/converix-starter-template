/**
 * Cabin systems: Cabin health.
 * Example screen for the Cabin systems use case. One row per reporting aircraft, with the
 * health of each cabin system from its latest Converix report.
 */
import { useMemo, useState } from 'react';
import { CellStack, DataTable, Page, PageHeader, Panel, Select, StatusTag, SummaryStrip, Toolbar } from '@/design-system';
import { formatAgo, useCabinReports, useFleet, type CabinSystemsReport, type SystemHealth } from '@/sdk/converix';
import { QueryView } from '@/app/QueryView';
import { systemHealth } from '@/app/status';

type Filter = 'all' | 'attention';

const worst = (...h: SystemHealth[]): SystemHealth => (h.includes('down') ? 'down' : h.includes('degraded') ? 'degraded' : 'ok');

/** A galley unit over its limit counts as degraded; more than 2°C over counts as down. */
function galleyHealth(r: CabinSystemsReport): SystemHealth {
  const over = Math.max(...r.galley.map((g) => g.tempC - g.limitC));
  return over > 2 ? 'down' : over > 0 ? 'degraded' : 'ok';
}

function overall(r: CabinSystemsReport): SystemHealth {
  return worst(r.wifi.health, r.seatDisplays.health, r.lighting.health, r.power.health, galleyHealth(r));
}

/** Normal systems read as plain text so the issues stand out; only degraded and down get a tag. */
function HealthCell({ health, detail }: { health: SystemHealth; detail: string }) {
  if (health === 'ok') return <span className="gp-cell-secondary">{detail}</span>;
  return <CellStack primary={<StatusTag tone={systemHealth[health].tone}>{systemHealth[health].label}</StatusTag>} secondary={detail} />;
}

export function CabinHealth() {
  const reports = useCabinReports();
  const fleet = useFleet();
  const [filter, setFilter] = useState<Filter>('attention');

  const all = reports.data ?? [];
  const rows = useMemo(
    () =>
      (filter === 'attention' ? all.filter((r) => overall(r) !== 'ok') : all).sort(
        (a, b) => ['down', 'degraded', 'ok'].indexOf(overall(a)) - ['down', 'degraded', 'ok'].indexOf(overall(b)),
      ),
    [all, filter],
  );
  const typeOf = (tail: string) => fleet.data?.find((a) => a.tail === tail)?.type ?? '';
  const warmGalleys = all.filter((r) => galleyHealth(r) !== 'ok').length;

  return (
    <Page>
      <PageHeader
        breadcrumb="Cabin systems"
        title="Cabin health"
        description="The latest report from each aircraft's cabin systems, worst first, so issues are fixed before passengers notice them."
      />

      <SummaryStrip
        items={[
          { label: 'Aircraft reporting', value: all.length || '–', hint: fleet.data ? `of ${fleet.data.length} in the fleet` : undefined },
          { label: 'Need attention', value: all.filter((r) => overall(r) !== 'ok').length },
          { label: 'Seat displays down', value: all.reduce((s, r) => s + (r.seatDisplays.total - r.seatDisplays.working), 0) },
          { label: 'Galley units over limit', value: warmGalleys },
        ]}
      />

      <Panel flush>
        <Toolbar count={`${rows.length} aircraft`}>
          <Select<Filter>
            label="Show aircraft"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'attention', label: 'Needs attention' },
              { value: 'all', label: 'All reporting aircraft' },
            ]}
          />
        </Toolbar>
        <QueryView query={reports}>
          {() => (
            <DataTable<CabinSystemsReport>
              rows={rows}
              rowKey={(r) => r.tail}
              empty={<p className="gp-empty__title">Every reporting aircraft is normal</p>}
              columns={[
                { key: 'tail', header: 'Aircraft', render: (r) => <CellStack primary={<span className="gp-num">{r.tail}</span>} secondary={`${typeOf(r.tail)}, ${formatAgo(r.reportedMinutesAgo)}`} /> },
                { key: 'wifi', header: 'Wi-Fi', render: (r) => <HealthCell health={r.wifi.health} detail={`${r.wifi.accessPointsUp} of ${r.wifi.accessPointsTotal} access points`} /> },
                { key: 'seats', header: 'Seat displays', render: (r) => <HealthCell health={r.seatDisplays.health} detail={`${r.seatDisplays.working} of ${r.seatDisplays.total} working`} /> },
                { key: 'lighting', header: 'Lighting', render: (r) => <HealthCell health={r.lighting.health} detail={`${r.lighting.zonesOk} of ${r.lighting.zonesTotal} zones`} /> },
                { key: 'power', header: 'Power', render: (r) => <HealthCell health={r.power.health} detail={`${r.power.outletsOk} of ${r.power.outletsTotal} outlets`} /> },
                {
                  key: 'galley',
                  header: 'Galley',
                  render: (r) => {
                    const hottest = [...r.galley].sort((a, b) => b.tempC - b.limitC - (a.tempC - a.limitC))[0];
                    return <HealthCell health={galleyHealth(r)} detail={`${hottest.unit} at ${hottest.tempC}°C, limit ${hottest.limitC}°C`} />;
                  },
                },
              ]}
            />
          )}
        </QueryView>
      </Panel>
    </Page>
  );
}
