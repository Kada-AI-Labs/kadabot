import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';
import { createLocalBrowserSessions, sessionLifetime } from './local-browser-sessions.js';

// Only a redeemed workbench session survives a service restart. One-use links
// and all per-page grants remain local to the process that issued them.
export function createWorkbenchSessions(origin: string, daemonToken: string) {
  const tickets = createLocalBrowserSessions();
  const key = hkdfSync('sha256', Buffer.from(daemonToken, 'hex'), Buffer.from(origin), 'kada/workbench/session/v1', 32);
  return {
    ticket: tickets.ticket,
    exchange(ticket: unknown) {
      const workspace = tickets.consumeTicket(ticket);
      if (!workspace) return;
      const nonce = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', key, nonce);
      const data = cipher.update(JSON.stringify({ workspace, expiresAt: Date.now() + sessionLifetime }), 'utf8');
      return Buffer.concat([nonce, data, cipher.final(), cipher.getAuthTag()]).toString('base64url');
    },
    scope(authorization?: string): string | undefined {
      const token = authorization?.replace(/^Bearer /, '');
      if (!token || token.length > 16000 || !/^[A-Za-z0-9_-]+$/.test(token)) return;
      const bytes = Buffer.from(token, 'base64url');
      if (bytes.length <= 28 || bytes.toString('base64url') !== token) return;
      try {
        const cipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
        cipher.setAuthTag(bytes.subarray(-16));
        const data = Buffer.concat([cipher.update(bytes.subarray(12, -16)), cipher.final()]);
        const grant = JSON.parse(data.toString('utf8'));
        if (typeof grant.workspace === 'string' && grant.expiresAt > Date.now()) return grant.workspace;
      } catch { return; }
    },
  };
}
