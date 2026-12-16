import { ExternalLink, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CopyActionButton } from './SettingsPrimitives';

export function OAuthLink({ url, label, primary = true }: { url: string; label: string; primary?: boolean }) {
  return <>
    <div className="auth-url">
      <Button data-primary={primary ? 'true' : undefined} variant={primary ? 'default' : 'outline'} nativeButton={false}
        render={<a href={url} target="_blank" rel="noopener noreferrer" />}>
        {label} <ExternalLink />
      </Button>
      <CopyActionButton text={url} copyLabel="复制链接" aria-label="复制授权地址" />
    </div>
    <span className="oauth-host"><Globe aria-hidden="true" />{new URL(url).host}</span>
  </>;
}
