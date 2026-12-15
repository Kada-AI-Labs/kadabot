import { useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { teamLabels, type Team, type TeamsState } from '@/lib/teams';
import { markup, editorStyle, mountTeamEditors } from './team-editors.js';
import './team-editors.css';

type Props = { state: TeamsState; team: Team; refresh: () => Promise<Team>; onDraft: (state: { dirty: boolean; busy: boolean }) => void; report: (text: string, error?: boolean) => void; workflowSaved: (id: string) => void };
/** The mature canvas/routine editors own only this host; React owns navigation and room state. */
export function TeamEditors(props: Props) {
  const host = useRef<HTMLDivElement>(null), current = useRef(props);
  const runtime = useRef<ReturnType<typeof mountTeamEditors> | undefined>(undefined);
  current.current = props;
  useEffect(() => {
    if (!host.current) return;
    host.current.innerHTML = markup;
    const instance = mountTeamEditors(host.current, { state: current.current.state, team: current.current.team, labels: teamLabels,
      request: (path, method, body) => api('teams', path.replace(/^\//, ''), method, body),
      refresh: () => current.current.refresh(), draft: draft => current.current.onDraft(draft), report: (text, error) => current.current.report(text, error), workflowSaved: id => current.current.workflowSaved(id),
    });
    runtime.current = instance;
    return () => { instance.destroy(); runtime.current = undefined; };
  }, [props.team.id]);
  useEffect(() => { runtime.current?.update(props.state, props.team); }, [props.state, props.team]);
  return <div className="team-editors"><style>{editorStyle}</style><div ref={host} /></div>;
}
