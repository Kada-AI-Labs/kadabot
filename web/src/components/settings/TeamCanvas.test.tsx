// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { emptyTeam, TeamMemberEditor, type TeamDraft } from './TeamCanvas';
import type { Member, TeamsState } from '@/lib/teams';

const assistants: Member[] = Array.from({ length: 9 }, (_, i) => ({
  id: 'id-' + i, name: '助手' + i, revision: i + 1, workspace: i === 1 ? '/second' : '/work',
}));
const state: TeamsState = { workspace: '/work', teams: [], assistants };
const save = vi.fn<(members: Member[]) => void>();
let host: HTMLDivElement;
let root: Root;

function Editor({ initial, directory = state }: { initial: TeamDraft; directory?: TeamsState }) {
  const [draft, setDraft] = useState(initial);
  return <TeamMemberEditor draft={draft} state={directory} busy={false} onChange={setDraft}
    onCancel={() => setDraft(initial)} onSave={save} onAssistants={() => {}} />;
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  save.mockClear();
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

const nodes = () => [...host.querySelectorAll<HTMLButtonElement>('.team-vertex')];
const submit = () => host.querySelector<HTMLButtonElement>('button[type=submit]')!;
const choices = () => [...document.querySelectorAll<HTMLButtonElement>('.team-candidate')];
async function click(button: HTMLButtonElement) {
  expect(button).toBeDefined();
  await act(async () => button.click());
}
async function choose(index: number, name: string) {
  await click(nodes()[index]!);
  await click(choices().find(b => b.textContent?.includes(name))!);
}
async function editAction(index: number, action: string) {
  await click(nodes()[index]!);
  await click([...document.querySelectorAll<HTMLButtonElement>('[role=dialog] button')].find(b => b.textContent === action)!);
}

it('fills the peer first, excludes the same identity at another revision, and saves in canvas order', async () => {
  const directory = { ...state, assistants: [...assistants, { ...assistants[1]!, name: '旧版本', revision: 1 }] };
  await act(async () => root.render(<Editor directory={directory} initial={{ ...emptyTeam, title: '评审' }} />));
  await choose(1, '助手1');
  expect(submit().disabled).toBe(true);
  expect(nodes()[0]!.textContent).toContain('选择协作中心');
  await click(nodes()[0]!);
  expect(choices().some(b => /旧版本|助手1/.test(b.textContent!))).toBe(false);
  await click(choices().find(b => b.textContent?.includes('助手0'))!);
  expect(submit().disabled).toBe(false);
  await click(submit());
  expect(save).toHaveBeenCalledExactlyOnceWith([assistants[0], assistants[1]]);
});

it('replaces, promotes and removes members without writing the original team', async () => {
  const members = assistants.slice(0, 3);
  await act(async () => root.render(<Editor initial={{ title: '分析组', members }} />));
  await choose(1, '助手5');
  await editAction(1, '设为协作中心');
  expect(nodes()[0]?.textContent).toContain('助手5');
  await editAction(2, '移除成员');
  await click(submit());
  expect(save).toHaveBeenCalledExactlyOnceWith([assistants[5], assistants[0]]);
  expect(members).toEqual(assistants.slice(0, 3));
  await editAction(0, '移除成员');
  expect(submit().disabled).toBe(true);
  expect(nodes()[1]?.textContent).toContain('助手0');
});

it('offers the eighth slot and does not allow a ninth', async () => {
  await act(async () => root.render(<Editor initial={{ title: '协作组', members: assistants.slice(0, 7) }} />));
  expect(nodes().at(-1)?.textContent).toContain('添加成员');
  await choose(7, '助手7');
  expect(nodes()).toHaveLength(8);
  expect(nodes().some(node => node.textContent?.includes('添加成员'))).toBe(false);
  await click(submit());
  expect(save).toHaveBeenCalledExactlyOnceWith(assistants.slice(0, 8));
});

it('does not submit a blank name or duplicate member IDs', async () => {
  await act(async () => root.render(<Editor initial={{ title: '  ', members: assistants.slice(0, 2) }} />));
  expect(submit().disabled).toBe(true);
  await act(async () => root.render(<Editor key="duplicate" initial={{ title: '同一人', members: [assistants[0]!, { ...assistants[0]!, revision: 2 }] }} />));
  expect(submit().disabled).toBe(true);
  await click(submit());
  expect(save).not.toHaveBeenCalled();
});
