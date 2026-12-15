import { Popover } from '@base-ui/react/popover';
import { Button } from '@/components/ui/button';
import { KadaIcon } from '@/components/ui/kada-icon';
import type { Panel } from './directory';

const help: Record<Panel['key'], string> = {
  appearance: '选「跟随系统」后，Kada 会随系统切换深浅色。下方的「常用工作区配置」可打开工作区设置。',
  assistants: '选中助手后，在「基础与指令」写下它的职责。在「模型与能力」选择模型和工具，保存后就能开始对话。',
  memory: '在对话中告诉助手想长期保留的偏好。打开「记录规则」里的「保存前询问」，可以先在「待确认」中审阅新记忆。',
  teams: '先在「我的助手」中准备至少两位助手，再创建团队。可以给成员分工，也可以按流程安排工作。',
  model: '在「账号与密钥」连接供应商，回到「当前模型」选择模型。检查连接通过后，保存到当前项目。',
  modelLogin: '选择供应商后，按提示登录账号或填写 API 密钥。完成后，在「当前模型」中切换项目使用的模型。',
  dailyBudget: '限额按本机所有者的账户计算，所有项目共用。达到上限会暂停新的模型任务，重置时间以这里设置的时区为准。',
  mcp: '关闭「使用全局工具设置」后，可以单独选择当前项目能用的工具。「MCP 连接」需要从 Kada 终端获取本机管理链接。',
  connections: '在本机添加 MCP 服务后，可以限制可用工具并指定哪些调用需要审批。项目的工具范围在「应用与工具」中设置。',
  skills: '按名称或来源查找技能。点名称查看说明，右边的开关决定助手能否使用这项技能。',
  logins: '可以保存网页登录资料或连接 Bitwarden。需要填充时，在「填充审批」选择对应的任务或群组，逐次确认。',
  templates: '选择已安装的模板查看它提供的方法。还没有模板时，先在当前项目中安装模板。',
  pages: '点「保存页面」添加页面。保存后，选择列表中的页面查看详情。',
  channels: '展开渠道名称查看配置方法。手机连接和语音设置在「手机与语音」，配对结果在「已配对设备」。',
  computers: '先连接要执行工作的电脑，或在「云电脑」中准备设备，再新建派工。选择派工记录可以查看进度。',
  cloudComputers: '在运行 Kada 的电脑上配置云服务商和凭据。创建或操作云电脑前，请核对预览中的设备与操作范围。',
  organizations: '创建或选择组织后，在组织内管理成员和权限。更改前请核对当前组织。',
  subscriptions: '事件任务决定收到事件后做什么，订阅决定哪些事件会触发任务。先配置服务，再将订阅关联到事件任务。',
  gmailWatches: '先在运行 Kada 的电脑上配置邮箱来源，再将通知关联到事件任务。登记前请确认该邮箱是否已有其他应用接收通知。',
  calendarWatches: '先在运行 Kada 的电脑上配置日历来源。首次同步只建立起点，之后的变化才会触发任务。',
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
