// The member graph is shared by the editor and the saved team. The first pin
// is the visual hub. Workflow edges and execution order belong to TeamEditors.
import { useLayoutEffect, useRef, useState } from 'react';
import { Check, CircleDot, Plus, UserMinus, UsersRound } from 'lucide-react';
import { AssistantRoleAvatar } from '@/components/settings/AssistantRoleAvatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ListSearchInput } from '@/components/ui/list-search-input';
import { memberKey, teamLabels, type Member, type Team, type TeamsState } from '@/lib/teams';
import './team-canvas.css';

export type TeamDraft = { id?: string; revision?: number; title: string; members: (Member | null)[] };
export const emptyTeam: TeamDraft = { title: '', members: [null, null] };
const limit = 8;
const shortName = (path: string) => path.split(/[\\/]/).filter(Boolean).at(-1) || path;

function Avatar({ member }: { member: Member }) {
  return <AssistantRoleAvatar name={member.name} description={member.description} appearance={member.appearance} className="team-portrait" decorative />;
}

type Link = { path: string; x: number; y: number; endX: number; endY: number };

function measureLinks(host: HTMLElement): Link[] {
  const bounds = host.getBoundingClientRect();
  const [hub, ...peers] = [...host.querySelectorAll<HTMLElement>('.team-vertex')].map(node => node.getBoundingClientRect());
  if (!bounds.width || !hub) return [];
  const stacked = getComputedStyle(host).getPropertyValue('--stacked').trim() === '1';
  return peers.map(peer => {
    const left = peer.left < hub.left;
    const x = (stacked || left ? hub.left : hub.right) - bounds.left;
    const endX = (stacked || !left ? peer.left : peer.right) - bounds.left;
    const y = hub.top + hub.height / 2 - bounds.top;
    const endY = peer.top + peer.height / 2 - bounds.top;
    const mid = (x + endX) / 2;
    const path = stacked
      ? `M ${x} ${y} h -8 q -12 0 -12 12 V ${endY - 12} q 0 12 12 12 H ${endX}`
      : `M ${x} ${y} C ${mid} ${y}, ${mid} ${endY}, ${endX} ${endY}`;
    return { path, x, y, endX, endY };
  });
}

