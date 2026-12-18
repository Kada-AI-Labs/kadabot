import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, useLoaderData, type LoaderFunctionArgs } from 'react-router-dom';
import { isSettingsRoute, ProductShell } from '@/components/shell/ProductShell';
import '@/lib/workbench';
import { routes, type RouteKey } from '@/lib/api';
import { KitLabelsProvider } from '@/components/ui/kit-labels';
import { Toaster } from '@/components/ui/sonner';
import '@/styles/index.css';

function OpeningPage() {
  return <div className="settings-page" role="status">正在打开…</div>;
}

// The settings home and chat share /workbench. Resolve only the requested surface
// before mounting it, in parallel with any settings detail module.
async function loadWorkspace({ request }: LoaderFunctionArgs) {
  const Component = isSettingsRoute(new URL(request.url))
    ? (await import('@/components/settings/SettingsShell')).SettingsShell
    : (await import('@/pages/WorkbenchPage')).default;
  return { Component };
}

function WorkspaceLayout() {
  const { Component } = useLoaderData<Awaited<ReturnType<typeof loadWorkspace>>>();
  return <Component />;
}

const settingsPages = {
  mcp: async () => ({ Component: (await import('@/pages/ProjectMcpPage')).ProjectMcpPage }),
  dailyBudget: async () => ({ Component: (await import('@/pages/DailyBudgetPage')).DailyBudgetPage }),
  model: async () => ({ Component: (await import('@/pages/ProjectModelPage')).default }),
  skills: async () => ({ Component: (await import('@/pages/SkillsCatalogPage')).default }),
  memory: async () => ({ Component: (await import('@/pages/MemoryManagementPage')).default }),
  connections: async () => ({ Component: (await import('@/pages/McpConnectionsPage')).default }),
  modelLogin: async () => ({ Component: (await import('@/pages/ModelLoginPage')).default }),
  logins: async () => ({ Component: (await import('@/pages/BrowserLoginsPage')).default }),
  templates: async () => ({ Component: (await import('@/pages/TemplateInstallPage')).default }),
  pages: async () => ({ Component: (await import('@/pages/SavedPagesPage')).default }),
  channels: async () => ({ Component: (await import('@/pages/ChannelsHubPage')).default }),
  computers: async () => ({ Component: (await import('@/pages/ComputerWorkPage')).default }),
  cloudComputers: async () => ({ Component: (await import('@/pages/CloudComputersPage')).default }),
  subscriptions: async () => ({ Component: (await import('@/pages/AppSubscriptionsPage')).default }),
  gmailWatches: async () => ({ Component: (await import('@/pages/GmailWatchesPage')).default }),
  calendarWatches: async () => ({ Component: (await import('@/pages/CalendarWatchesPage')).default }),
  teaching: async () => ({ Component: (await import('@/pages/TeachingPage')).default }),
} satisfies Record<RouteKey, () => Promise<{ Component: React.ComponentType }>>;

const router = createBrowserRouter([{
  Component: ProductShell,
  children: [{
    path: '/workboard',
    HydrateFallback: OpeningPage,
    lazy: async () => ({ Component: (await import('@/pages/WorkboardPage')).default }),
  }, {
    Component: WorkspaceLayout,
    HydrateFallback: OpeningPage,
    loader: loadWorkspace,
    shouldRevalidate: ({ currentUrl, nextUrl }) => isSettingsRoute(currentUrl) !== isSettingsRoute(nextUrl),
    children: [
      { path: '/workbench', element: null },
      ...(Object.keys(settingsPages) as RouteKey[]).map(key => ({ path: routes[key].path, lazy: settingsPages[key] })),
    ],
  }],
}]);

declare global { interface Window { __bootId?: string } }
window.__bootId ??= crypto.randomUUID();
const root = document.getElementById('root');
if (!root) throw new Error('Missing Kada frontend root.');
createRoot(root).render(<KitLabelsProvider close="关闭" loading="处理中"><RouterProvider router={router} /><Toaster position="bottom-right" offset={{ bottom: 80, right: 24 }} mobileOffset={{ bottom: 80, right: 16 }} visibleToasts={1} closeButton /></KitLabelsProvider>);
