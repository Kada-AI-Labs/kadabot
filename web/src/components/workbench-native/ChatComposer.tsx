// Amuse rounded composer/voice/quote and Rakazo IME/drop/attachment patterns,
// adapted to Kada's single-reference upload and idempotent send (Apache-2.0).
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowUp,
  CalendarClock,
  FileText,
  FolderOpen,
  Loader2,
  Mic,
  Plus,
  Reply,
  Square,
  Upload,
  X,
} from 'lucide-react';
import { Popover } from '@base-ui/react/popover';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { message } from '@/lib/api';
import { isSelectableModel, modelLabel } from '@/lib/model-picker';
import { hideUploadPaths } from '@/lib/chat-transcript';
import { uploadFile, transcribeWav } from './api';
import { recordWav, type DictationRecognition } from './voice';
import type {
  ChatDraft,
  DirectoryPayload,
  DraftUpdate,
  ExecutionMode,
  FollowUpRule,
  ModelRef,
  ThreadDetail,
} from './types';
import { NativeDialog, when } from './shared';

const GlassComposerAction = lazy(() =>
  import('./GlassComposerPilot').then((module) => ({ default: module.GlassComposerAction })),
);
const GlassComposerControls = lazy(() =>
  import('./GlassComposerPilot').then((module) => ({ default: module.GlassComposerControls })),
);

