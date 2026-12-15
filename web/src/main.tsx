import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, useLoaderData, type LoaderFunctionArgs } from 'react-router-dom';
import { isSettingsRoute, ProductShell } from '@/components/shell/ProductShell';
import '@/lib/workbench';
import '@/lib/api';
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
      { path: '/project-mcp', lazy: async () => ({ Component: (await import('@/pages/ProjectMcpPage')).ProjectMcpPage }) },
      { path: '/project-assistants', lazy: async () => ({ Component: (await import('@/pages/ProjectAssistantsPage')).ProjectAssistantsPage }) },
      { path: '/daily-budget', lazy: async () => ({ Component: (await import('@/pages/DailyBudgetPage')).DailyBudgetPage }) },
      { path: '/project-model', lazy: async () => ({ Component: (await import('@/pages/ProjectModelPage')).default }) },
      { path: '/memory-management', lazy: async () => ({ Component: (await import('@/pages/MemoryManagementPage')).default }) },
      { path: '/mcp-connections', lazy: async () => ({ Component: (await import('@/pages/McpConnectionsPage')).default }) },
      { path: '/remote/model-login', lazy: async () => ({ Component: (await import('@/pages/ModelLoginPage')).default }) },
      { path: '/assistant-teams', lazy: async () => ({ Component: (await import('@/pages/AssistantTeamsPage')).default }) },
      { path: '/browser-logins', lazy: async () => ({ Component: (await import('@/pages/BrowserLoginsPage')).default }) },
      { path: '/skills-catalog', lazy: async () => ({ Component: (await import('@/pages/SkillsCatalogPage')).default }) },
      { path: '/template-installs', lazy: async () => ({ Component: (await import('@/pages/TemplateInstallPage')).default }) },
      { path: '/saved-pages', lazy: async () => ({ Component: (await import('@/pages/SavedPagesPage')).default }) },
      { path: '/channels', lazy: async () => ({ Component: (await import('@/pages/ChannelsHubPage')).default }) },
      { path: '/organization-manager', lazy: async () => ({ Component: (await import('@/pages/OrganizationPage')).default }) },
      { path: '/computer-work', lazy: async () => ({ Component: (await import('@/pages/ComputerWorkPage')).default }) },
      { path: '/cloud-computers', lazy: async () => ({ Component: (await import('@/pages/CloudComputersPage')).default }) },
      { path: '/app-subscriptions', lazy: async () => ({ Component: (await import('@/pages/AppSubscriptionsPage')).default }) },
      { path: '/gmail-watches', lazy: async () => ({ Component: (await import('@/pages/GmailWatchesPage')).default }) },
      { path: '/calendar-watches', lazy: async () => ({ Component: (await import('@/pages/CalendarWatchesPage')).default }) },
      { path: '/teaching', lazy: async () => ({ Component: (await import('@/pages/TeachingPage')).default }) },
    ],
  }],
}]);

declare global { interface Window { __bootId?: string } }
window.__bootId ??= crypto.randomUUID();
const root = document.getElementById('root');
if (!root) throw new Error('Missing Kada frontend root.');
createRoot(root).render(<KitLabelsProvider close="关闭" loading="处理中"><RouterProvider router={router} /><Toaster position="bottom-right" offset={{ bottom: 80, right: 24 }} mobileOffset={{ bottom: 80, right: 16 }} visibleToasts={1} closeButton /></KitLabelsProvider>);
