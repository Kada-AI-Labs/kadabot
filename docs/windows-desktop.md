# Windows 桌面打包

本文说明 Windows 打包流程和产物布局。生成安装包后仍需单独验收安装、升级和卸载。

Electron 只负责窗口、托盘、单实例和本机页面边界。Kada 后端由随包携带的官方 Windows x64 Node.js 24 运行，继续使用原 Pi、模型、工具、会话和任务数据。后端不放进 ASAR，也不把 Node 原生依赖重建为 Electron ABI；builder 固定 `npmRebuild: false`。

builder 的资源与 ASAR 模式取自 OpenMausBot `3aec210054cdbafec0701100796335f0de1a5b8e`，NSIS 用户级安装选项取自 Suparagent `f2ae9d0f5cc40e9acca9133be1b7abe9cb9af4fc`，均为 Apache-2.0。参考项目的后端布局不同，因此独立 Node 发行包暂存与零依赖图标生成由 Kada 补充实现；许可及具体改动见根目录 `THIRD_PARTY_NOTICES.md` 和各项目的 `DESKTOP-SOURCES.json`。

## 准备环境

在 Windows 10/11 x64 上准备 Node.js **24.x >=24.7.0** 与 npm。根项目依赖使用现有 `package-lock.json`；Electron / electron-builder 使用 `desktop/windows/package.json` 中的开发依赖。首次准备需要网络访问 npm、Electron 和 electron-builder 的发布资源；选择下载 Node 时还需要系统自带的 `tar.exe`。

首次打包前安装根项目、React 前端和桌面壳的依赖。

```powershell
npm ci
npm --prefix web ci
npm --prefix desktop/windows install
```

`npm run desktop:win` 用于源码开发。打包脚本默认先执行根项目 `npm run build`，再运行 `npm --prefix web run build` 生成 React 工作台。脚本会在构建目录、暂存目录和解包目录检查 `dist/web/index.html` 及其中引用的脚本和样式。缺少这些文件或文件为空时，打包失败。

## 生成安装包与便携包

```powershell
npm run package:win
npm run package:win:nsis
npm run package:win:portable
```

默认使用当前 Node 所在目录的 `node.exe` 与 `LICENSE`。也可指定已解压的官方完整发行目录：

```powershell
node scripts/package-windows.mjs --node-dir="C:\Tools\node-v24.20.0-win-x64" --target=all
```

仅在显式传入 `--download-node` 时下载官方 `node-v24.20.0-win-x64.zip`，对照同一官方 HTTPS 发布目录的 `SHASUMS256.txt` 检查归档 SHA-256 后再解压。版本、来源 URL、实际 `node.exe` SHA-256 和归档校验方式会写入 `resources/runtime/node-runtime-manifest.json`。本地目录也检查 Windows/x64/Node 24 版本并计算文件 SHA-256；本地哈希记录不等于已经核对官方归档。

```powershell
npm run package:win -- --download-node
node scripts/package-windows.mjs --download-node --target=portable
```

仅暂存资源或复用已有编译结果：

```powershell
node scripts/package-windows.mjs --stage-only
node scripts/package-windows.mjs --stage-only --skip-build --node-dir="C:\Tools\node-v24.20.0-win-x64"
```

`--skip-build` 只跳过根项目编译，必须已有 `dist/desktop-host.js`，前端仍会重新构建。`--stage-only` 跳过 electron-builder，仍会编译前端、安装锁定的生产依赖并生成缺失图标。每次暂存都会重建 `desktop/windows/stage/`，不删除用户数据。

产物位于 `desktop/windows/dist/`：

- `Kada-Setup-<version>-win-x64.exe`：交互式 NSIS 安装器，按用户安装，可选安装目录，创建桌面及开始菜单快捷方式。
- `Kada-Portable-<version>-win-x64.exe`：免安装启动器；任务与设置仍使用本机用户数据目录，不随 `.exe` 位置移动。

## 随包资源

