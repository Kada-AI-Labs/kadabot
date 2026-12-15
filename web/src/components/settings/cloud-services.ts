import { Box, Monitor } from 'lucide-react';
export * as cloudEditor from './cloudComputers-editor';
import './cloudComputers-editor.css';

export const cloudRoute = 'cloudComputers';
export const services = {
  e2b: { name: 'E2B', title: 'E2B 云沙箱', use: '代码与数据分析', icon: Box, api: 'https://api.e2b.dev', placeholder: '粘贴 E2B API 密钥' },
  boat: { name: 'Boat', title: 'Boat 云桌面', use: '网页与桌面操作', icon: Monitor, api: 'https://boat.dev/api/v1', placeholder: '粘贴 Boat API 令牌' },
};
export type Service = keyof typeof services;
export type CloudConnection = {
  id: string; name: string; provider: Service; api: string; domain?: string; template?: string;
  source: 'config' | 'local'; credentialSource: 'local' | 'env' | 'none'; credentialAvailable: boolean; hasLocalCredential: boolean;
};
export type CloudState = {
  workspace: string; providers: CloudConnection[]; resources: unknown[]; work: unknown[]; operations: unknown[]; recoveries: unknown[];
};

// Adding a second account must never rotate the first account's key.
export function connectionDefaults(provider: Service, providers: CloudConnection[]) {
  const service = services[provider];
  let id: string = provider;
  for (let index = 2; providers.some(item => item.id === id); index++) id = provider + '-' + index;
  return { id, provider, name: service.name + (id === provider ? '' : ' ' + id.slice(provider.length + 1)),
    api: service.api, domain: 'e2b.dev', template: 'desktop' };
}
