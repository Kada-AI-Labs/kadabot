import { useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Button } from '@/components/ui/button';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { SegmentedControl, SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { overview } from './api';
import type { PreviewTarget } from './types';
import { ArtifactFileCard } from './ChatInlineCards';
import { CollectionStart } from './CollectionStart';
import { EmptyState, ErrorState, LoadingState, useResource } from './shared';

export function LibraryView({ onPreview, onNew }: { onPreview: (target: PreviewTarget) => void; onNew: () => void }) {
  const { data, error } = useResource(overview),
    [search, setSearch] = useState(''),
    [category, setCategory] = useState('all');
  const searchInput = useRef<HTMLInputElement>(null);
  const files = useMemo(
    () =>
      data?.delivered
        .flatMap((task) => task.files.map((file) => ({ task, file })))
        .filter(
          ({ file }) =>
            file.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) &&
            (category === 'all' ||
              (category === 'pages' && /\.html?$/i.test(file.name)) ||
              (category === 'images' && /\.(png|jpe?g|gif|svg|webp)$/i.test(file.name)) ||
              (category === 'docs' && !/\.(html?|png|jpe?g|gif|svg|webp)$/i.test(file.name))),
        ) ?? [],
    [data, search, category],
  );
  if (error) return <ErrorState error={error} />;
  if (!data) return <LoadingState />;
  const hasFiles = data.delivered.some(task => task.files.length > 0);
  const narrowed = Boolean(search.trim() || category !== 'all');
  const clearFilters = () => { setSearch(''); setCategory('all'); searchInput.current?.focus(); };
  const filters = (
        <SegmentedControl value={category} onChange={setCategory} label="交付类型" options={[
          { value: 'all', label: '全部' },
          { value: 'pages', label: '页面' },
          { value: 'docs', label: '文档' },
          { value: 'images', label: '图片' },
        ]} />
  );
  return (
    <div className="native-view native-library-view" data-testid="library-view">
      <SettingsPageHeader title="资源库" action={hasFiles ? undefined : filters} />
      {(hasFiles || narrowed) && <div className="native-collection-tools">
        {hasFiles && filters}
        <ListSearchInput query={search} setQuery={setSearch} inputRef={searchInput} label="搜索交付文件" placeholder="搜索文件名称…" />
      </div>}
      {files.length ? (
        <div className="native-library-grid native-content-pairs">
          {files.map(({ task, file }) => (
            <div className="native-library-item min-w-0" key={task.id + ':' + file.index}>
              <ArtifactFileCard threadId={task.id} file={file} onPreview={onPreview} source={task} />
            </div>
          ))}
        </div>
      ) : (
        hasFiles ? (
          <EmptyState icon={<KadaIcon name="search" size={28} />} title="没有匹配的交付文件" action={<Button variant="outline" onClick={clearFilters}>清除筛选</Button>}>试试其他关键词或分类。</EmptyState>
        ) : (
          <CollectionStart icon="library" title="还没有交付文件" description="会话中交付的文件会自动收录到这里。"
            action={<Button className="native-primary" onClick={onNew}><Plus />开始会话</Button>}
            heading="可以收集的文件" cards={[
              { icon: 'pages', title: '交互报告与网页', description: 'HTML 筛选与对比' },
              { icon: 'templates', title: '文档与清单', description: '纪要与行动项' },
              { icon: 'appearance', title: '图表与图片', description: '趋势图与流程图' },
            ]} />
        )
      )}
    </div>
  );
}
