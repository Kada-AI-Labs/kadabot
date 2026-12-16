// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { customAssistantAvatarUrl, resolveAssistantRoleIcon } from './AssistantRoleAvatar';

describe('AssistantRoleAvatar icon resolution', () => {
  it('assigns distinct role icons across all core assistant roles', () => {
    const names = [
      '采购分析助手',
      '周报与纪要助手',
      '项目协调员',
      '资料研究员',
      '财务分析师',
      '报告撰写员',
      '质量复核员',
      '交付专员',
      '数据整理员',
    ];
    const resolved = names.map((name) => resolveAssistantRoleIcon(name));
    expect(new Set(resolved).size).toBe(9);
  });

  it('is deterministic for arbitrary custom assistant names', () => {
    expect(resolveAssistantRoleIcon('定制搭档 Alpha')).toBe(resolveAssistantRoleIcon('定制搭档 Alpha'));
  });

  it('preserves valid custom uploaded avatars and rejects invalid ones', () => {
    expect(
      customAssistantAvatarUrl({
        avatar: { mime: 'image/png', data: 'iVBORw0KGgo=', crop: 'circle' },
      }),
    ).toBe('data:image/png;base64,iVBORw0KGgo=');
    expect(customAssistantAvatarUrl({ avatar: 'https://evil.example/a.png' })).toBeUndefined();
  });
});
