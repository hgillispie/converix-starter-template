/**
 * Crew and maintenance: Fault log.
 * Example screen for the Crew and maintenance use case. Cabin faults reported by aircraft
 * systems, filterable by system and severity, with the fault's details beside the list.
 */
import { useMemo, useState } from 'react';
import { CellStack, DataTable, DescriptionList, Page, PageHeader, Panel, Select, StatusTag, SummaryStrip, Toolbar } from '@/design-system';
import { formatAgo, useCabinFaults, useFleet, type CabinFault, type CabinSystem, type FaultSeverity } from '@/sdk/converix';
import { QueryView } from '@/app/QueryView';
import { faultSeverity } from '@/app/status';

const SYSTEMS: CabinSystem[] = ['Seat display', 'Wi-Fi', 'Galley', 'Cabin lighting', 'Audio and PA', 'Power outlets'];
const severityRank: Record<FaultSeverity, number> = { fix_before_departure: 0, deferrable: 1, monitor: 2 };

export function FaultLog() {
  const faults = useCabinFaults();
  const fleet = useFleet();
  const [system, setSystem] = useState<'all' | CabinSystem>('all');
  const [severity, setSeverity] = useState<'all' | FaultSeverity>('all');
  const [selectedId, setSelectedId] = useState<string>();

  const all = faults.data ?? [];
  const rows = useMemo(
    () =>
      all
        .filter((f) => (system === 'all' || f.system === system) && (severity === 'all' || f.severity === severity))
        .sort((a, b) => severityRank[a.severity] - severityRank[b.severity] || a.reportedMinutesAgo - b.reportedMinutesAgo),
    [all, system, severity],
  );
  const selected = rows.find((f) => f.id === selectedId) ?? rows[0];
  const aircraft = selected && fleet.data?.find((a) => a.tail === selected.tail);

  return (
    <Page>
      <PageHeader
        breadcrumb="Crew and maintenance"
        title="Fault log"
        description="Cabin faults reported by aircraft systems, most urgent first, for maintenance control and crew."
      />

      <SummaryStrip
        items={[
          { label: 'Open faults', value: all.filter((f) => f.status === 'open').length },
          { label: 'Fix before departure', value: all.filter((f) => f.severity === 'fix_before_departure' && f.status === 'open').length },
          { label: 'Deferred', value: all.filter((f) => f.status === 'deferred').length },
          { label: 'Aircraft affected', value: new Set(all.map((f) => f.tail)).size },
        ]}
      />

      <div className="gp-split">
        <Panel flush>
          <Toolbar count={`${rows.length} faults`}>
            <Select<'all' | CabinSystem>
              label="System"
              value={system}
              onChange={setSystem}
              options={[{ value: 'all', label: 'All systems' }, ...SYSTEMS.map((s) => ({ value: s, label: s }))]}
            />
            <Select<'all' | FaultSeverity>
              label="Severity"
              value={severity}
              onChange={setSeverity}
              options={[
                { value: 'all', label: 'All severities' },
                { value: 'fix_before_departure', label: 'Fix before departure' },
                { value: 'deferrable', label: 'Deferrable' },
                { value: 'monitor', label: 'Monitor' },
              ]}
            />
          </Toolbar>
          <QueryView query={faults}>
            {() => (
              <DataTable<CabinFault>
                rows={rows}
                rowKey={(f) => f.id}
                selectedKey={selected?.id}
                onRowClick={(f) => setSelectedId(f.id)}
                empty={<p className="gp-empty__title">No faults match these filters</p>}
                columns={[
                  { key: 'fault', header: 'Fault', render: (f) => <CellStack primary={f.description} secondary={`${f.system}, ${f.location}`} /> },
                  { key: 'tail', header: 'Aircraft', render: (f) => <span className="gp-num">{f.tail}</span> },
                  { key: 'sev', header: 'Severity', render: (f) => <StatusTag tone={faultSeverity[f.severity].tone}>{faultSeverity[f.severity].label}</StatusTag> },
                  { key: 'reported', header: 'Reported', render: (f) => formatAgo(f.reportedMinutesAgo) },
                ]}
              />
            )}
          </QueryView>
        </Panel>

        {selected && (
          <aside className="gp-sidepanel">
            <Panel title={selected.description} subtitle={`${selected.system}, ${selected.location}`}>
              <DescriptionList
                items={[
                  { term: 'Severity', value: <StatusTag tone={faultSeverity[selected.severity].tone}>{faultSeverity[selected.severity].label}</StatusTag> },
                  { term: 'State', value: selected.status === 'deferred' ? 'Deferred' : 'Open' },
                  { term: 'Aircraft', value: <span className="gp-num">{selected.tail}</span> },
                  { term: 'Type', value: aircraft?.type ?? '–' },
                  { term: 'Next flight', value: aircraft?.flightNumber ?? 'Not scheduled' },
                  { term: 'Reported', value: formatAgo(selected.reportedMinutesAgo) },
                ]}
              />
            </Panel>
          </aside>
        )}
      </div>
    </Page>
  );
}
