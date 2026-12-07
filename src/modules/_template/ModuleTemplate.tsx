import { DataTable, Page, PageHeader, Panel } from '@/design-system';
import { useFlights, type Flight } from '@/sdk/converix';
import { QueryView } from '@/portal/QueryView';

/** Starting point for a new airline module. Replace the title, description and table with the module's own. */
export function ModuleTemplate() {
  const flights = useFlights();
  return (
    <Page>
      <PageHeader breadcrumb="Airline modules" title="Module name" description="One sentence on what this module helps someone do." />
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
