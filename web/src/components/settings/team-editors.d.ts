import type { Team, TeamsState } from '@/lib/teams';
export const markup: string;
export const editorStyle: string;
export function mountTeamEditors(host: HTMLElement, options: {
  state: TeamsState; team: Team; labels: Record<string, string>;
  request: (path: string, method?: string, body?: unknown) => Promise<unknown>;
  refresh: () => Promise<Team>;
  draft: (state: { dirty: boolean; busy: boolean }) => void;
  report: (text: string, error?: boolean) => void;
  workflowSaved: (id: string) => void;
}): { update(state: TeamsState, team: Team): void; destroy(): void };
