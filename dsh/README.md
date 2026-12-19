# 编程窗口 for DeepSeek Harness（dsh-code-window）

把「编程窗口（code-window）」以 DeepSeek Harness（`dsh`）组合包的形式提供：左侧栏新增 **编程窗口** 入口，点击后在主区域（或新窗口）打开与 Qoder 版一致的 VS Code 风格编程界面。

## 功能

- **左侧栏入口**：在 DSH 侧边栏 `sidebar.panellist` 注册「编程窗口」面板，点击后主区域显示编程窗口；页面顶部可「刷新」或「新窗口打开」。
- **界面与 Qoder 版一致**：资源管理器、多标签编辑器（语法高亮、撤销重做、查找替换）、顶部菜单栏、右侧栏 AI 对话（OpenAI 兼容 API，流式回复、历史记录、模型选择）、AI 修改确认（保留 / 撤销）、资源管理器右键菜单。
- **本地服务**：宿主插件在 `127.0.0.1:39173`（被占用时自动尝试 39174–39184）启动本地 HTTP 服务，页面通过同源 `/api/tool` 调用内置的 `server.mjs`（原 Qoder 版 MCP Server，以 stdio 子进程运行），文件操作仍限制在用户选择的工程文件夹内。
- **数据共享**：模型设置与对话历史与 Qoder 版共用本机 `%APPDATA%/code-window`（Windows；其他系统为 `~/.config/code-window`），无需重复填写 API Key。

## 安装到 DSH

### 方式一：从本地目录（开发 / 本机）

```sh
dsh plugin --profile desktop add <code-window 仓库目录>/dsh
```

### 方式二：从 tarball（推荐分发）

```sh
npm pack            # 在 dsh 目录执行，生成 dsh-code-window-0.1.0.tgz
dsh plugin --profile desktop add ./dsh-code-window-0.1.0.tgz
```

### 方式三：从 Git 仓库（需 DSH 支持子目录或单独发布）

将本目录作为独立仓库发布后：

```sh
dsh plugin --profile desktop add github:<you>/dsh-code-window
```

安装后**重启 DeepSeek Harness**，左侧栏出现「编程窗口」入口。卸载：

```sh
dsh plugin --profile desktop remove dsh-code-window
```

## 配置

在 profile 的 `cordis.patch.yml` 中覆盖端口（可选）：

```yaml
- id: code-window-dsh
  name: dsh-code-window
  config:
    port: 39173
```

客户端会在 `39173`–`39184` 范围内探测实际端口，通常无需修改。

## 与 Qoder 版的关系

`app.js`、`app.html`、`server.mjs` 是 Qoder 版同名文件的副本（便于作为独立 npm 包分发）。修改 Qoder 版后请同步复制到本目录：

```sh
cp ../app.js ../app.html ../server.mjs .
```

## 要求

- DeepSeek Harness `>=0.3.0-rc.1 <0.4.0`（在 0.3.0-rc.4 上验证）
- Node.js 22+（使用 DSH 内置 Node 运行时）

## 验证记录

在 DSH 0.3.0-rc.4（独立测试 profile，无账号数据）中验证：

- 宿主插件启动本地服务，`/api/ping` 返回 `code-window`，`/api/tool` 正确转发 `list_directory`、`read_file`（含越界路径拒绝）等工具。
- 无头浏览器打开本地页面可完成「选择工程文件夹 → 打开工程 → 打开文件」全流程。
- DSH Web 客户端加载本插件后，侧边栏出现「编程窗口」入口，点击后主区域嵌入编程窗口页面（`http://127.0.0.1:39173/`）。

尚未在真实桌面端内点击 AI 对话 / 系统文件夹对话框做人工复核；真实模型服务兼容性同 Qoder 版说明。