function Graph({ slots, state, busy, team, onNode }: {
  slots: (Member | null)[]; state: TeamsState; busy: boolean; team?: Team; onNode: (index: number) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<Link[]>([]);
  const [highlight, setHighlight] = useState<number>();
  const pair = slots.length === 2;
  const rows = Math.ceil((slots.length - 1) / 2);
  useLayoutEffect(() => {
    const element = host.current;
    if (!element) return;
    const draw = () => setLinks(measureLinks(element));
    draw();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(draw);
    observer.observe(element);
    for (const node of element.querySelectorAll('.team-vertex')) observer.observe(node);
    return () => observer.disconnect();
  }, [slots.length]);
  return <div className="team-graph-frame">
    <div className="team-graph" ref={host} data-pair={pair}>
      <svg aria-hidden="true" className="team-wires">
        {links.map(({ path, x, y, endX, endY }, i) => <g key={i}
          data-vacant={!slots[0] || !slots[i + 1]} data-highlight={highlight === 0 || highlight === i + 1}>
          <path d={path} /><circle cx={x} cy={y} r="3.25" /><circle cx={endX} cy={endY} r="3.25" />
        </g>)}
      </svg>
      <ul className="team-vertices" aria-label="团队成员" style={{ gridTemplateRows: `repeat(${rows * 2}, minmax(40px, 1fr))` }}>
        {slots.map((member, i) => {
          const hub = i === 0;
          const right = i % 2 === 1;
          const column = pair ? i + 1 : hub ? 2 : right ? 3 : 1;
          const row = hub ? `1 / span ${rows * 2}` : `${1 + Math.floor((i - 1) / 2) * 2 + (!right && slots.length % 2 === 0 ? 1 : 0)} / span 2`;
          const pin = member && memberKey(member, team?.workspace || state.workspace);
          const role = member && (state.assistants.find(item => memberKey(item, state.workspace) === pin) ?? member);
          const foreign = member?.workspace && member.workspace !== state.workspace;
          const rawModel = member?.model?.modelId || role?.model?.modelId;
          const model = rawModel && rawModel !== 'scripted' ? rawModel : undefined;
          const title = hub ? '协作中心' : '协作成员';
          const capabilities = role && (role.toolCount ?? 0) + (role.skillCount ?? 0);
          const active = team?.active && team.active.memberId === member?.id;
          const subtitle = active && team
            ? null
            : foreign
              ? shortName(member.workspace!)
              : model || role?.description?.trim() || (capabilities ? `${capabilities} 项能力` : '');
          const action = team && member ? `查看并向 ${member.name} 派活` : member ? `编辑${title} ${member.name}` : hub ? '选择协作中心' : '添加成员';
          return <li key={i} style={{ gridColumn: column, gridRow: row }}>
            <button type="button" className="team-vertex" aria-label={action} data-hub={hub} data-vacant={!member}
              disabled={busy || Boolean(team && team.control !== 'active')}
              onFocus={() => setHighlight(i)} onBlur={() => setHighlight(undefined)}
              onMouseEnter={() => setHighlight(i)} onMouseLeave={() => setHighlight(undefined)}
              onClick={() => onNode(i)}>
              {role ? <Avatar member={role} /> : <span className="team-vertex-plus"><Plus aria-hidden="true" /></span>}
              <span className="team-vertex-copy">
                <small>{title}{foreign && ' · 跨项目'}</small>
                <strong title={member?.name}>{member?.name || action}</strong>
                {member && ((active && team) || subtitle) && <small title={[model, role?.thinkingLevel, capabilities ? capabilities + ' 项能力' : '', role?.description].filter(Boolean).join(' · ')}>
                  {active && team ? <span className="success">{teamLabels[team.status] || team.status}</span> : subtitle}
                </small>}
              </span>
            </button>
          </li>;
        })}
      </ul>
    </div>
  </div>;
}

export function TeamMemberEditor({ draft, state, original, busy, onChange, onCancel, onSave, onAssistants }: {
  draft: TeamDraft; state: TeamsState; original?: Team; busy: boolean; onChange: (draft: TeamDraft) => void;
  onCancel: () => void; onSave: (members: Member[]) => void; onAssistants: () => void;
}) {
  const [index, setIndex] = useState<number>();
  const [query, setQuery] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const { members, title } = draft;
  const filled = members.filter((item): item is Member => item !== null);
  const used = new Set(filled.map(item => item.id));
  const choices = new Map(state.assistants.map(item => [memberKey(item, state.workspace), item]));
  for (const pin of original?.members ?? []) {
    const key = memberKey(pin, original!.workspace);
    if (!choices.has(key)) choices.set(key, pin);
  }
  const available = [...choices.values()].filter(item => !used.has(item.id));
  const canAdd = members.length < limit && filled.length === members.length && available.length > 0;
  const current = index === undefined ? undefined : members[index];
  const valid = filled.length >= 2 && filled.length <= limit && filled.length === members.length &&
    used.size === filled.length && Boolean(title.trim());
  const options = [...choices.values()].filter(item =>
    (!used.has(item.id) || item.id === current?.id) &&
    [item.name, item.description, item.workspace, item.model?.modelId].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const trigger = useRef<HTMLButtonElement | null>(null);
  function choose(i: number) {
    trigger.current = form.current?.querySelectorAll<HTMLButtonElement>('.team-vertex')[i] ?? null;
    setQuery('');
    setIndex(i);
  }
  function update(next: (Member | null)[]) {
    onChange({ ...draft, members: next });
    setIndex(undefined);
  }
  function swapHub(i: number) {
    const next = [...members];
    [next[0], next[i]] = [next[i]!, next[0]!];
    update(next);
  }
  return <form className="team-composer" ref={form} onSubmit={event => {
    event.preventDefault();
    if (valid && !busy && index === undefined) onSave(filled);
  }}>
    <div className="team-composer-head">
      <UsersRound aria-hidden="true" />
      <Input id="team-title" aria-label="团队名称" placeholder="团队名称" required maxLength={80}
        disabled={busy} value={title} onChange={event => onChange({ ...draft, title: event.target.value })} />
      <span className="team-count" role="status">{filled.length} / {limit} 位成员</span>
    </div>
    <Graph slots={canAdd ? [...members, null] : members} state={state} busy={busy} onNode={choose} />
    <div className="team-composer-foot">
      <span className="caption">{state.assistants.length < 2 && !original
        ? '至少需要两位助手才能组队' : filled.length < 2 ? '点击节点选择助手，至少 2 位' : '点击成员可更换或调整协作中心'}</span>
      <div className="action-row">
        {draft !== emptyTeam && <Button type="button" variant="ghost" disabled={busy} onClick={onCancel}>取消</Button>}
        <Button type="submit" data-primary="true" disabled={busy || !valid}>保存团队</Button>
      </div>
    </div>
    <Dialog open={index !== undefined} onOpenChange={open => { if (!open) setIndex(undefined); }}>
      <DialogContent className="team-chooser" finalFocus={() => trigger.current?.isConnected ? trigger.current : form.current?.querySelector<HTMLButtonElement>('.team-vertex') ?? null}>
        <DialogTitle>{index === 0 ? '选择协作中心' : current ? '编辑成员' : '添加成员'}</DialogTitle>
        <DialogDescription className="sr-only">选择一位助手填入当前节点</DialogDescription>
        {choices.size > 5 && <ListSearchInput label="搜索助手" placeholder="搜索助手或项目" query={query} setQuery={setQuery} />}
        <div className="team-candidates">
          {options.map(item => {
            const key = memberKey(item, state.workspace);
            const chosen = current && memberKey(current, state.workspace) === key;
            return <button type="button" className="team-candidate" key={key} disabled={busy} aria-pressed={Boolean(chosen)}
              onClick={() => {
                if (index === undefined) return;
                if (chosen) { setIndex(undefined); return; }
                const next = [...members];
                next[index] = item;
                update(next);
              }}>
              <Avatar member={item} />
              <span><strong>{item.name}</strong><small title={item.workspace || state.workspace}>
                {item.workspace && item.workspace !== state.workspace
                  ? `${shortName(item.workspace)} · 版本 ${item.revision}`
                  : item.description?.trim()
                    ? `${item.description.trim()} · 版本 ${item.revision}`
                    : `版本 ${item.revision}`}
              </small></span>
              {chosen && <Check aria-hidden="true" />}
            </button>;
          })}
          {!options.length && <p className="caption">{query ? '没有匹配的助手' : '暂无可添加的助手'}</p>}
        </div>
        {current && index !== undefined && <div className="team-chooser-actions">
          {index > 0 && members[0] && <Button type="button" variant="ghost" disabled={busy} onClick={() => swapHub(index)}>
            <CircleDot />设为协作中心
          </Button>}
          <Button type="button" variant="ghost" disabled={busy} className="team-remove" onClick={() => {
            const next = [...members];
            if (next.length === 2) next[index] = null;
            else next.splice(index, 1);
            update(next);
          }}><UserMinus />移除成员</Button>
        </div>}
        {!options.length && !query && <Button type="button" variant="outline" disabled={busy} onClick={() => {
          setIndex(undefined);
          onAssistants();
        }}>管理助手</Button>}
      </DialogContent>
    </Dialog>
  </form>;
}

export function TeamTopology({ team, state, pendingCount, busy, onMember, onPending }: {
  team: Team; state: TeamsState; pendingCount: number; busy: boolean; onMember: (id: string) => void; onPending: () => void;
}) {
  const taskCount = team.messages.filter(row => row.role === 'user').length;
  return <section className="team-topology-stage">
    {(taskCount > 0 || pendingCount > 0) && <div className="topology-heading">
      {taskCount > 0 && <span className="caption">{taskCount} 项任务</span>}
      {pendingCount > 0 && <Button className="pending-link" variant="ghost" onClick={onPending}>{pendingCount} 项需要你处理 →</Button>}
    </div>}
    <Graph slots={team.members} state={state} team={team} busy={busy} onNode={i => onMember(team.members[i]!.id)} />
  </section>;
}
