/**
 * Airline module: Disruptions.
 * Delayed, cancelled and diverted flights ranked by passenger impact, with a way to
 * message passengers on board through the aircraft's Wi-Fi portal and seat displays.
 */
import { useMemo, useState } from 'react';
import {
  Button,
  CellStack,
  DataTable,
  DescriptionList,
  EmptyState,
  Notice,
  Page,
  PageHeader,
  Panel,
  StatusTag,
  SummaryStrip,
  TextArea,
} from '@/design-system';
import { useCabinFaults, useFlights, usePassengerNotice, type Flight } from '@/sdk/converix';
import { QueryView } from '@/portal/QueryView';
import { flightStatus } from '@/portal/status';

const isDisrupted = (f: Flight) => f.status === 'delayed' || f.status === 'cancelled' || f.status === 'diverted';

const connectivity: Record<Flight['connectivity'], { label: string; tone: 'ok' | 'warn' | 'neutral' }> = {
  online: { label: 'Online', tone: 'ok' },
  limited: { label: 'Limited', tone: 'warn' },
  offline: { label: 'Offline', tone: 'neutral' },
};

function draftNotice(f: Flight): string {
  if (f.status === 'cancelled') {
    return `Flight ${f.flightNumber} to ${f.destination} has been cancelled (${f.disruptionReason?.toLowerCase()}). You'll be rebooked automatically, and your new itinerary will appear in the app and by email. Customer service agents are at the gate.`;
  }
  if (f.status === 'diverted') {
    return `Flight ${f.flightNumber} is diverting (${f.disruptionReason?.toLowerCase()}). We'll share next steps on this screen as soon as we have them. If you have an onward connection, our team will contact you on arrival.`;
  }
  return `Flight ${f.flightNumber} to ${f.destination} is delayed by about ${f.delayMinutes} minutes (${f.disruptionReason?.toLowerCase()}). If you have a connection, check the Connections page on the Wi-Fi portal for your options.`;
}

export function DisruptionBoard() {
  const flights = useFlights();
  const faults = useCabinFaults();
  const [selectedId, setSelectedId] = useState<string>();

  const disrupted = useMemo(
    () => (flights.data ?? []).filter(isDisrupted).sort((a, b) => b.connectionsAtRisk - a.connectionsAtRisk),
    [flights.data],
  );
  const selected = disrupted.find((f) => f.id === selectedId) ?? disrupted[0];
  const faultCount = (tail: string) => (faults.data ?? []).filter((f) => f.tail === tail && f.status === 'open').length;

  return (
    <Page>
      <PageHeader
        breadcrumb="Airline modules"
        title="Disruptions"
        description="Delayed, cancelled and diverted flights, ranked by how many passengers could miss a connection."
      />

      <SummaryStrip
        items={[
          { label: 'Disrupted flights', value: disrupted.length },
          { label: 'Passengers affected', value: disrupted.reduce((s, f) => s + f.passengers, 0).toLocaleString('en-US') },
          { label: 'Connections at risk', value: disrupted.reduce((s, f) => s + f.connectionsAtRisk, 0), hint: 'Passengers' },
          { label: 'Cancelled or diverted', value: disrupted.filter((f) => f.status !== 'delayed').length },
        ]}
      />

      <QueryView query={flights}>
        {() =>
          disrupted.length === 0 ? (
            <Panel>
              <EmptyState title="No disrupted flights today" />
            </Panel>
          ) : (
            <div className="gp-split">
              <Panel title="Disrupted flights" subtitle="Most connections at risk first" flush>
                <DataTable<Flight>
                  rows={disrupted}
                  rowKey={(f) => f.id}
                  selectedKey={selected?.id}
                  onRowClick={(f) => setSelectedId(f.id)}
                  columns={[
                    { key: 'flight', header: 'Flight', render: (f) => <CellStack primary={f.flightNumber} secondary={`${f.origin} to ${f.destination}, ${f.scheduledDeparture}`} /> },
                    {
                      key: 'status',
                      header: 'Disruption',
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
                    { key: 'pax', header: 'Passengers', align: 'right', render: (f) => f.passengers },
                    { key: 'risk', header: 'Connections at risk', align: 'right', render: (f) => <strong>{f.connectionsAtRisk}</strong> },
                  ]}
                />
              </Panel>

              {selected && <DisruptionDetails key={selected.id} flight={selected} openFaults={faultCount(selected.tail)} />}
            </div>
          )
        }
      </QueryView>
    </Page>
  );
}

function DisruptionDetails({ flight: f, openFaults }: { flight: Flight; openFaults: number }) {
  const sendNotice = usePassengerNotice();
  const [message, setMessage] = useState(() => draftNotice(f));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ tone: 'ok' | 'info' | 'critical'; text: string }>();

  const send = async () => {
    setBusy(true);
    try {
      const r = await sendNotice(f.id, message.trim());
      setResult(
        r.delivery === 'delivered'
          ? { tone: 'ok', text: `Sent to passengers on ${f.tail}` }
          : { tone: 'info', text: `Queued. ${f.tail} is offline and will show the message when it reconnects.` },
      );
    } catch (e) {
      setResult({ tone: 'critical', text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="gp-sidepanel">
      <Panel title={`${f.flightNumber}, ${f.origin} to ${f.destination}`} subtitle={f.disruptionReason}>
        <div className="gp-stack">
          <DescriptionList
            items={[
              { term: 'Scheduled', value: f.scheduledDeparture },
              { term: 'Status', value: <StatusTag tone={flightStatus[f.status].tone}>{flightStatus[f.status].label}{f.delayMinutes ? ` ${f.delayMinutes} min` : ''}</StatusTag> },
              { term: 'Aircraft', value: <span className="gp-num">{f.tail}</span> },
              { term: 'Onboard link', value: <StatusTag tone={connectivity[f.connectivity].tone}>{connectivity[f.connectivity].label}</StatusTag> },
              { term: 'Open cabin faults', value: openFaults || 'None' },
              { term: 'Connections at risk', value: `${f.connectionsAtRisk} of ${f.passengers} passengers` },
            ]}
          />

          {result && <Notice tone={result.tone}>{result.text}</Notice>}

          <TextArea label="Message to passengers on board" rows={6} value={message} onChange={setMessage} />
          <p className="gp-field-label" style={{ margin: 0 }}>
            Shown on the Wi-Fi portal and seat displays.
          </p>
          <div className="gp-actions">
            <Button variant="primary" disabled={busy || message.trim().length === 0} onClick={send}>
              Send to passengers
            </Button>
          </div>
        </div>
      </Panel>
    </aside>
  );
}
