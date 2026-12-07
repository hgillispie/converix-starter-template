import { DataTable, Page, PageHeader, Panel } from '@/design-system';
import { useFlights, type Flight } from '@/sdk/converix';
import { QueryView } from '@/app/QueryView';

/** Starting point for a new screen. Replace the title, description and table with the screen's own. */
export function ScreenTemplate() {
  const flights = useFlights();
  return (
    <Page>
      <PageHeader breadcrumb="Use case name" title="Screen name" description="One sentence on what this screen helps someone do." />
      <Panel title="Section title" flush>
        <QueryView query={flights}>
          {(rows) => (
            <DataTable<Flight>
              rows={rows}
              rowKey={(f) => f.id}
              columns={[
                { key: 'flight', header: 'Flight', render: (f) => f.flightNumber },
                { key: 'route', header: 'Route', render: (f) => `${f.origin} to ${f.destination}` },
              ]}
            />
          )}
        </QueryView>
      </Panel>
    </Page>
  );
}
