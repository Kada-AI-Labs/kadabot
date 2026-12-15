import { WatchPage, type WatchState } from '@/components/settings/WatchPage';
import { PageLoad, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { useRouteState } from '@/lib/api';
export default function GmailWatchesPage() {
  const { data, error, reload } = useRouteState<WatchState>('gmailWatches');
  return data ? <WatchPage kind="gmailWatches" data={data} reload={reload} /> : <div className="settings-page reading-page"><SettingsPageHeader title="Gmail 邮箱事件" /><PageLoad error={error} /></div>;
}
