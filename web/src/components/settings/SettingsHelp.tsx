import { Popover } from '@base-ui/react/popover';
import { Button } from '@/components/ui/button';
import { KadaIcon } from '@/components/ui/kada-icon';
import type { Panel } from './directory';

const help: Record<Panel['key'], string> = {
  appearance: '选「跟随系统」后，Kada 会随系统切换深浅色。开启「减弱动态效果」可以减少界面动画。',
  memory: '在对话中告诉助手想长期保留的偏好。打开「记录规则」里的「保存前询问」，可以先在「待确认」中审阅新记忆。',
  model: '在「账号与密钥」连接供应商，回到「当前模型」选择模型。点击「验证并保存」后，新会话将使用选定的模型。',
  modelLogin: '选择供应商后，按提示登录账号或填写 API 密钥。完成后，在「当前模型」中切换项目使用的模型。',
  dailyBudget: '限额按本机所有者的账户计算，所有项目共用。达到上限会暂停新的模型任务，重置时间以这里设置的时区为准。',
  mcp: '默认沿用全局工具。关闭后，可单独选择当前项目能用的工具。新会话使用保存后的范围。',
  connections: '先测试连接，再启用所需工具。「项目工具」可限定当前工作区的范围。没有可用的搜索密钥时，Kada 可使用项目中已启用、无需逐次批准的只读网页工具。',
  skills: 'Pi 读取包含 SKILL.md 的技能文件夹。开关只影响本工作区的新任务，已开始的任务保留原版本。导入前请核对来源和脚本。',
  logins: '可以保存网页登录资料或连接 Bitwarden。需要填充时，在「填充审批」选择对应的任务或群组，逐次确认。',
  templates: '选择已安装的模板查看它提供的方法。还没有模板时，先在当前项目中安装模板。',
  pages: '点「保存页面」添加页面。保存后，选择列表中的页面查看详情。',
  channels: '展开渠道名称查看配置方法。手机连接和语音设置在「手机与语音」，配对结果在「已配对设备」。',
  computers: '先连接要执行工作的电脑，或在「云电脑」中准备设备，再新建派工。选择派工记录可以查看进度。',
  cloudComputers: '在运行 Kada 的电脑上配置云服务商和凭据。创建或操作云电脑前，请核对预览中的设备与操作范围。',
  subscriptions: '事件任务决定收到事件后做什么，订阅决定哪些事件会触发任务。先配置服务，再将订阅关联到事件任务。',
  gmailWatches: '登录 Google 后，Kada 每分钟查看新邮件。首次同步只记录起点。账号由本机项目共用，通知和助手规则按项目保存。',
  calendarWatches: '登录 Google 后，选择要监听的日历。首次同步和更换日历时只记录起点，之后的变化才会触发本项目的规则。',
  teaching: '先在录制电脑上授权桌面驱动，再新建示范。结束录制后，检查步骤和敏感信息，再保存为技能。',
};

export function SettingsHelp({ panel, title }: { panel: Panel['key']; title: string }) {
  return <Popover.Root>
    <Popover.Trigger render={<Button variant="ghost" size="icon" className="settings-help-trigger" />}
      aria-label={title + '使用说明'} title="使用说明">
      <span aria-hidden="true">?</span>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner side="bottom" align="end" sideOffset={6} className="settings-help-position">
        <Popover.Popup className="settings-help">
          <Popover.Title><KadaIcon name={panel} />{title}</Popover.Title>
          <Popover.Description>{help[panel]}</Popover.Description>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
}
