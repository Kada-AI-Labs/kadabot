import chat from '@/assets/kada-icons/new.png?no-inline';
import search from '@/assets/kada-icons/search.png?no-inline';
import inbox from '@/assets/kada-icons/inbox.png?no-inline';
import ideas from '@/assets/kada-icons/ideas.png?no-inline';
import tasks from '@/assets/kada-icons/tasks.png?no-inline';
import library from '@/assets/kada-icons/library.png?no-inline';
import followups from '@/assets/kada-icons/followups.png?no-inline';
import dashboard from '@/assets/kada-icons/dashboard.png?no-inline';
import settings from '@/assets/kada-icons/settings.png?no-inline';
import appearance from '@/assets/kada-icons/appearance.png?no-inline';
import assistants from '@/assets/kada-icons/assistants.png?no-inline';
import memory from '@/assets/kada-icons/memory.png?no-inline';
import teams from '@/assets/kada-icons/teams.png?no-inline';
import model from '@/assets/kada-icons/model.png?no-inline';
import modelLogin from '@/assets/kada-icons/modelLogin.png?no-inline';
import dailyBudget from '@/assets/kada-icons/dailyBudget.png?no-inline';
import mcp from '@/assets/kada-icons/mcp.png?no-inline';
import connections from '@/assets/kada-icons/connections.png?no-inline';
import skills from '@/assets/kada-icons/skills.png?no-inline';
import logins from '@/assets/kada-icons/logins.png?no-inline';
import templates from '@/assets/kada-icons/templates.png?no-inline';
import pages from '@/assets/kada-icons/pages.png?no-inline';
import channels from '@/assets/kada-icons/channels.png?no-inline';
import computers from '@/assets/kada-icons/computers.png?no-inline';
import cloudComputers from '@/assets/kada-icons/cloudComputers.png?no-inline';
import organizations from '@/assets/kada-icons/organizations.png?no-inline';
import subscriptions from '@/assets/kada-icons/subscriptions.png?no-inline';
import gmailWatches from '@/assets/kada-icons/gmailWatches.png?no-inline';
import calendarWatches from '@/assets/kada-icons/calendarWatches.png?no-inline';
import teaching from '@/assets/kada-icons/teaching.png?no-inline';

// Static imports let Vite fingerprint each PNG and catch missing artwork at build time.
const sources = {
  new: chat, search, inbox, ideas, tasks, library, followups, dashboard, settings,
  appearance, assistants, memory, teams, model, modelLogin, dailyBudget,
  mcp, connections, skills, logins, templates, pages, channels, computers,
  cloudComputers, organizations, subscriptions, gmailWatches, calendarWatches, teaching,
};

export function KadaIcon({ name, size = 20, monochrome = false }: { name: keyof typeof sources; size?: number; monochrome?: boolean }) {
  if (monochrome) return <span className="kada-mask" aria-hidden="true"
    style={{ width: size, height: size, maskImage: `url("${sources[name]}")` }} />;
  return <img className="kada-icon" src={sources[name]} width={size} height={size}
    alt="" aria-hidden="true" draggable={false} />;
}
