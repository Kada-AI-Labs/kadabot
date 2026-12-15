import { ChatMarkdown } from '@/components/chat-markdown/markdown.web';
import '@/components/chat-markdown/kada-markdown.css';

export function Prose({ text, streaming = false, className = '' }: {
  html?: string; text: string; streaming?: boolean; className?: string;
}) {
  return <div className={`native-prose ${className}`}><ChatMarkdown streaming={streaming}>{text}</ChatMarkdown></div>;
}