export interface ComposerSelection {
  assistant: string;
  executionMode: ExecutionMode;
  model: string;
  thinking: string;
}
export interface SendDraft {
  message: string;
  reference?: string;
}
export function ChatComposer({
  welcome,
  draft,
  setDraft,
  task,
  directory,
  selection,
  setSelection,
  sending,
  onSend,
  onPause,
  onSchedule,
  onBusyChange,
  focusToken,
  optionsOpen,
  onOptionsOpenChange: setOptionsOpen,
}: {
  welcome: boolean;
  draft: ChatDraft;
  setDraft: (draft: DraftUpdate) => void;
  task?: ThreadDetail;
  directory: DirectoryPayload;
  selection: ComposerSelection;
  setSelection: (selection: ComposerSelection) => void;
  sending: boolean;
  onSend: (input: SendDraft) => Promise<void>;
  onPause: () => Promise<void>;
  onSchedule: (rule?: FollowUpRule) => void;
  onBusyChange: (busy: boolean) => void;
  focusToken: number;
  optionsOpen: boolean;
  onOptionsOpenChange: (open: boolean) => void;
}) {
  const glassPilot = new URLSearchParams(useLocation().search).get('glass') === '1';
  const [showHelp, setShowHelp] = useState(true);
  const text = useRef<HTMLTextAreaElement>(null),
    fileInput = useRef<HTMLInputElement>(null),
    uploadAttempt = useRef<{ file: File; id: string }>(undefined);
  const controller = useRef(new AbortController()),
    stopRecording = useRef<() => void>(undefined),
    recognition = useRef<DictationRecognition>(undefined);
  const [menu, setMenu] = useState(false),
    [pathDialog, setPathDialog] = useState(false),
    [path, setPath] = useState('');
  const [uploading, setUploading] = useState(false),
    [dragging, setDragging] = useState(false),
    [voice, setVoice] = useState<'idle' | 'recording' | 'transcribing'>('idle');
  const disabled =
    sending ||
    uploading ||
    voice !== 'idle' ||
    task?.archived ||
    Boolean(task?.userQuestion?.credential || task?.userQuestion?.browserSignIn);
  useEffect(() => {
    onBusyChange(uploading || voice !== 'idle');
  }, [uploading, voice, onBusyChange]);
  useEffect(() => () => onBusyChange(false), [onBusyChange]);
  useEffect(
    () => () => {
      controller.current.abort();
      if (recognition.current) {
        recognition.current.onresult = null;
        recognition.current.onerror = null;
        recognition.current.onend = null;
        recognition.current.abort();
      }
      stopRecording.current?.();
    },
    [],
  );
  useEffect(() => {
    if (text.current) {
      text.current.style.height = 'auto';
      text.current.style.height = Math.min(text.current.scrollHeight, 180) + 'px';
    }
  }, [draft.text, welcome, draft.reference]);
  useEffect(() => {
    if (focusToken) text.current?.focus();
  }, [focusToken]);
  async function attach(file: File) {
    if (disabled) return;
    const previous = uploadAttempt.current;
    const attempt = previous?.file === file ? previous : { file, id: crypto.randomUUID() };
    uploadAttempt.current = attempt;
    setUploading(true);
    try {
      const saved = await uploadFile(file, attempt.id, controller.current.signal);
      setDraft((previous) => ({
        ...previous,
        reference: saved.reference,
        attachmentName: saved.name,
      }));
      uploadAttempt.current = undefined;
    } catch (error) {
      if (!controller.current.signal.aborted) toast.error(message(error));
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }
  const submit = () => {
    if (disabled || (!draft.text.trim() && !draft.reference)) return;
    const body = draft.text.trim() || '请查看这份资料。';
    return onSend({
      message: draft.quote ? '> ' + draft.quote.replace(/\n/g, '\n> ') + '\n\n' + body : body,
      ...(draft.reference ? { reference: draft.reference } : {}),
    });
  };
  const send = () => void submit()?.catch((error) => toast.error(message(error)));
  async function dictate() {
    if (voice === 'recording') {
      recognition.current?.stop();
      stopRecording.current?.();
      return;
    }
    const Speech = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    const useRecording = directory.voiceNoteAvailable && !!navigator.mediaDevices?.getUserMedia && typeof AudioContext !== 'undefined';
    if (!Speech && !useRecording) {
      toast.error('此浏览器不支持语音输入，请配置语音转写或使用 Chrome / Edge。');
      return;
    }
    setVoice('recording');
    if (Speech && !useRecording) {
      const capture = new Speech();
      recognition.current = capture;
      capture.lang = 'zh-CN';
      capture.interimResults = false;
      capture.continuous = false;
      capture.onresult = (event) => {
        const words = Array.from(
          { length: event.results.length },
          (_, index) => event.results[index]?.[0]?.transcript ?? '',
        ).join('');
        setDraft((previous) => ({
          ...previous,
          text: (previous.text ? previous.text + ' ' : '') + words,
        }));
      };
      capture.onerror = (event) => {
        if (event.error !== 'aborted') toast.error('语音输入未完成：' + event.error);
      };
      capture.onend = () => {
        setVoice('idle');
        recognition.current = undefined;
      };
      try {
        capture.start();
      } catch (error) {
        setVoice('idle');
        toast.error(message(error));
      }
      return;
    }
    try {
      const wav = await recordWav((stop) => {
        stopRecording.current = stop;
      }, controller.current.signal);
      setVoice('transcribing');
      const result = await transcribeWav(wav, controller.current.signal);
      setDraft((previous) => ({
        ...previous,
        text: (previous.text ? previous.text + ' ' : '') + result.text,
      }));
    } catch (error) {
      if (!controller.current.signal.aborted) toast.error(message(error));
    } finally {
      setVoice('idle');
      stopRecording.current = undefined;
    }
  }
  const explicitModel = selection.model && directory.models.find(
    (model) => JSON.stringify({ provider: model.provider, modelId: model.modelId }) === selection.model,
  );
  const selectedModel = explicitModel ||
    directory.models.find(
      (model) =>
        model.provider === directory.model?.provider && model.modelId === directory.model?.modelId,
    );
  const stopping = task?.status === 'running' && !draft.text.trim() && !draft.reference;
  const assistantName = task?.assistant?.name ?? directory.assistants.find(
    (assistant) => assistant.id + '@' + assistant.revision === selection.assistant,
  )?.name ?? 'Kada';
  const executionMode = task?.executionMode ?? selection.executionMode;
  const followUp = task && !task.archived && ['answered', 'completed'].includes(task.status) ? task.followUp : null;
  const showSend = Boolean(stopping || sending || draft.text.trim() || draft.reference);
  function schedule(rule?: FollowUpRule) {
    setMenu(false);
    onSchedule(rule);
  }
  const executionControl = (
    <label className="native-field">
      执行模式
      <select
        aria-label="执行模式"
        value={selection.executionMode}
        disabled={disabled}
        onChange={(event) => setSelection({
          ...selection,
          executionMode: event.target.value === 'direct' ? 'direct' : 'confirm',
        })}
      >
        <option value="direct">直接执行</option>
        <option value="confirm">先确认方案</option>
      </select>
    </label>
  );
  const actionButton = stopping ? (
    <Button
      size="icon"
      className="native-send"
      data-action="stop"
      aria-label="停止生成"
      onClick={() => void onPause().catch((error) => toast.error(message(error)))}
    >
      <Square className="size-3.5" fill="currentColor" />
    </Button>
  ) : (
    <Button
      size="icon"
      className="native-send"
      aria-label="发送消息"
      data-testid="send-message"
      disabled={disabled || (!draft.text.trim() && !draft.reference)}
      onClick={send}
    >
      {sending ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-5" />}
    </Button>
  );
  return (
    <div className="native-composer-wrap">
      <div
        data-testid="chat-composer"
        className="native-composer relative"
        data-dragging={dragging}
        onDragOver={(event) => {
          if (event.dataTransfer.types.includes('Files')) {
            event.preventDefault();
            setDragging(true);
          }
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files[0];
          if (file) void attach(file);
        }}
      >
        {dragging && (
          <div className="native-composer-drop pointer-events-none absolute inset-0 z-10 grid place-items-center text-sm">
            <span className="flex items-center gap-2">
              <Upload />
              松开以添加文件
            </span>
          </div>
        )}
        {draft.quote && (
          <div
            className="native-quote-preview flex items-start gap-2 text-xs text-muted-foreground"
            data-testid="quote-preview"
          >
            <Reply className="size-3.5" />
            <span className="line-clamp-2 flex-1 break-words">{draft.quote}</span>
            <Button variant="ghost" size="icon-sm"
              className="native-icon"
              aria-label="取消引用"
              onClick={() => setDraft({ ...draft, quote: '' })}
            >
              <X className="size-3" />
            </Button>
          </div>
        )}
        {draft.reference && (
          <div className="native-pending-reference flex">
            <span className="native-chip max-w-full" data-testid="pending-attachment">
              <FileText className="size-3.5" />
              <span className="truncate">
                {draft.attachmentName || hideUploadPaths(draft.reference).split(/[\\/]/).at(-1)}
              </span>
              <Button variant="ghost" size="icon-sm"
                aria-label="移除附件"
                disabled={disabled}
                onClick={() => setDraft({ ...draft, reference: '', attachmentName: '' })}
              >
                <X className="size-3.5" />
              </Button>
            </span>
          </div>
        )}
        {uploading && (
          <p
            className="flex items-center gap-2 px-2 py-1 text-xs text-muted-foreground"
            role="status"
          >
            <Loader2 className="size-3 animate-spin" />
            正在添加文件…
          </p>
        )}
        <div className="native-composer-row">
          <Popover.Root open={menu} onOpenChange={setMenu}>
            <Popover.Trigger
              render={<Button variant="ghost" size="icon" className="native-composer-icon" />}
              aria-label={followUp ? '添加附件或定时跟进' : '添加附件'}
              disabled={disabled}
            >
              <Plus />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side="top" align="start" sideOffset={8} className="native-popover-positioner">
                <Popover.Popup className="native-popover native-attachment-menu" aria-label="添加到会话">
                  <Button
                    variant="ghost"
                    className="native-menu-action"
                    onClick={() => {
                      setMenu(false);
                      fileInput.current?.click();
                    }}
                  >
                    <Upload className="size-4" />
                    上传文件
                    <span className="ml-auto text-xs text-muted-foreground">≤ 5 MiB</span>
                  </Button>
                  <Button
                    variant="ghost"
                    className="native-menu-action"
                    onClick={() => {
                      setMenu(false);
                      setPath(draft.reference);
                      setPathDialog(true);
                    }}
                  >
                    <FolderOpen className="size-4" />
                    引用工作区文件
                  </Button>
                  {followUp && <>
                    <Button variant="ghost" className="native-menu-action" onClick={() => schedule()}>
                      <CalendarClock />定时跟进
                    </Button>
                    {followUp.routines.map(rule => (
                      <Button key={rule.id} variant="ghost" className="native-menu-action"
                        onClick={() => schedule(rule)}>
                        <span className="min-w-0 truncate">{rule.objective}</span>
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                          {rule.status === 'scheduled' ? when(rule.nextRunAt) :
                            rule.status === 'paused' ? '已暂停' : rule.status === 'cancelled' ? '已取消' : '已结束'}
                        </span>
                      </Button>
                    ))}
                  </>}
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
          <input
            ref={fileInput}
            type="file"
            className="hidden"
            aria-label="上传本地文件"
            data-testid="upload-input"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void attach(file);
            }}
          />
          <textarea
            id="native-message"
            data-testid="composer-input"
            ref={text}
            aria-label={`发送给 ${assistantName}`}
            rows={1}
            maxLength={32000}
            value={draft.text}
            readOnly={disabled}
            onChange={(event) => setDraft({ ...draft, text: event.target.value })}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing &&
                event.keyCode !== 229
              ) {
                event.preventDefault();
                send();
              }
            }}
            placeholder={task?.archived ? '会话已归档' : task?.userQuestion ? '输入答复' : '消息'}
          />
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className={`native-composer-icon ${voice === 'recording' ? 'native-recording' : ''}`}
            disabled={sending || uploading || voice === 'transcribing' || task?.archived}
            aria-label={
              voice === 'recording'
                ? '停止录音'
                : voice === 'transcribing'
                  ? '正在转写'
                  : '语音输入'
            }
            onClick={() => void dictate()}
          >
            {voice === 'transcribing' ? (
              <Loader2 className="animate-spin" />
            ) : voice === 'recording' ? (
              <Square className="size-3.5" />
            ) : (
              <Mic className="size-4" />
            )}
          </Button>
          {showSend && (glassPilot ? (
            <Suspense fallback={actionButton}>
              <GlassComposerAction
                stopping={Boolean(stopping)}
                disabled={stopping ? false : Boolean(disabled || (!draft.text.trim() && !draft.reference))}
                onAction={stopping ? onPause : submit}
                resetKey={draft.text + '\0' + draft.reference}
              />
            </Suspense>
          ) : (
            actionButton
          ))}
        </div>
      </div>
      <NativeDialog open={optionsOpen} onOpenChange={setOptionsOpen}
        title={task ? '会话信息' : '会话选项'}
        description={task ? '本次会话的设置和用量' : '选择新会话使用的助手和模型'}>
        <div className="native-session-options">
                {task ? (
                  <dl className="native-session-details">
                    <div><dt>助手</dt><dd>{assistantName}</dd></div>
                    <div><dt>执行模式</dt><dd>{executionMode === 'direct' ? '直接执行' : '先确认方案'}</dd></div>
                    <div><dt>模型</dt><dd>{task.model ? modelLabel(task.model) : '默认模型'}</dd></div>
                    <div><dt>思考强度</dt><dd>{task.thinkingLevel ?? '默认思考'}</dd></div>
                    <div><dt>用量</dt><dd>{task.budget.totalTokens.toLocaleString()} tokens</dd></div>
                    {task.budget.priceKnown && <div><dt>预估费用</dt><dd>${task.budget.estimatedCostUsd.toFixed(3)}</dd></div>}
                  </dl>
                ) : (
                  <div className="native-session-fields">
                    <label className="native-field">
                      助手
                      <select
                        aria-label="选择助手"
                        value={selection.assistant}
                        disabled={disabled}
                        onChange={(event) => setSelection({ ...selection, assistant: event.target.value })}
                      >
                        <option value="">Kada</option>
                        {directory.assistants.map((assistant) => (
                          <option key={assistant.id} value={assistant.id + '@' + assistant.revision}>
                            {assistant.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    {glassPilot ? (
                      <Suspense fallback={executionControl}>
                        <GlassComposerControls
                          disabled={Boolean(disabled)}
                          executionMode={selection.executionMode}
                          onExecutionModeChange={(executionMode) => setSelection({ ...selection, executionMode })}
                          showHelp={showHelp}
                          onShowHelpChange={setShowHelp}
                        />
                      </Suspense>
                    ) : executionControl}
                    <p className="native-mode-description">
                      {selection.executionMode === 'direct'
                        ? '日常任务直接处理，需要授权时再询问。'
                        : '你确认方案后再开始。'}
                    </p>
                    <label className="native-field">
                      模型
                      <select
                        aria-label="本次会话模型"
                        value={selection.model}
                        disabled={disabled}
                        onChange={(event) => setSelection({ ...selection, model: event.target.value, thinking: '' })}
                      >
                        <option value="">默认模型</option>
                        {selection.model && !explicitModel && <option value={selection.model}>当前目录不可用</option>}
                        {directory.models.filter(model => model === explicitModel || isSelectableModel(model)).map((model) => (
                          <option
                            key={model.provider + ':' + model.modelId}
                            value={JSON.stringify({ provider: model.provider, modelId: model.modelId } satisfies ModelRef)}
                          >
                            {modelLabel(model)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="native-field">
                      思考强度
                      <select
                        aria-label="思考强度"
                        value={selection.thinking}
                        disabled={disabled}
                        onChange={(event) => setSelection({ ...selection, thinking: event.target.value })}
                      >
                        <option value="">默认思考</option>
                        {selectedModel?.thinkingLevels?.map((level) => <option key={level}>{level}</option>)}
                      </select>
                    </label>
                  </div>
                )}
                {task && glassPilot && (
                  <Suspense fallback={null}>
                    <GlassComposerControls
                      disabled={Boolean(disabled)}
                      onExecutionModeChange={(executionMode) => setSelection({ ...selection, executionMode })}
                      showHelp={showHelp}
                      onShowHelpChange={setShowHelp}
                    />
                  </Suspense>
                )}
          {!task && (!glassPilot || showHelp) && <p className="native-composer-help">Enter 发送 · Shift + Enter 换行</p>}
        </div>
      </NativeDialog>
      {voice === 'recording' && <p className="native-composer-recording" role="status">正在录音 · 点击麦克风结束</p>}
      <NativeDialog
        open={pathDialog}
        onOpenChange={setPathDialog}
        title="引用工作区文件"
        description="填写相对于当前工作区的文件路径。"
      >
        <label className="native-field">
          文件路径
          <input
            autoFocus
            value={path}
            onChange={(event) => setPath(event.target.value)}
            placeholder="docs/report.md"
          />
        </label>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setPathDialog(false)}>
            取消
          </Button>
          <Button
            disabled={!path.trim() || /[\r\n\0]/.test(path) || path.length > 4096}
            onClick={() => {
              setDraft({
                ...draft,
                reference: path.trim(),
                attachmentName: path.split(/[\\/]/).at(-1) ?? path,
              });
              setPathDialog(false);
            }}
          >
            引用文件
          </Button>
        </div>
      </NativeDialog>
    </div>
  );
}
