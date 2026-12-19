<p align="center">
  <img src="web/src/assets/kada-companion.png" width="88" alt="Kada Bot" />
</p>

<h1 align="center">Kada Bot</h1>

<p align="center">
  在自己的电脑上运行的个人 AI 助手。用一句话安排工作，在原会话里收结果。
</p>

<p align="center">
  中文 · <a href="README.en.md">English</a> · <a href="#快速开始">快速开始</a> · <a href="https://github.com/Kada-AI-Labs/kadabot/releases/tag/v0.9.2">Windows 下载</a> · <a href="docs/assistant-usage.md">个人助手手册</a> · <a href="docs/PRIVACY.md">数据与权限</a>
</p>

<p align="center">
  <a href="https://github.com/Kada-AI-Labs/kadabot/actions/workflows/ci.yml"><img src="https://github.com/Kada-AI-Labs/kadabot/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-24.7%2B-43853d" alt="Node.js 24.7+" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT" /></a>
</p>

## 从一份早报开始

> 每天早上 9 点，按北京时间，把过去 24 小时最值得看的 5 条 AI Agent 动态发到这里。每条写一句中文摘要，附原文链接。没有可靠来源的就跳过。

你可以直接在聊天里说这句话。需要补充信息时，Kada Bot 会在会话里提问。保存成功后，在助手资料的 **任务与记录 → 预定任务** 里可以看到主题和下次执行时间。想改到周一上午，或暂时停几天，打开 **跟进** 即可调整。

到了约定时间，Kada Bot 在你的电脑上执行任务，把结果发回原会话。浏览器可以关，**电脑需要保持唤醒，本机后台需要运行**。这份早报还需要可用的网页搜索和读取能力。只想收到一条固定提醒，可以直接说「每天下午 3 点提醒我站起来走走」。

## 还可以把什么交给它

| 场景 | 试着这样说 |
| --- | --- |
| 核对报价 | 对比报价目录里的三份文件，按含税单价、交期和付款条件整理成表。没写明的留空，标上来源。 |
| 整理会议记录 | 从今天的纪要里提取决定和待办。负责人或截止日期没定的，单独列出来问我。 |
| 持续跟进 | 每周五下午 4 点读项目周报，告诉我哪些事项延期了，哪些决定还在等我。 |
| 修改代码 | 先复现这个缺陷，再做最小修改。保留原有测试，最后列出改动文件和实际运行的检查。 |

在 **会话选项** 里可以选择「直接执行」或「先确认方案」。涉及重要文件时，建议先确认范围、交付物和预算。执行中可以暂停、恢复或取消任务。完成后，打开 **资源库** 查看交付文件。

## 快速开始

准备好 **Git、Node.js 24.7 或更高版本和 npm**。以下命令使用当前 Web 开发分支。已有仓库的用户从仓库根目录执行安装命令即可。

```sh
git clone --branch codex/enterprise-macos-ui https://github.com/skygazer42/kadabot.git
cd kadabot
npm ci --ignore-scripts
```

### 1. 先试一次离线任务

```sh
npm run demo
```

无需模型密钥。演示会在独立目录中创建两份样例资料，使用脚本模拟模型回复，通过 Pi 执行任务并检查生成的 `report.md`。完成后，终端会打印报告路径。已有模型配置的用户可以跳过这一步。

### 2. 选择模型

以 DeepSeek 为例，先列出当前安装版本支持的模型。

```sh
npm run harness -- models deepseek
```

在仓库根目录新建 `.env`，已有文件只补缺少的变量。每行模型输出的格式是 `供应商/模型 ID`，把第一个斜杠后面的完整内容填到 `MODEL_ID`。

```dotenv
MODEL_PROVIDER=deepseek
MODEL_ID=<从列表选择的模型 ID>
DEEPSEEK_API_KEY=<你的密钥>
```

