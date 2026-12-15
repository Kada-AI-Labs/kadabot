import { Link, useLocation } from 'react-router-dom';
import type { ReactElement } from 'react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import kadaIcon from '@/assets/kada-companion.png';
import { openCommandPalette } from './ProductShell';

export const productDestinations = [
  { path: '/workbench?view=new', view: 'new', label: '聊天' },
  { path: '/workbench?view=inbox', view: 'inbox', label: '动态' },
  { path: '/workbench?view=ideas', view: 'ideas', label: '点子' },
  { path: '/workboard', view: 'tasks', label: '任务' },
  { path: '/workbench?view=followups', view: 'followups', label: '跟进' },
  { path: '/workbench?view=library', view: 'library', label: '资源库' },
  { path: '/workbench?view=dashboard', view: 'dashboard', label: '工作面板' },
  { path: '/workbench?view=settings', view: 'settings', label: '设置' },
] as const;
type Destination = typeof productDestinations[number];

export function useCurrentDestination() {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const view = location.pathname === '/workboard' ? 'tasks'
    : location.pathname !== '/workbench' ? 'settings'
    : query.get('thread') || query.get('task') ? 'new' : query.get('view') || 'new';
  return productDestinations.find(item => item.view === view)?.view ?? 'new';
}

function RailHint({ label, children }: { label: string; children: ReactElement }) {
  return <Tooltip>
    <TooltipTrigger render={children} />
    <TooltipContent className="rail-hint" role="tooltip" side="inline-end" sideOffset={9} arrow={false}>{label}</TooltipContent>
  </Tooltip>;
}

export function ProductRail() {
  const selected = useCurrentDestination();
  const destination = (item: Destination) => (
    <RailHint key={item.view} label={item.label}>
      <Link to={item.path} className={item.view === 'settings' ? 'rail-footer' : undefined}
        aria-label={item.label} aria-current={item.view === selected ? 'page' : undefined}>
        <KadaIcon name={item.view} size={26} />
      </Link>
    </RailHint>
  );
  return <><TooltipProvider delay={420}><aside className="product-rail" aria-label="产品导航">
      <RailHint label="我的助手">
        <Link to="/project-assistants" className="brand-link native-rail-avatar" aria-label="我的助手">
          <img src={kadaIcon} alt="" draggable={false} />
        </Link>
      </RailHint>
      <nav className="rail-primary" aria-label="工作区">
        {destination(productDestinations[0])}
        <RailHint label="搜索页面与会话">
          <button type="button" aria-label="搜索页面与会话" aria-keyshortcuts="Control+K Meta+K" onClick={openCommandPalette}>
            <KadaIcon name="search" size={26} />
          </button>
        </RailHint>
        {productDestinations.filter(item => ['inbox', 'ideas', 'tasks', 'library'].includes(item.view)).map(destination)}
      </nav>
      <nav className="rail-secondary" aria-label="更多工作区">
        {productDestinations.filter(item => ['followups', 'dashboard'].includes(item.view)).map(destination)}
      </nav>
      {productDestinations.filter(item => item.view === 'settings').map(destination)}
  </aside></TooltipProvider>
    <nav className="product-mobile-nav" aria-label="常用页面">{productDestinations.filter(item => ['new', 'inbox', 'tasks', 'library', 'settings'].includes(item.view)).map(item =>
      <Link key={item.view} to={item.path} aria-current={item.view === selected ? 'page' : undefined}>
        <KadaIcon name={item.view} size={24} /><span>{item.label}</span>
      </Link>)}</nav></>;
}
