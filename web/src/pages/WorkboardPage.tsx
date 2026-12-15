import * as surface from '@/components/workbench/workboard-surface.js';
import { useSurface } from '@/components/workbench/useSurface';
import '@/components/workbench/workboard-surface.css';
import '@/components/workbench-native/collection-start.css';
import '@/components/workbench/workbench.css';

export default function WorkboardPage() {
  const { host, guardDialog } = useSurface(surface, '/workboard');
  return (
    <div className="workbench-page workboard-page" data-testid="workboard-view">
      <div ref={host} className="workboard-surface kada-controls light-workspace product-ui" />
      {guardDialog}
    </div>
  );
}
