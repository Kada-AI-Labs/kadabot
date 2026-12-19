<p align="center">
  <img src="web/src/assets/kada-companion.png" width="88" alt="Kada Bot" />
</p>

<h1 align="center">Kada Bot</h1>

<p align="center">
  A personal AI assistant that runs on your computer. Ask in chat and get the results back in the same conversation.
</p>

<p align="center">
  <a href="README.md">中文</a> · English · <a href="#quick-start">Quick start</a> · <a href="https://github.com/Kada-AI-Labs/kadabot/releases/tag/v0.9.2">Windows download</a> · <a href="docs/assistant-usage.md">Assistant guide</a> · <a href="docs/PRIVACY.md">Privacy</a>
</p>

<p align="center">
  <a href="https://github.com/Kada-AI-Labs/kadabot/actions/workflows/ci.yml"><img src="https://github.com/Kada-AI-Labs/kadabot/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-24.7%2B-43853d" alt="Node.js 24.7+" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT" /></a>
</p>

## Start with a morning briefing

> Every morning at 9 Beijing time, send me the five most important AI agent updates from the past 24 hours. Write one sentence per item, link to the original source, and skip anything you can't verify.

Send that message in chat. Kada Bot asks for any missing details. Once the schedule is saved, open the assistant profile and look under **任务与记录 → 预定任务** to see the topic and next run. Open **跟进** to change the time or pause the schedule.

Kada Bot runs the task on your computer and replies in the same conversation. You can close the browser. **Keep the computer awake and the local service running.** The briefing also needs working web search and page access. For a simple notification, try “Remind me to take a walk every day at 3 pm.”

## More things to try

| Task | Example request |
| --- | --- |
| Compare quotes | Compare the three files in my quotes folder by price including tax, lead time and payment terms. Cite each source and leave missing fields blank. |
| Review meeting notes | Extract decisions and action items from today's notes. Ask me about any missing owners or deadlines. |
| Track a project | Every Friday at 4 pm, read the weekly report and flag overdue work and decisions waiting on me. |
| Fix a bug | Reproduce this bug, make the smallest fix and keep the existing tests. List the files changed and the checks you actually ran. |

In conversation options, choose **直接执行** to run directly or **先确认方案** to review the plan first. For important files, review the scope, deliverables and budget before starting. You can pause, resume or cancel a task. Open **资源库** to find delivered files.

## Quick start

Install **Git, Node.js 24.7 or later, and npm**. These commands use the current Web development branch. If you already have a checkout, start with the install command in the repository root.

```sh
git clone --branch codex/enterprise-macos-ui https://github.com/skygazer42/kadabot.git
cd kadabot
npm ci --ignore-scripts
```

### 1. Try an offline task

```sh
npm run demo
```

No model key is required. The demo creates two sample files in a separate directory, uses scripted model responses, and runs a real Pi task that produces and checks `report.md`. The terminal prints the report path when the task finishes. Skip this step if you already have a model configured.

### 2. Choose a model

For example, list the DeepSeek models available in your installed version of Pi.

```sh
npm run harness -- models deepseek
```

Create `.env` in the repository root or add the missing variables to your existing file. Each model appears as `provider/model-id`. Copy everything after the first slash into `MODEL_ID`.

```dotenv
MODEL_PROVIDER=deepseek
MODEL_ID=<model ID from the list>
DEEPSEEK_API_KEY=<your API key>
```

Replace the placeholders, including the angle brackets. See [the example configuration](.env.example) for other providers. Restart any running Kada Bot service after editing `.env`.

### 3. Open the Web workbench

```sh
npm --prefix web ci --ignore-scripts
npm run build:web
npm run --silent harness -- workbench --workspace .
```

The last command starts or reconnects to the local service. Open the **entire link** from the `url` field in a browser on this computer. The link grants access once and expires after two minutes. Keep it private.

`--workspace .` selects the current directory. To work on your own files, replace the dot with a working copy, such as `--workspace "D:/Projects/weekly-report"`. For terminal use only, skip the Web install and build and run `npm run chat -- --workspace .`.

## Everyday use

| Action | Where to go |
| --- | --- |
| Check task progress | 工作台 → 任务 or `npm run harness -- status` |
| List schedules | 工作台 → 跟进 or `npm run harness -- routines list` |
| Review, correct or remove memories | 设置 → 长期记忆 |
| Connect external tools | 设置 → 工具与连接 to authorize MCP tools per project |
| Reuse a workflow | 设置 → 技能 to manage the `SKILL.md` files Pi reads |

**Workspace connection expired?** Repeat the last command in step 3 with the original workspace and open the new link. Visiting the default port `4317` alone won't authorize a new browser.

**Chat works but the briefing has no sources?** Try a one-off web search in chat. This branch can use DeepSeek search, authorized project web tools or a configured Agent Reach installation. Model access alone doesn't guarantee search access.

**Need PDF or Office documents?** Run `python -m pip install -r scripts/document-requirements.txt` in a Python virtual environment. If the service uses a different Python installation, set `KADA_DOCUMENT_PYTHON` to the virtual environment's interpreter path.

## Data, permissions and costs

- By default, the local service stores sessions, tasks and settings under `.harness/`. When you use a cloud model, the provider may receive messages, file contents and tool results needed for the task.
- Terminal commands run with your operating system permissions. A workspace path provides no sandbox. Start with a working copy that contains no sensitive material.
- Budget estimates use reported model usage. In-flight requests can exceed the limit. Your provider determines actual charges.
- Mobile access requires pairing. Configure HTTPS for remote connections and keep the owner workbench and management API private.

[Privacy and permissions](docs/PRIVACY.md) · [Local discovery and memory sources](docs/local-discovery.md) · [Report a security issue](SECURITY.md)

## Development

[Pi](https://github.com/earendil-works/pi) handles model calls, tool execution and session recovery. Kada Bot connects these to local workspaces, schedules, approvals and delivery checks. The Web workbench uses React and Vite.

After installing dependencies and building the Web workbench above, run the following commands from the repository root.

```sh
python -m pip install -r scripts/cases/requirements.txt
npm --prefix web run typecheck
npm --prefix web test
npm run check
```

[User guide](docs/USAGE.md) · [Windows desktop](docs/windows-desktop.md) · [macOS companion](docs/desktop-pet.md) · [Mobile source](mobile/README.md) · [Contributing](CONTRIBUTING.md) · [Issues](https://github.com/skygazer42/kadabot/issues)

## License and credits

Kada Bot is an independent community fork of [muzizhi7/kada](https://github.com/muzizhi7/kada), distributed under the [MIT license](LICENSE). Thanks to the original Kada contributors and the Pi community. See [third-party notices](THIRD_PARTY_NOTICES.md) for the sources, adaptations and licenses of bundled code and assets.
