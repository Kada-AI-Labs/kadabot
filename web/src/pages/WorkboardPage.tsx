import { useWorkboard } from '@/components/workbench/useWorkboard';
import { WorkspaceReconnect } from '@/components/WorkspaceReconnect';
import '@/components/workbench/workboard-surface.css';
import '@/components/workbench-native/collection-start.css';
import '@/components/workbench/workboard.css';

export default function WorkboardPage() {
  const { host, guardDialog, disconnected } = useWorkboard();
  if (disconnected) return <WorkspaceReconnect />;
  return (
    <div className="workboard-page" data-testid="workboard-view">
      <div ref={host} className="workboard-surface kada-controls light-workspace product-ui" />
      {guardDialog}
    </div>
  );
}
