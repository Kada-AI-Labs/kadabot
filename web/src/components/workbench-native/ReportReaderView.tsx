import { useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Download, Printer, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/settings/SettingsPrimitives';
import { message } from '@/lib/api';
import { previewFile } from './api';
import type { DeliveryFile, FilePreview, PreviewTarget, ReportPayload } from './types';
import { AsyncButton, CopyButton, NativeDialog } from './shared';
import { Prose } from './Prose';

export function ReportReaderView({
  payload,
  target,
  onBack,
}: {
  payload: ReportPayload;
  target: PreviewTarget;
  onBack: () => void;
}) {
  const [sectionId, setSectionId] = useState(payload.report.sections[0]?.id ?? ''),
    [source, setSource] = useState<{ file: DeliveryFile; preview: FilePreview }>(),
    [sourceError, setSourceError] = useState('');
  const section =
    payload.report.sections.find((row) => row.id === sectionId) ?? payload.report.sections[0];
  return (
    <div
      className="native-report native-view"
      data-testid="report-reader"
    >
      <div className="native-report-toolbar">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft />
          返回会话
        </Button>
        <a
          className="ml-auto inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs"
          href={payload.downloadUrl}
          download
        >
          <Download className="size-3.5" />
          下载报告
        </a>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer />
          打印
        </Button>
      </div>
      <h1 className="native-view-title">
        {payload.report.title}
      </h1>
      {payload.report.subtitle && (
        <p className="mt-2 text-xs text-muted-foreground">{payload.report.subtitle}</p>
      )}
      <div className="native-report-summary"><Prose text={payload.report.summary} /></div>
      {payload.report.description && (
        <div className="mb-6 text-sm text-muted-foreground"><Prose text={payload.report.description} /></div>
      )}
      <div className="native-report-sections mb-5 max-w-full overflow-x-auto pb-1">
        <SegmentedControl value={sectionId} onChange={setSectionId} label="报告章节" options={payload.report.sections.map(row => ({ value: row.id, label: row.title }))} />
      </div>
      <div className="native-report-body">
        <section className="min-w-0" aria-label={section?.title}>
          <h2 className="mb-2 text-lg font-semibold">{section?.title}</h2>
          {section?.text && <Prose text={section.text} />}
          {section?.chart && (
            <div className="native-report-chart" data-testid="report-chart">
              {section.chart.items.map((item, index) => (
                <div className="native-bar-row" key={index} data-highlight={item.highlight}>
                  <span>{item.label}</span>
                  <div className="native-bar-track" aria-hidden="true">
                    <div style={{ width: `${section.chart!.max > 0 ? Math.min(100, Math.max(0, item.value / section.chart!.max * 100)) : 0}%` }} />
                  </div>
                  <span>{item.value.toLocaleString('zh-CN', { maximumFractionDigits: 20 })} {section.chart!.unit}</span>
                </div>
              ))}
              {section.chart.note && (
                <p className="text-xs text-muted-foreground">{section.chart.note}</p>
              )}
            </div>
          )}
          {section?.table && (
            <div className="native-report-table" tabIndex={0} role="region" aria-label={section.title + '数据表'}>
              <table className="w-full text-left">
                <thead>
                  <tr>
                    {section.table.columns.map((column, index) => (
                      <th className="p-3 font-medium" key={index}>
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row, index) => (
                    <tr key={index} className="border-t">
                      {row.map((cell, i) => (
                        <td className="p-3 leading-6" key={i}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <aside className="native-report-sources">
          <h2><ShieldCheck size={17} />来源核验</h2>
          {(section?.sources ?? []).map((ref, index) => {
            const file = payload.sources.find((file) => file.index === ref.artifact);
            return (
              <div key={index} className="native-source-row">
                <h3 className="text-sm font-medium">{ref.name}</h3>
                {ref.note && (
                  <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{ref.note}</p>
                )}
                <p className="native-source-status" data-verified={file?.state === 'verified'}>
                  {file?.state === 'verified' ? <><CheckCircle2 size={14} />已核验原文件</> : <><AlertCircle size={14} />原文件不可用</>}
                </p>
                {file?.state === 'verified' && file.name && (
                  <AsyncButton
                    size="sm"
                    variant="outline"
                    action={async () => {
                      setSourceError('');
                      try {
                        const item = { ...file, name: file.name! };
                        const preview = await previewFile(target.threadId, item);
                        setSource({ file: item, preview });
                      } catch (error) {
                        setSourceError(message(error));
                        throw error;
                      }
                    }}
                  >
                    查看原文
                  </AsyncButton>
                )}
              </div>
            );
          })}
          {!section?.sources?.length && (
            <p className="text-xs text-muted-foreground">本章节未列出额外来源</p>
          )}
          {sourceError && (
            <p role="alert" className="text-xs text-destructive">
              {sourceError}
            </p>
          )}
        </aside>
      </div>
      <NativeDialog
        open={Boolean(source)}
        onOpenChange={(open) => {
          if (!open) setSource(undefined);
        }}
        title={source?.file.name ?? '来源原文'}
        description="来自原交付的文件快照。"
      >
        {source?.preview.kind === 'text' ? (
          <>
            <div className="flex justify-end">
              <CopyButton text={source.preview.text} label="复制来源" />
            </div>
            <pre
              className="native-code max-h-[60vh] overflow-auto rounded-xl p-4 text-xs leading-6 whitespace-pre-wrap break-words"
              data-testid="report-source-text"
            >
              {source.preview.text}
            </pre>
          </>
        ) : source?.preview.kind === 'page' ? (
          <iframe
            title={source.file.name}
            className="h-[60vh] w-full border"
            src={source.preview.url}
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
          />
        ) : (
          <p className="text-sm text-muted-foreground">请从会话检查器打开原文件。</p>
        )}
      </NativeDialog>
    </div>
  );
}
