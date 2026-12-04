# Kubai 设置页优化 Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan in the current worktree. 用户已确认本轮六项全部实施，不再增加确认门。

**Goal:** 统一 A 版设置页，完成模型搜索、未保存保护、保存反馈、菜单避让和手机尺寸六项改动。
**Architecture:** 保留原 TypeScript HTML 页面、原 API 和请求身份；设置页共用搜索与未保存帮助函数，保存复用 workspace-feedback，菜单定位归 workspace-shell。
**Tech Stack:** TypeScript、原生表单、Popover API、Node 测试，无新增依赖。
**Spec:** 本轮用户批准的六行诊断及 kubai-tasks 内对应任务。

## Global Constraints

- 继续使用当前单分支工作树，保留其他改动、配置与凭据，不提交或推送。
- 复用 light-workspace-style 的 A 版字体、白色表面、淡紫选择与石墨按钮。
- 搜索不改变保存值；未保存提示不落盘草稿或新增后台服务。
- 聚焦测试与本地浏览器验证；不发起付费模型检查或改真实账户配置。

## Review Focus

- 搜索无匹配时仍能看到当前模型，清除搜索不改变值。
- 取消切换/刷新保留助手字段与头像；成功保存才重置未保存基线。
- 保存失败与重复点击保留原请求身份，不关闭编辑或丢输入。
- 小窗口及底栏限制菜单高度，所有项可滚动到达。
- 手机 16px 输入与 44px 点击区不破坏桌面表单或共享助手页权限。

## Tasks

- [x] 添加设置帮助函数的行为测试，确认缺失行为导致失败。
- [x] 新增 workspace-settings.ts：原生 select 搜索、未保存基线/确认、A 版设置样式；接入项目模型及助手页，保留原保存流程。
- [x] workspace-shell 中补充共享菜单避让，接入工作台及看板，移除原一次性定位。
- [x] 运行设置与工作台聚焦回归、构建；本地合成数据验证六项并查看手机/桌面截图。
- [x] 更新任务与验证记录，确认无执行中任务后更新 43818 服务并恢复用户标签页。

结果：15 项聚焦回归、构建通过，最终菜单补充后帮助函数与看板 5 项再次通过。浏览器完成搜索、未保存取消/放弃、保存失败保留与纠正读回、模拟模型检查/保存、手机尺寸及矮菜单滚动。43818 已更新，原两份工作面板登录恢复；没有提交/推送。