```text
resources/
  app.asar                       Electron .cjs 薄壳、splash、package.json、ICO/PNG
  runtime/
    node.exe
    LICENSE
    node-runtime-manifest.json
  app-runtime/
    dist/                        含 desktop-host.js
      web/                       React 工作台的 index.html 和 assets/
    package.json / package-lock.json
    node_modules/                锁定生产依赖，保留全部包内资产
    skills/ / methods/ / docs/brand/
    third_party/Rakazo/ / third_party/noVNC/
    third_party/**/LICENSE*、NOTICE* 等许可文件
    src/voice-call-browser.ts
    src/ports/                   下列 6 个语音依赖文件
    scripts/document-extract.py / document-requirements.txt
    LICENSE / THIRD_PARTY_NOTICES.md
```

语音实时编译入口实际位于 `src/voice-call-access.ts`，它从 `dist/` 回读 `src/voice-call-browser.ts`。暂存的最小源码闭包是该文件及 `openai-realtime-engine.ts`、`gemini-live-engine.ts`、`gemini-ports.ts`、`voice-browser.ts`、`voice-call-link.ts`、`voice-search-result.ts`；今后新增本地导入时须同步更新 `scripts/package-windows.mjs` 中的列表。Rakazo 页面运行时从原始 TSX 编译，因此整个 Rakazo 资源目录保留。

暂存依赖使用 `npm ci --omit=dev --include=optional --ignore-scripts`。脚本要求 `esbuild@0.28.2`、`@esbuild/win32-x64/esbuild.exe`、Pi 的 worker、QuickJS/Photon WASM 及 Windows native prebuild 存在；不裁剪包内文件。builder 额外从 `node_modules` 根目录单独复制，避免其通用资源过滤规则漏掉后端依赖。第三方许可及桌面来源清单也一并保留。

## 图标

缺少 `desktop/windows/icon.ico` 或 `icon.png` 时，打包入口调用零依赖的 `scripts/build-win-icon.mjs`。它直接读取现有 `docs/brand/kada-icon.svg` 的矩形、椭圆、正交多边形和双色垂直渐变，用纯 Node 超采样与 PNG 编码生成 16/24/32/48/64/128/256 像素帧，再写入 PNG 帧 ICO；256 像素 PNG 同时用作壳内回退图标。遇到其他 SVG 图元会明确报错。

也可提前提供方形、非交错、8-bit RGB/RGBA PNG（256–4096 像素，不接受索引色）：

```powershell
node scripts/build-win-icon.mjs --input="C:\Art\kada-256.png"
```

该命令只生成仓库中的图标，不依赖图形软件、Python 或额外 npm 包。本批没有运行生成器，也未写入图标二进制文件。

## 用户数据与已有任务

`%USERPROFILE%\.kada` 用于桌面后端的持久用户数据，`%APPDATA%\Kada` 用于 Electron 的用户配置。升级、重新暂存、打包和卸载均应保留这些目录；NSIS 配置固定 `deleteAppDataOnUninstall: false`。便携版同样使用这些用户目录。

已有源码模式的 `.harness` 应保留原目录与备份。需要导入时先退出相关 Kada 实例，备份原 `.harness` 及目标 `.kada`，再按需将原数据复制到选定的桌面数据目录；不要覆盖目标中已有的任务、配置或凭据。工作区、环境变量、外部程序和系统凭据绑定仍需按原环境配置。本批打包脚本不自动扫描、迁移、合并或清理 `.harness`、`.kada` 或 `%APPDATA%\Kada`。

## SmartScreen、签名与外部工具

本地试用包允许未签名。Windows 可能显示 SmartScreen「未知发布者」提示；公开分发时可使用 Windows Authenticode 证书或 Azure signing，并通过私有构建环境提供 `CSC_LINK` / `CSC_KEY_PASSWORD`。`electron-builder.yml` 留有 `win.signtoolOptions` / `azureSignOptions` 接入说明，不包含证书或密钥，也不强制试用构建签名。只在实际签名后填写匹配的 `publisherName`。本批不处理发布、自动更新或代码签名验收。

`agent-browser` 仍是用户自行安装并显式选择的可选驱动；普通配置默认关闭，不随安装包自动启用 computer-use、安装驱动或请求系统权限。Python 及文档解析依赖只在读取相应文档时需要，可通过 `KADA_DOCUMENT_PYTHON` 指定解释器。Pi 的终端工具按本机配置使用 Git Bash；Git、Python、浏览器与相关系统授权不随此包安装。
