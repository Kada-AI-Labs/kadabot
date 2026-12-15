import { ArrowRight, MoreHorizontal } from 'lucide-react';
import { KadaIcon } from '@/components/ui/kada-icon';
import { Popover } from '@base-ui/react/popover';
import { Button } from '@/components/ui/button';
import { SettingsPageHeader } from '@/components/settings/SettingsPrimitives';
import { CopyButton } from './shared';

const groups = [
  { title: '研究与写作', ideas: [
    { title: '读懂一份资料', description: '提炼关键结论，标出疑点和原文依据。', prompt: '请帮我阅读这份资料，整理关键结论、疑点和可以采取的行动。', icon: 'memory' },
    { title: '做一次深入研究', description: '比较不同方案，核对来源并给出建议。', prompt: '请围绕以下主题做一份有来源的研究报告，比较方案并给出建议：', icon: 'search' },
    { title: '写一份工作提案', description: '明确目标、范围、交付物和行动计划。', prompt: '请把以下想法整理成一份工作提案，包括目标、范围、交付物和行动计划：', icon: 'templates' },
  ] },
  { title: '工作与计划', ideas: [
    { title: '整理项目进展', description: '汇总已完成的交付、风险和待定事项。', prompt: '请整理当前工作区的项目进展，列出已完成事项、剩余风险与下一步。', icon: 'tasks' },
    { title: '准备分享大纲', description: '根据听众梳理分享主线，选好例子。', prompt: '请为以下主题准备一份分享大纲，标明听众、核心信息和每部分要用的例子：', icon: 'teaching' },
    { title: '从一个问题开始', description: '一起厘清问题和想要的结果。', prompt: '我有一个还不成熟的想法，请帮我梳理：', icon: 'ideas' },
  ] },
] as const;

export function IdeasView({ onPrompt }: { onPrompt: (text: string) => void }) {
  return <div className="native-view native-ideas-view" data-testid="ideas-view">
    <SettingsPageHeader title="点子" />
    {groups.map(group => <section className="native-idea-group" key={group.title}>
      <h2>{group.title}</h2>
      <ul>
        {group.ideas.map(idea => <li className="native-idea-row" key={idea.title}>
          <Button variant="ghost" className="native-idea" aria-label={'使用任务起点：' + idea.title} onClick={() => onPrompt(idea.prompt)}>
            <span className="collection-symbol native-idea-symbol"><KadaIcon name={idea.icon} size={18} monochrome /></span>
            <span className="native-idea-text"><strong>{idea.title}</strong><span>{idea.description}</span></span>
            <span className="native-idea-entry">使用起点 <ArrowRight aria-hidden="true" /></span>
          </Button>
          <Popover.Root>
            <Popover.Trigger render={<Button variant="ghost" size="icon" className="native-idea-more" />} aria-label={idea.title + '的更多操作'}><MoreHorizontal /></Popover.Trigger>
            <Popover.Portal><Popover.Positioner side="bottom" align="end" sideOffset={6} className="native-popover-positioner"><Popover.Popup className="native-popover native-tools-menu">
              <Button variant="ghost" className="native-menu-action" onClick={() => onPrompt(idea.prompt)}>使用这个起点</Button>
              <div className="native-idea-copy"><span>复制请求</span><CopyButton text={idea.prompt} label="复制请求" /></div>
            </Popover.Popup></Popover.Positioner></Popover.Portal>
          </Popover.Root>
        </li>)}
      </ul>
    </section>)}
  </div>;
}