替换占位符时去掉尖括号。其他供应商的变量见 [配置示例](.env.example)。更改 `.env` 后，重启已运行的 Kada Bot 后台，让新配置生效。

### 3. 打开 Web 工作台

```sh
npm --prefix web ci --ignore-scripts
npm run build:web
npm run --silent harness -- workbench --workspace .
```

最后一条命令会启动或复用本机后台。复制输出中 `url` 字段的**完整链接**，在本机浏览器中打开。链接两分钟内有效，只能使用一次。它包含临时授权，请勿分享。

`--workspace .` 表示当前目录。要处理自己的资料，请把点换成工作副本的路径，例如 `--workspace "D:/Projects/weekly-report"`。只用终端时可以跳过 Web 安装和构建，直接运行 `npm run chat -- --workspace .`。

## 日常使用

| 想做的事 | 入口 |
| --- | --- |
| 查看任务进度 | 工作台 → 任务，或 `npm run harness -- status` |
| 查看定时安排 | 工作台 → 跟进，或 `npm run harness -- routines list` |
| 查看、纠正或删除记忆 | 设置 → 长期记忆 |
| 连接外部工具 | 设置 → 工具与连接，按项目授权 MCP 工具 |
| 复用自己的工作方法 | 设置 → 技能，管理 Pi 读取的 `SKILL.md` |

**遇到「工作区连接已失效」**，在仓库根目录重新运行第 3 步最后一条命令，指定原工作区，再打开新链接。默认端口是 `4317`，直接输入端口地址无法提供首次授权。

**联网搜索没有结果**，先在聊天里试一次即时查询。当前版本可使用 DeepSeek 搜索、项目已授权的网页工具或已配置的 Agent Reach。能正常聊天不代表搜索也已配置。

**需要读取 PDF、Word、Excel 或 PowerPoint**，可在 Python 虚拟环境里运行 `python -m pip install -r scripts/document-requirements.txt`。如果后台使用不同的 Python，把 `KADA_DOCUMENT_PYTHON` 设为该虚拟环境的解释器路径。

## 数据、权限与费用

- 会话、任务和本机配置默认保存在 `.harness/`。使用云模型时，任务所需的消息、文件内容和工具结果可能发给模型供应商。
- 终端命令以当前系统用户的权限运行。工作区路径不提供系统级隔离。首次试用建议选择不含敏感资料的工作副本。
- 预算根据模型用量估算，在途请求可能超过限额。实际费用以供应商账单为准。
- 手机访问需要设备配对。跨设备连接请按文档配置 HTTPS，保留本机工作台和管理接口的访问限制。

详见 [数据与权限](docs/PRIVACY.md) · [本机发现与记忆来源](docs/local-discovery.md) · [安全问题报告](SECURITY.md)。

## 开发与贡献

Kada Bot 基于 [Pi](https://github.com/earendil-works/pi) 构建。Pi 负责模型调用、工具执行和会话恢复。Kada Bot 把这些能力接到本机工作区、定时任务、审批和交付检查上。Web 工作台使用 React 和 Vite。

完成上面的依赖安装和 Web 构建后，可在仓库根目录运行以下命令。

```sh
python -m pip install -r scripts/cases/requirements.txt
npm --prefix web run typecheck
npm --prefix web test
npm run check
```

[使用手册](docs/USAGE.md) · [Windows 桌面版](docs/windows-desktop.md) · [macOS 桌面伙伴](docs/desktop-pet.md) · [移动端源码](mobile/README.md) · [贡献指南](CONTRIBUTING.md) · [提交问题](https://github.com/skygazer42/kadabot/issues)

## 许可与致谢

Kada Bot 是从 [muzizhi7/kada](https://github.com/muzizhi7/kada) 发展而来的独立社区项目，沿用 [MIT 许可证](LICENSE)。感谢原项目与 Pi 社区的贡献。第三方代码和素材的来源、修改与许可见 [第三方说明](THIRD_PARTY_NOTICES.md)。
