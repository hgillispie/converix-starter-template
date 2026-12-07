/**
 * Start here: the partner's landing screen. Lists the use cases this starter covers,
 * what each example shows, and how to start building. Reads from the use-case registry.
 */
import { CellStack, DataTable, DescriptionList, Page, PageHeader, Panel } from '@/design-system';
import { configFromEnv, useConverix } from '@/sdk/converix';
import { useCases, type UseCase } from '@/use-cases/registry';
import { Link } from './router';
import { screenPath } from './routes';

const config = configFromEnv();

export function StartHere() {
  const { airline } = useConverix();

  return (
    <Page>
      <PageHeader
        title={airline ? `Build for ${airline.name} on Converix` : 'Build on Converix'}
        description="This workspace comes with the Converix SDK, the shared design system and rules for each use case. Pick the use case closest to what you're building and start from its example screen."
      />

      <Panel title="Use cases" flush>
        <DataTable<UseCase>
          rows={useCases}
          rowKey={(u) => u.id}
          columns={[
            { key: 'name', header: 'Use case', render: (u) => <CellStack primary={u.title} secondary={u.description} /> },
            { key: 'for', header: 'For', render: (u) => u.audience },
            { key: 'runs', header: 'Runs on', render: (u) => u.runsOn },
            {
              key: 'example',
              header: 'Example screen',
              render: (u) => (
                <CellStack
                  primary={<Link to={screenPath(u.id, u.screens[0].id)}>{u.screens[0].title}</Link>}
                  secondary={<span className="gp-code">src/use-cases/{u.id}</span>}
                />
              ),
            },
          ]}
        />
      </Panel>

      <div className="gp-grid-2">
        <Panel title="Start a new screen">
          <ol className="gp-steps">
            <li>
              Name the use case in your first prompt, for example: <em>"In Operations, add a screen that…"</em>
            </li>
            <li>Describe who it's for and what they need to decide or do. Data comes from the Converix SDK, so you don't need the API details.</li>
            <li>Builder follows the rules for that use case and the shared design system, and adds the screen to the menu.</li>
            <li>Review it in the preview, then send a pull request for the Converix platform team to review.</li>
          </ol>
        </Panel>

        <Panel title="Workspace">
          <DescriptionList
            items={[
              { term: 'Airline', value: airline?.name ?? '–' },
              { term: 'Connected to', value: config.environmentName || 'Bundled sample data' },
              { term: 'SDK hooks', value: [...new Set(useCases.flatMap((u) => u.hooks))].join(', ') },
              { term: 'Rules', value: <span className="gp-code">AGENTS.md</span> },
            ]}
          />
        </Panel>
      </div>
    </Page>
  );
}
