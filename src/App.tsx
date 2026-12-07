import { Button, EmptyState, Page } from '@/design-system';
import { resolveRoute } from '@/app/routes';
import { navigate, usePathname } from '@/app/router';
import { Shell } from '@/app/Shell';

export default function App() {
  const pathname = usePathname();
  const screen = resolveRoute(pathname);
  return (
    <Shell pathname={pathname}>
      {screen ?? (
        <Page>
          <EmptyState title="This page doesn't exist">
            <Button variant="secondary" onClick={() => navigate('/')}>
              Go to Start here
            </Button>
          </EmptyState>
        </Page>
      )}
    </Shell>
  );
}
