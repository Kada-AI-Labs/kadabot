// Verbatim MIT components and their type boundary: third_party/LiquidGlass/SOURCES.json.
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { Switch as GlassSwitch } from '@/components/liquid-glass/controls/Switch';
import { ArrowUp, Square } from 'lucide-react';
import { toast } from 'sonner';
import { message } from '@/lib/api';
import type { ExecutionMode } from './types';
import './glass-composer-pilot.css';

export function GlassComposerAction({
  stopping,
  disabled,
  onAction,
  resetKey,
}: {
  stopping: boolean;
  disabled: boolean;
  onAction: () => unknown;
  resetKey: string;
}) {
  return (
    <GlassActionButton
      key={stopping ? 'stop' : 'send'}
      size="sm"
      material="tinted"
      className="relative bg-[var(--chat-accent)] text-white"
      aria-label={stopping ? '停止生成' : '发送消息'}
      data-testid={stopping ? 'glass-stop' : 'send-message'}
      disabled={disabled}
      icon={stopping ? <Square /> : <ArrowUp />}
      pendingLabel={stopping ? '停止中' : '发送中'}
      successLabel={stopping ? '已停止' : '已发送'}
      errorLabel="重试"
      resetKey={resetKey}
      resetAfter={1200}
      onAction={onAction}
      onActionError={(error) => toast.error(message(error))}
    >
      {stopping ? '停止' : '发送'}
    </GlassActionButton>
  );
}

export function GlassComposerControls({
  executionMode,
  disabled,
  onExecutionModeChange,
  showHelp,
  onShowHelpChange,
}: {
  executionMode?: ExecutionMode;
  disabled: boolean;
  onExecutionModeChange: (mode: ExecutionMode) => void;
  showHelp: boolean;
  onShowHelpChange: (show: boolean) => void;
}) {
  return (
    <div
      className="glass-composer-pilot mb-3 flex flex-wrap items-center justify-between gap-3"
      data-testid="glass-composer-pilot"
    >
      {executionMode && (
        <fieldset disabled={disabled} className="contents">
          <GlassTabs
            aria-label="执行模式"
            size="sm"
            value={executionMode}
            onValueChange={onExecutionModeChange}
            options={[
              { value: 'direct', label: '直接执行' },
              { value: 'confirm', label: '先确认方案' },
            ]}
            highlightClassName="bg-white dark:bg-neutral-700"
          />
        </fieldset>
      )}
      <GlassSwitch
        checked={showHelp}
        onChange={onShowHelpChange}
        label="键盘提示"
        size="sm"
      />
    </div>
  );
}
