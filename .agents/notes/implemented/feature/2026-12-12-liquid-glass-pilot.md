# Agent Note: 默认关闭的 Liquid Glass 输入区试点

Status: implemented

## Problem

用户需要在 Kada 自己的界面判断液态玻璃的折射、按压和选择效果。官网截图不能说明它与当前工作台的关系。这个比较不应改变默认工作台或既有任务执行协议。

## Decision

只有工作台 URL 的 `glass` 查询值精确等于 `1` 时，输入区才按需加载玻璃组件。发送和停止调用现有操作。新会话的 GlassTabs 修改现有执行模式偏好，GlassSwitch 只切换当前输入区的键盘提示。已有任务不允许通过页签改变其执行模式。工作台内部选择会话、新建会话和发送后跳转保留显式开关；没有开关时，导航目标与原来相同。

源代码固定于 bilalgursen/liquid-glass 的 `4fe6b2cbaaedbd348cf7050851206888a5aff000`。引擎、组件及其传递依赖共 17 个文件按字节保留。MIT 许可证、署名、UI SDK 的 Apache-2.0 许可证和逐文件摘要见 `third_party/LiquidGlass/`。原始 shader 与 spring 常量不作修改。输入区外的布局、ChatMarkdown、SSE、Pi 会话及权限保持原实现。

上游启用 TypeScript strict，但没有启用 `noUncheckedIndexedAccess`。独立 `web/tsconfig.liquid-glass.json` 以上游设置检查复制的源码并生成声明。Kada 的类型解析使用这些声明，自身继续保留 strict 和 `noUncheckedIndexedAccess`。这个边界避免修改上游文件或降低应用检查强度。

上游 Switch 只有 canvas。局部 CSS 在 canvas 下方绘制轨道和滑块，覆盖首帧和 WebGL2 不可用的情况。按钮和页签保留上游自身的 CSS 回退。主题继续由 `data-theme` 和工作台变量提供。

## Alternatives considered

专用 `/glass-pilot` 路由能隔离演示数据，但不能直接检验用户当前的发送、停止和执行模式操作。本次使用真实 ChatComposer 并保留 URL 开关。

只使用 GlassButton 能少带入 sweep、gather 和 wave 的传递依赖。此次选择 GlassActionButton，因为试点需要展示异步操作时分离液滴合并的行为。调用不启用 sweep；保留这些文件是保持原始 import 与源码字节不变所需。

调整上游数组访问或关闭应用的严格索引检查都能消除初次类型错误。前者破坏逐字复制要求，后者降低既有代码的检查强度，因此使用独立编译设置与生成声明。

## Consequences

用户可通过 URL 比较同一个输入区。关闭开关时不加载试点 chunk，也不创建玻璃 canvas。开启后多加载 UI SDK 和玻璃代码，并增加一个约 268 kB 的延迟加载 JavaScript chunk。上游升级后须重新固定提交、复制文件、生成声明并更新摘要；本次不推广到全局设计规范。

## Verification

`npm --prefix web run typecheck`、`npm --prefix web run build` 和现有 34 项 web 单测通过。Chrome 158 使用 SwiftShader 进行真实 WebGL2 绘制。默认关闭时，浅深色输入区 outerHTML 与修改前逐字相同。开启时有 3 个 canvas、真实 GL draw 调用和非透明绘制。发送与停止各产生一次原有请求，后续工具输出与 SSE Markdown 交付完成。WebGL2 禁用和减少动态偏好的交互也通过。浏览器记录为 0 console error、0 page error、0 CSP error、0 HTTP 错误；四种桌面主视图及手机视图没有水平溢出。

记录与截图见 `REPORT-GLASS-PILOT.md` 和 `.harness/liquid-glass-compare-20261212/verification.json`。验收使用隔离本地工作区与脚本模型，不代表在线模型、外部账号或打包桌面验收。已有原生工作台架构笔记继续描述默认产品：[原生 React 工作台](../architecture/2026-12-11-native-react-workbench.md)。本次搜索活跃笔记没有已有玻璃决定；原生工作台笔记仅部分重叠，保留原决定。
