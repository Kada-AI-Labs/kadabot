import { WatchPage, type WatchState } from '@/components/settings/WatchPage';
import { PageLoad, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { useRouteState } from '@/lib/api';
export default function CalendarWatchesPage() {
  const { data, error, reload } = useRouteState<WatchState>('calendarWatches');
  return data ? <WatchPage kind="calendarWatches" data={data} reload={reload} /> : <div className="settings-page reading-page"><SettingsPageHeader title="日历推送" /><PageLoad error={error} /></div>;
}
