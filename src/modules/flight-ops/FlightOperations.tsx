/**
 * Airline module: Flight operations.
 * Example of a module an airline's own team or contractor builds on the portal.
 * Reads today's flights and cabin faults through the Converix SDK; owns no data of its own.
 */
import { useMemo, useState } from 'react';
import { CellStack, DataTable, Page, PageHeader, Panel, Select, StatusTag, SummaryStrip, Toolbar } from '@/design-system';
import { formatAgo, useCabinFaults, useFlights, type CabinFault, type Flight } from '@/sdk/converix';
import { QueryView } from '@/portal/QueryView';
import { faultSeverity, flightStatus } from '@/portal/status';

type FlightFilter = 'all' | 'disrupted' | 'faults';

const connectivityLabel: Record<Flight['connectivity'], { label: string; tone: 'ok' | 'warn' | 'neutral' }> = {
  online: { label: 'Online', tone: 'ok' },
  limited: { label: 'Limited', tone: 'warn' },
  offline: { label: 'Offline', tone: 'neutral' },
};

export function FlightOperations() {
  const flights = useFlights();
  const faults = useCabinFaults();
  const [filter, setFilter] = useState<FlightFilter>('all');

  const faultsByTail = useMemo(() => {
    const map = new Map<string, CabinFault[]>();
    for (const f of faults.data ?? []) map.set(f.tail, [...(map.get(f.tail) ?? []), f]);
    return map;
  }, [faults.data]);

  const all = flights.data ?? [];
  const disrupted = all.filter((f) => f.status === 'delayed' || f.status === 'cancelled' || f.status === 'diverted');
  const blocking = (faults.data ?? []).filter((f) => f.severity === 'fix_before_departure' && f.status === 'open');

  const rows = all.filter((f) =>
    filter === 'disrupted' ? disrupted.includes(f) : filter === 'faults' ? (faultsByTail.get(f.tail)?.length ?? 0) > 0 : true,
  );

  return (
    <Page>
      <PageHeader
        breadcrumb="Airline modules"
        title="Flight operations"
        description="Today's flights with the cabin state of each aircraft, so operations and maintenance see the same picture."
      />

      <SummaryStrip
        items={[
          { label: 'Flights today', value: all.length || '–' },
          { label: 'Disrupted', value: disrupted.length, hint: 'Delayed, cancelled or diverted' },
          { label: 'Connections at risk', value: disrupted.reduce((s, f) => s + f.connectionsAtRisk, 0), hint: 'Passengers' },
          { label: 'Fix before departure', value: blocking.length, hint: 'Open cabin faults' },
        ]}
      />

      <Panel title="Flights" flush>
        <Toolbar count={`${rows.length} flights`}>
          <Select<FlightFilter>
            label="Show flights"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All flights' },
              { value: 'disrupted', label: 'Disrupted only' },
              { value: 'faults', label: 'With cabin faults' },
            ]}
          />
        </Toolbar>
        <QueryView query={flights}>
          {() => (
            <DataTable<Flight>
              rows={rows}
              rowKey={(f) => f.id}
              columns={[
                { key: 'dep', header: 'Departs', render: (f) => <span className="gp-num">{f.scheduledDeparture}</span> },
                { key: 'flight', header: 'Flight', render: (f) => <CellStack primary={f.flightNumber} secondary={`${f.origin} to ${f.destination}`} /> },
                { key: 'tail', header: 'Aircraft', render: (f) => <span className="gp-num">{f.tail}</span> },
                {
                  key: 'status',
                  header: 'Status',
                  render: (f) => (
                    <CellStack
                      primary={
                        <StatusTag tone={flightStatus[f.status].tone}>
                          {flightStatus[f.status].label}
                          {f.delayMinutes ? ` ${f.delayMinutes} min` : ''}
                        </StatusTag>
                      }
                      secondary={f.disruptionReason}
                    />
                  ),
                },
                {
                  key: 'cabin',
                  header: 'Cabin faults',
                  align: 'right',
                  render: (f) => faultsByTail.get(f.tail)?.length || '–',
                },
                {
                  key: 'conn',
                  header: 'Connectivity',
                  render: (f) => <StatusTag tone={connectivityLabel[f.connectivity].tone}>{connectivityLabel[f.connectivity].label}</StatusTag>,
                },
              ]}
            />
          )}
        </QueryView>
      </Panel>

      <Panel title="Open cabin faults" subtitle="Reported by aircraft cabin systems" flush>
        <QueryView query={faults}>
          {(list) => (
            <DataTable<CabinFault>
              rows={[...list].sort((a, b) => severityRank[a.severity] - severityRank[b.severity])}
              rowKey={(f) => f.id}
              columns={[
                { key: 'tail', header: 'Aircraft', render: (f) => <span className="gp-num gp-cell-primary">{f.tail}</span> },
                { key: 'fault', header: 'Fault', render: (f) => <CellStack primary={f.description} secondary={`${f.system}, ${f.location}`} /> },
                { key: 'sev', header: 'Severity', render: (f) => <StatusTag tone={faultSeverity[f.severity].tone}>{faultSeverity[f.severity].label}</StatusTag> },
                { key: 'state', header: 'State', render: (f) => (f.status === 'deferred' ? 'Deferred' : 'Open') },
                { key: 'reported', header: 'Reported', render: (f) => formatAgo(f.reportedMinutesAgo) },
              ]}
            />
          )}
        </QueryView>
      </Panel>
    </Page>
  );
}

const severityRank: Record<CabinFault['severity'], number> = { fix_before_departure: 0, deferrable: 1, monitor: 2 };
