import type { CSSProperties } from 'react';
import procurementIcon from '@/assets/assistant-roles/procurement.webp';
import briefingIcon from '@/assets/assistant-roles/briefing.webp';
import coordinatorIcon from '@/assets/assistant-roles/coordinator.webp';
import researcherIcon from '@/assets/assistant-roles/researcher.webp';
import financeIcon from '@/assets/assistant-roles/finance.webp';
import writerIcon from '@/assets/assistant-roles/writer.webp';
import reviewerIcon from '@/assets/assistant-roles/reviewer.webp';
import deliveryIcon from '@/assets/assistant-roles/delivery.webp';
import dataIcon from '@/assets/assistant-roles/data.webp';

export type AssistantRoleAppearance = {
  color?: string;
  avatar?: string | { mime: string; data: string; crop?: 'circle' | 'rounded' | 'square' } | null;
} | null;

const ROLE_ICON_LIST = [
  procurementIcon,
  briefingIcon,
  coordinatorIcon,
  researcherIcon,
  financeIcon,
  writerIcon,
  reviewerIcon,
  deliveryIcon,
  dataIcon,
] as const;

const ROLE_MATCHERS: [RegExp, string][] = [
  [/采购|比价|比选|供应商|供应链|商务|procure|vendor|purchas/i, procurementIcon],
  [/财务|预算|成本|报表|会计|金融|报价|税务|finance|budget|account|cost/i, financeIcon],
  [/周报|纪要|会议|日报|速览|简报|秘书|总结|brief|minute|weekly|digest|summary/i, briefingIcon],
  [/协调|统筹|调度|经理|项目管理|组织|coordinat|manager|orchestr/i, coordinatorIcon],
  [/资料|研究|调研|检索|文献|情报|洞察|research|investigat|study/i, researcherIcon],
  [/报告|撰写|写作|文案|编辑|文档|起草|稿件|writ|report|draft|copy|edit/i, writerIcon],
  [/复核|审核|质量|质检|测试|审计|合规|安全|法务|review|audit|qa|quality|verify|legal/i, reviewerIcon],
  [/交付|发布|部署|执行|运维|客服|跟进|deliver|deploy|ops|release|support/i, deliveryIcon],
  [/数据|整理|表格|代码|开发|工程|编程|分析|data|sheet|code|dev|engineer|clean/i, dataIcon],
];

function stableHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function resolveAssistantRoleIcon(name: string, description?: string): string {
  const primary = name.trim();
  const secondary = description?.trim() ?? '';
  for (const [pattern, icon] of ROLE_MATCHERS) {
    if (primary && pattern.test(primary)) return icon;
  }
  for (const [pattern, icon] of ROLE_MATCHERS) {
    if (secondary && pattern.test(secondary)) return icon;
  }
  const seed = primary || secondary || 'assistant';
  return ROLE_ICON_LIST[stableHash(seed) % ROLE_ICON_LIST.length]!;
}

export function customAssistantAvatarUrl(appearance?: AssistantRoleAppearance): string | undefined {
  const avatar = appearance?.avatar;
  if (!avatar) return undefined;
  if (typeof avatar === 'string') {
    return avatar.startsWith('data:image/') ? avatar : undefined;
  }
  if (
    ['image/png', 'image/jpeg', 'image/webp'].includes(avatar.mime) &&
    typeof avatar.data === 'string' &&
    avatar.data.length <= 87384 &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(avatar.data)
  ) {
    return `data:${avatar.mime};base64,${avatar.data}`;
  }
  return undefined;
}

export function AssistantRoleAvatar({
  name,
  description,
  appearance,
  className = 'assistant-avatar',
  large = false,
  decorative = false,
}: {
  name: string;
  description?: string;
  appearance?: AssistantRoleAppearance;
  className?: string;
  large?: boolean;
  decorative?: boolean;
}) {
  const customUrl = customAssistantAvatarUrl(appearance);
  const src = customUrl ?? resolveAssistantRoleIcon(name, description);
  const crop =
    appearance?.avatar && typeof appearance.avatar === 'object' ? appearance.avatar.crop : undefined;
  const borderRadius =
    customUrl && crop
      ? crop === 'circle'
        ? '50%'
        : crop === 'rounded'
          ? '12px'
          : '0'
      : undefined;
  const style: CSSProperties = {
    ...(borderRadius ? { borderRadius } : {}),
    ...(appearance?.color
      ? { boxShadow: `inset 0 0 0 1.5px var(--appearance-${appearance.color})` }
      : {}),
  };

  return (
    <span
      className={`${className}${large ? ' avatar-large' : ''}`}
      aria-hidden={decorative || undefined}
      style={style}
    >
      <img src={src} alt={decorative ? '' : `${name}的图标`} draggable={false} />
    </span>
  );
}
