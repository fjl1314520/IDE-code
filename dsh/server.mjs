import { spawn } from "node:child_process"
import { createHash, randomUUID } from "node:crypto"
import { chmod, cp, mkdir, readFile, readdir, realpath, rename, rm, stat, unlink, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"

const version = "0.9.1"
const resourceUri = "ui://code-window/main.html"
const manifestName = await readFile(new URL("./.qoder-plugin/plugin.json", import.meta.url), "utf8")
  .then(text => JSON.parse(text).name)
  .catch(() => "code-window")
const localPluginId = `${typeof manifestName === "string" && manifestName ? manifestName : "code-window"}@local`
const maxFileBytes = 1024 * 1024
const maxEntries = 2000
const maxLineBytes = 4 * 1024 * 1024
const maxHighlightedName = 240

const pageScript = (await readFile(new URL("./app.js", import.meta.url), "utf8")).replaceAll("</script", "<\\/script")
const html = (await readFile(new URL("./app.html", import.meta.url), "utf8")).replace("/* APP_SCRIPT */", () => pageScript)

const appUi = { ui: { resourceUri, visibility: ["app"] } }
const projectPathProperty = { type: "string", description: "工程文件夹绝对路径。" }
const relativePathProperty = { type: "string", description: "相对工程根目录的路径，使用 / 分隔。" }

const tools = [
  {
    name: "open_code_window",
    title: "编程窗口",
    description: "在会话侧边栏打开编程窗口：浏览并编辑当前工程文件夹中的文件，把指令发给对话中的模型生成或修改代码。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: { ui: { resourceUri, visibility: ["app"] }, "qoder/ui": { entrypoints: [{ type: "thread" }] } },
  },
  {
    name: "open_code_window_global",
    title: "全局编程窗口",
    description: "从左侧“更多”菜单以独立全页窗口打开编程窗口：不绑定会话，可浏览选择或恢复上次的工程文件夹，并把指令发给全局窗口内的对话模型。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: { ui: { resourceUri, visibility: ["app"] }, "qoder/ui": { entrypoints: [{ type: "global" }] } },
  },
  {
    name: "browse_folders",
    title: "浏览文件夹",
    description: "列出指定绝对路径下的子文件夹，供编程窗口的“打开工程文件夹”对话框浏览选择。path 为空时返回磁盘根目录与常用位置。只读取目录名称。",
    inputSchema: {
      type: "object",
      properties: { path: { anyOf: [{ type: "string" }, { type: "null" }], description: "要浏览的绝对路径；为空时返回磁盘根目录和常用位置。" } },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "pick_folder",
    title: "系统文件夹选择",
    description: "在用户本机打开系统自带的文件夹选择窗口（需用户操作，可能长时间阻塞；当前仅 Windows 支持，其他系统返回 available=false），可直接访问本机所有磁盘。返回所选文件夹绝对路径，取消时 canceled=true。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "chat_config_get",
    title: "读取模型设置",
    description: "读取窗口内 AI 对话的模型服务设置（Base URL、默认模型、是否已配置 API Key；Key 只返回掩码）。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "chat_config_update",
    title: "保存模型设置",
    description: "保存窗口内 AI 对话的模型服务设置。可选字段：baseUrl、apiKey（留空或省略表示不修改已保存的 Key）、model、clearApiKey（为 true 时清除已保存的 Key）。",
    inputSchema: {
      type: "object",
      properties: { baseUrl: { type: "string" }, apiKey: { type: "string" }, model: { type: "string" }, clearApiKey: { type: "boolean" } },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    _meta: appUi,
  },
  {
    name: "chat_models",
    title: "获取模型列表",
    description: "使用当前模型服务设置请求 /models 接口获取可用模型列表；失败时返回预设模型与错误信息。",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "chat_history_list",
    title: "对话历史列表",
    description: "列出某个工程文件夹下保存的 AI 对话历史（标题、更新时间、消息数）。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty }, required: ["projectPath"], additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "chat_history_get",
    title: "读取对话历史",
    description: "读取某个工程文件夹下指定对话的完整消息记录。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, id: { type: "string" } }, required: ["projectPath", "id"], additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "chat_history_delete",
    title: "删除对话",
    description: "删除某个工程文件夹下指定 ID 的 AI 对话历史。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, id: { type: "string" } }, required: ["projectPath", "id"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
    _meta: appUi,
  },
  {
    name: "chat_start",
    title: "开始 AI 回复",
    description: "向窗口内 AI 对话发送一条用户消息并开始流式生成（模型可调用工具读写工程文件）。立即返回 jobId 与 conversationId，随后用 chat_poll 读取流式事件。",
    inputSchema: {
      type: "object",
      properties: {
        projectPath: projectPathProperty,
        conversationId: { anyOf: [{ type: "string" }, { type: "null" }] },
        model: { type: "string" },
        prompt: { type: "string" },
        context: {
          type: "object",
          properties: {
            file: { type: "string" },
            includeFile: { type: "boolean" },
            includeSelection: { type: "boolean" },
            selection: { anyOf: [{ type: "object", properties: { startLine: { type: "integer" }, endLine: { type: "integer" }, text: { type: "string" } } }, { type: "null" }] },
          },
          additionalProperties: true,
        },
      },
      required: ["projectPath", "prompt"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    _meta: appUi,
  },
  {
    name: "chat_poll",
    title: "读取 AI 流式输出",
    description: "按游标读取 chat_start 产生的流式事件（delta / reasoning / step_start / tool_start / tool_end / change / error / stopped / done）。",
    inputSchema: { type: "object", properties: { jobId: { type: "string" }, cursor: { type: "integer", minimum: 0 } }, required: ["jobId"], additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "chat_stop",
    title: "停止 AI 回复",
    description: "停止指定 chat_start 任务正在进行的生成，已生成的部分会保留在对话中。",
    inputSchema: { type: "object", properties: { jobId: { type: "string" } }, required: ["jobId"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    _meta: appUi,
  },
  {
    name: "chat_change_apply",
    title: "应用 AI 修改",
    description: "把 AI 暂存的某个文件修改写入磁盘（已有文件按提议时的 etag 检测冲突，不一致时不覆盖并保留原代码）。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, conversationId: { type: "string" }, id: { type: "string" } }, required: ["projectPath", "conversationId", "id"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    _meta: appUi,
  },
  {
    name: "chat_change_reject",
    title: "放弃 AI 修改",
    description: "放弃 AI 暂存的某个文件修改，磁盘上的原代码保持不变。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, conversationId: { type: "string" }, id: { type: "string" } }, required: ["projectPath", "conversationId", "id"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    _meta: appUi,
  },
  {
    name: "list_directory",
    title: "列出工程目录",
    description: "列出工程文件夹内指定目录的直接子项，供编程窗口的资源管理器显示。只允许访问工程目录内部。",
    inputSchema: {
      type: "object",
      properties: { projectPath: projectPathProperty, relativePath: { ...relativePathProperty, description: "目录相对路径，根目录为空字符串。" } },
      required: ["projectPath"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "read_file",
    title: "读取工程文件",
    description: "读取工程文件夹内的文本文件内容（上限 1 MiB），返回内容与用于保存冲突检查的 etag。只允许访问工程目录内部。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, relativePath: relativePathProperty }, required: ["projectPath", "relativePath"], additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "write_file",
    title: "保存工程文件",
    description: "保存编程窗口中的文件内容。ifMatch 为读取或上次保存返回的 etag，不一致时返回 conflict 而不覆盖；ifMatch 为 null 时创建新文件，已存在则返回 exists。只允许写入工程目录内部。",
    inputSchema: {
      type: "object",
      properties: { projectPath: projectPathProperty, relativePath: relativePathProperty, content: { type: "string" }, ifMatch: { anyOf: [{ type: "string" }, { type: "null" }], description: "读取时返回的 etag；新建文件时为 null。" } },
      required: ["projectPath", "relativePath", "content", "ifMatch"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    _meta: appUi,
  },
  {
    name: "create_directory",
    title: "新建文件夹",
    description: "在工程文件夹内创建新文件夹（可包含多级路径）；已存在同名项目时返回 exists。只允许操作工程目录内部。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, relativePath: relativePathProperty }, required: ["projectPath", "relativePath"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    _meta: appUi,
  },
  {
    name: "rename_path",
    title: "重命名或移动",
    description: "重命名工程内的文件或文件夹，或把它移动到工程内其他目录（to 为新的相对路径）；目标已存在时不覆盖并返回 exists。只允许操作工程目录内部。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, from: relativePathProperty, to: { type: "string", description: "新的相对工程目录路径。" } }, required: ["projectPath", "from", "to"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    _meta: appUi,
  },
  {
    name: "copy_path",
    title: "复制文件或文件夹",
    description: "在工程内把文件或文件夹复制到新的相对路径（文件夹递归复制）；目标已存在时不覆盖并返回 exists。只允许操作工程目录内部。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, from: relativePathProperty, to: { type: "string", description: "目标相对工程目录路径。" } }, required: ["projectPath", "from", "to"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    _meta: appUi,
  },
  {
    name: "delete_path",
    title: "删除文件或文件夹",
    description: "删除工程内的文件或文件夹（文件夹会连同其中内容一起删除，不可恢复）。只允许操作工程目录内部，不能删除工程根目录。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, relativePath: relativePathProperty }, required: ["projectPath", "relativePath"], additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
    _meta: appUi,
  },
  {
    name: "reveal_in_explorer",
    title: "在文件资源管理器中显示",
    description: "在系统自带的文件资源管理器中定位并显示工程内的文件或文件夹（Windows 支持；其他系统返回 available=false）。只允许定位工程目录内部。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty, relativePath: { ...relativePathProperty, description: "相对路径；留空表示工程根目录。" } }, required: ["projectPath"], additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
  {
    name: "open_terminal",
    title: "在外部终端中打开",
    description: "为工程文件夹打开系统终端窗口（Windows 使用 PowerShell，初始目录为工程根目录；其他系统返回 available=false）。不执行任何工程命令。",
    inputSchema: { type: "object", properties: { projectPath: projectPathProperty }, required: ["projectPath"], additionalProperties: false },
    annotations: { readOnlyHint: true },
    _meta: appUi,
  },
]

const textBlock = text => ({ type: "text", text })
const okResult = (summary, data) => ({ content: [textBlock(summary)], structuredContent: data })
const errResult = message => ({ isError: true, content: [textBlock(message)] })
const etagOf = buffer => createHash("sha256").update(buffer).digest("hex")

function inside(root, target) {
  const prefix = root.endsWith(path.sep) ? root : root + path.sep
  return target === root || target.startsWith(prefix)
}

async function resolveProject(projectPath) {
  if (typeof projectPath !== "string" || !projectPath.trim() || projectPath.includes("\0")) throw new Error("工程文件夹路径无效。")
  const resolved = path.resolve(projectPath.trim())
  const info = await stat(resolved).catch(() => null)
  if (!info || !info.isDirectory()) throw new Error(`找不到工程文件夹：${projectPath.trim()}`)
  return await realpath(resolved)
}

function normalizeRelative(relativePath, { allowEmpty = false } = {}) {
  if (relativePath === undefined || relativePath === null) {
    if (allowEmpty) return ""
    throw new Error("缺少文件路径。")
  }
  if (typeof relativePath !== "string" || relativePath.includes("\0")) throw new Error("文件路径无效。")
  let rel = relativePath.replaceAll("\\", "/").trim()
  rel = rel.replace(/\/+$/, "")
  if (!rel) {
    if (allowEmpty) return ""
    throw new Error("文件路径无效。")
  }
  if (rel.startsWith("/") || /^[A-Za-z]:/.test(rel)) throw new Error("只能使用相对工程目录的路径。")
  const parts = rel.split("/").filter(part => part !== "" && part !== ".")
  if (parts.length === 0) {
    if (allowEmpty) return ""
    throw new Error("文件路径无效。")
  }
  if (parts.some(part => part === "..")) throw new Error("路径不能包含 ..。")
  if (parts.some(part => part.length > maxHighlightedName)) throw new Error("路径过长。")
  return parts.join("/")
}

async function resolveDirectory(projectPath, relativePath) {
  const root = await resolveProject(projectPath)
  const rel = normalizeRelative(relativePath, { allowEmpty: true })
  const target = rel ? path.resolve(root, ...rel.split("/")) : root
  if (!inside(root, target)) throw new Error("路径超出工程目录范围。")
  const real = await realpath(target).catch(() => null)
  if (!real || !inside(root, real)) throw new Error("目录不存在，或路径超出工程目录范围。")
  const info = await stat(real).catch(() => null)
  if (!info || !info.isDirectory()) throw new Error(`不是文件夹：${rel || "."}`)
  return { root, rel, real }
}

async function resolveExistingFile(projectPath, relativePath) {
  const root = await resolveProject(projectPath)
  const rel = normalizeRelative(relativePath)
  const target = path.resolve(root, ...rel.split("/"))
  if (!inside(root, target)) throw new Error("路径超出工程目录范围。")
  const real = await realpath(target).catch(() => null)
  if (!real) throw new Error(`文件不存在：${rel}`)
  if (!inside(root, real)) throw new Error("路径超出工程目录范围。")
  const info = await stat(real).catch(() => null)
  if (!info || !info.isFile()) throw new Error(`不是文件：${rel}`)
  return { root, rel, real, info }
}

async function listDirectory(args) {
  const { root, rel, real } = await resolveDirectory(args.projectPath, args.relativePath)
  lastProject = root
  const dirents = await readdir(real, { withFileTypes: true })
  const entries = []
  for (const dirent of dirents) {
    if (dirent.isDirectory()) {
      if (dirent.name === ".git") continue
      entries.push({ name: dirent.name, type: "directory" })
    } else if (dirent.isFile()) {
      entries.push({ name: dirent.name, type: "file" })
    }
    // 符号链接等其他类型不列出，避免指向工程目录之外
  }
  entries.sort((a, b) => {
    if (a.type !== b.type) return a.type === "directory" ? -1 : 1
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
  })
  const truncated = entries.length > maxEntries
  const shown = truncated ? entries.slice(0, maxEntries) : entries
  return okResult(`目录 ${rel || "(根目录)"} 下有 ${shown.length} 项。`, { projectPath: root, path: rel, entries: shown, truncated })
}

async function readProjectFile(args) {
  const { rel, real, info } = await resolveExistingFile(args.projectPath, args.relativePath)
  if (info.size > maxFileBytes) throw new Error(`文件过大（${Math.ceil(info.size / 1024)} KiB），超过窗口 1 MiB 的显示上限。`)
  const buffer = await readFile(real)
  if (buffer.length > maxFileBytes) throw new Error("文件过大，超过窗口 1 MiB 的显示上限。")
  if (buffer.subarray(0, 8192).includes(0)) throw new Error("这是二进制文件，无法在编辑器中打开。")
  const content = buffer.toString("utf8")
  return okResult(`已读取 ${rel}（${buffer.length} 字节）。`, { path: rel, content, etag: etagOf(buffer), size: buffer.length })
}

async function ensureParentDirectory(root, target) {
  const parent = path.dirname(target)
  let cursor = parent
  const missing = []
  while (true) {
    const info = await stat(cursor).catch(() => null)
    if (info) break
    missing.unshift(cursor)
    const next = path.dirname(cursor)
    if (next === cursor) break
    cursor = next
  }
  const baseInfo = await stat(cursor).catch(() => null)
  if (!baseInfo || !baseInfo.isDirectory()) throw new Error("目标路径的上级不是文件夹。")
  const baseReal = await realpath(cursor)
  if (!inside(root, baseReal)) throw new Error("路径超出工程目录范围。")
  for (const dir of missing) await mkdir(dir)
  const parentReal = await realpath(parent)
  if (!inside(root, parentReal)) throw new Error("路径超出工程目录范围。")
  return parentReal
}

async function writeProjectFile(args) {
  const root = await resolveProject(args.projectPath)
  const rel = normalizeRelative(args.relativePath)
  if (typeof args.content !== "string") throw new Error("content 必须是字符串。")
  const ifMatch = args.ifMatch
  if (ifMatch !== null && typeof ifMatch !== "string") throw new Error("ifMatch 必须是字符串或 null。")
  const buffer = Buffer.from(args.content, "utf8")
  if (buffer.length > maxFileBytes) throw new Error("内容过大，超过窗口 1 MiB 的保存上限。")
  const target = path.resolve(root, ...rel.split("/"))
  if (!inside(root, target)) throw new Error("路径超出工程目录范围。")

  const existingInfo = await stat(target).catch(() => null)
  if (existingInfo?.isDirectory()) throw new Error(`目标是文件夹：${rel}`)
  const existingReal = existingInfo ? await realpath(target).catch(() => null) : null
  if (existingReal && !inside(root, existingReal)) throw new Error("路径超出工程目录范围。")

  if (ifMatch === null) {
    if (existingInfo) {
      const current = existingReal ? await readFile(existingReal).catch(() => Buffer.alloc(0)) : Buffer.alloc(0)
      return okResult(`文件已存在：${rel}`, { outcome: "exists", etag: etagOf(current) })
    }
    const parentReal = await ensureParentDirectory(root, target)
    const finalTarget = path.join(parentReal, path.basename(target))
    try {
      await writeFile(finalTarget, buffer, { flag: "wx" })
    } catch (error) {
      if (error?.code === "EEXIST") return okResult(`文件已存在：${rel}`, { outcome: "exists" })
      throw error
    }
    return okResult(`已创建 ${rel}。`, { outcome: "saved", etag: etagOf(buffer), size: buffer.length })
  }

  if (!existingInfo || !existingReal) throw new Error(`文件不存在：${rel}，请重新加载或重新创建。`)
  const current = await readFile(existingReal)
  const currentEtag = etagOf(current)
  if (currentEtag !== ifMatch) return okResult(`文件 ${rel} 在磁盘上已被修改。`, { outcome: "conflict", etag: currentEtag })
  await writeFile(existingReal, buffer)
  return okResult(`已保存 ${rel}。`, { outcome: "saved", etag: etagOf(buffer), size: buffer.length })
}

const hiddenFolderNames = new Set(["$RECYCLE.BIN", "System Volume Information"])
const isDirectoryPath = async target => {
  const info = await stat(target).catch(() => null)
  return Boolean(info && info.isDirectory())
}

async function resolveExistingEntry(projectPath, relativePath) {
  const root = await resolveProject(projectPath)
  const rel = normalizeRelative(relativePath)
  const target = path.resolve(root, ...rel.split("/"))
  if (!inside(root, target)) throw new Error("路径超出工程目录范围。")
  const real = await realpath(target).catch(() => null)
  if (!real) throw new Error(`文件或文件夹不存在：${rel}`)
  if (!inside(root, real)) throw new Error("路径超出工程目录范围。")
  const info = await stat(real).catch(() => null)
  if (!info) throw new Error(`文件或文件夹不存在：${rel}`)
  return { root, rel, real, info }
}

async function createDirectory(args) {
  const root = await resolveProject(args.projectPath)
  const rel = normalizeRelative(args.relativePath)
  const target = path.resolve(root, ...rel.split("/"))
  if (!inside(root, target)) throw new Error("路径超出工程目录范围。")
  const existing = await stat(target).catch(() => null)
  if (existing) return okResult(`已存在：${rel}`, { outcome: "exists", relativePath: rel })
  const parentReal = await ensureParentDirectory(root, target)
  const finalTarget = path.join(parentReal, path.basename(target))
  try { await mkdir(finalTarget) }
  catch (error) { if (error?.code === "EEXIST") return okResult(`已存在：${rel}`, { outcome: "exists", relativePath: rel }); throw error }
  const createdReal = await realpath(finalTarget).catch(() => null)
  if (!createdReal || !inside(root, createdReal)) throw new Error("路径超出工程目录范围。")
  return okResult(`已创建文件夹 ${rel}。`, { outcome: "created", relativePath: rel })
}

async function renamePath(args) {
  const { root, rel: fromRel, real: fromReal, info } = await resolveExistingEntry(args.projectPath, args.from)
  const toRel = normalizeRelative(args.to)
  if (toRel === fromRel) return okResult("路径未变化。", { outcome: "renamed", from: fromRel, to: toRel })
  const destTarget = path.resolve(root, ...toRel.split("/"))
  if (!inside(root, destTarget) || destTarget === root) throw new Error("路径超出工程目录范围。")
  const destExists = await stat(destTarget).catch(() => null)
  if (destExists) return okResult(`目标已存在：${toRel}`, { outcome: "exists", to: toRel })
  const parentReal = await ensureParentDirectory(root, destTarget)
  const finalDest = path.join(parentReal, path.basename(destTarget))
  if (info.isDirectory() && inside(fromReal, finalDest)) throw new Error("不能把文件夹移动到它自身内部。")
  try {
    await rename(fromReal, finalDest)
  } catch (error) {
    if (error?.code === "EXDEV") {
      await cp(fromReal, finalDest, { recursive: true, errorOnExist: true, force: false })
      await rm(fromReal, { recursive: true, force: true })
    } else if (error?.code === "EEXIST" || error?.code === "ENOTEMPTY") {
      return okResult(`目标已存在：${toRel}`, { outcome: "exists", to: toRel })
    } else throw error
  }
  return okResult(`已重命名为 ${toRel}。`, { outcome: "renamed", from: fromRel, to: toRel })
}

async function copyPath(args) {
  const { root, rel: fromRel, real: fromReal, info } = await resolveExistingEntry(args.projectPath, args.from)
  const toRel = normalizeRelative(args.to)
  if (toRel === fromRel) return okResult("目标与原路径相同。", { outcome: "exists", to: toRel })
  const destTarget = path.resolve(root, ...toRel.split("/"))
  if (!inside(root, destTarget) || destTarget === root) throw new Error("路径超出工程目录范围。")
  const destExists = await stat(destTarget).catch(() => null)
  if (destExists) return okResult(`目标已存在：${toRel}`, { outcome: "exists", to: toRel })
  const parentReal = await ensureParentDirectory(root, destTarget)
  const finalDest = path.join(parentReal, path.basename(destTarget))
  if (info.isDirectory() && inside(fromReal, finalDest)) throw new Error("不能把文件夹复制到它自身内部。")
  try { await cp(fromReal, finalDest, { recursive: true, errorOnExist: true, force: false }) }
  catch (error) {
    if (error?.code === "EEXIST" || error?.code === "ERR_FS_CP_EEXIST") return okResult(`目标已存在：${toRel}`, { outcome: "exists", to: toRel })
    throw error
  }
  return okResult(`已复制到 ${toRel}。`, { outcome: "copied", from: fromRel, to: toRel })
}

async function deletePath(args) {
  const { rel, real, info } = await resolveExistingEntry(args.projectPath, args.relativePath)
  const directory = info.isDirectory()
  if (directory) await rm(real, { recursive: true, force: false })
  else await unlink(real)
  return okResult(`已删除 ${rel}。`, { outcome: "deleted", relativePath: rel, type: directory ? "directory" : "file" })
}

async function openTerminal(args) {
  const root = await resolveProject(args.projectPath)
  lastProject = root
  if (process.platform !== "win32") return okResult("当前系统暂不支持打开外部终端。", { available: false, path: root })
  const escaped = root.replaceAll("'", "''")
  const child = spawn("powershell.exe", ["-NoProfile", "-NoExit", "-Command", `Set-Location -LiteralPath '${escaped}'`], { detached: true, stdio: "ignore" })
  child.on("error", () => {})
  child.unref()
  return okResult(`已在外部终端中打开 ${root}。`, { available: true, path: root })
}

async function revealInExplorer(args) {
  const root = await resolveProject(args.projectPath)
  const rel = normalizeRelative(typeof args.relativePath === "string" ? args.relativePath : "", { allowEmpty: true })
  const target = rel ? path.resolve(root, ...rel.split("/")) : root
  if (!inside(root, target)) throw new Error("路径超出工程目录范围。")
  const real = await realpath(target).catch(() => null)
  if (!real || !inside(root, real)) throw new Error(`文件或文件夹不存在：${rel || "."}`)
  if (process.platform !== "win32") return okResult("当前系统不支持在文件资源管理器中显示。", { available: false })
  const info = await stat(real).catch(() => null)
  const explorerArgs = info && info.isDirectory() ? [real] : ["/select,", real]
  const child = spawn("explorer.exe", explorerArgs, { detached: true, stdio: "ignore" })
  child.on("error", () => {})
  child.unref()
  return okResult(`已在文件资源管理器中显示 ${rel || "."}。`, { available: true, path: real })
}

async function browseFolders(args) {
  const raw = typeof args.path === "string" ? args.path.trim() : ""
  if (!raw) {
    const entries = []
    const home = os.homedir()
    if (home) {
      entries.push({ name: "主目录", path: home, kind: "place" })
      const desktop = path.join(home, "Desktop")
      if (await isDirectoryPath(desktop)) entries.push({ name: "桌面", path: desktop, kind: "place" })
    }
    if (process.platform === "win32") {
      for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
        const drive = `${letter}:\\`
        if (await isDirectoryPath(drive)) entries.push({ name: drive, path: drive, kind: "drive" })
      }
    } else {
      entries.push({ name: "/", path: "/", kind: "drive" })
    }
    return okResult(`已列出 ${entries.length} 个常用位置。`, { path: null, parent: null, entries, truncated: false })
  }
  if (raw.includes("\0")) throw new Error("路径无效。")
  const real = await realpath(path.resolve(raw)).catch(() => null)
  if (!real) throw new Error(`找不到文件夹：${raw}`)
  if (!(await isDirectoryPath(real))) throw new Error(`不是文件夹：${raw}`)
  const dirents = await readdir(real, { withFileTypes: true }).catch(() => [])
  const entries = dirents
    .filter(dirent => dirent.isDirectory() && dirent.name !== ".git" && !hiddenFolderNames.has(dirent.name))
    .map(dirent => ({ name: dirent.name, path: path.join(real, dirent.name), kind: "folder" }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }))
  const parent = path.dirname(real)
  const truncated = entries.length > maxEntries
  const shown = truncated ? entries.slice(0, maxEntries) : entries
  return okResult(`文件夹 ${real} 下有 ${shown.length} 个子文件夹。`, { path: real, parent: parent === real ? null : parent, entries: shown, truncated })
}

let pickingFolder = false
const pickerTimeoutMs = 15 * 60 * 1000

function runSystemFolderPicker() {
  const script = [
    "Add-Type -AssemblyName System.Windows.Forms | Out-Null",
    "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8",
    "$owner = New-Object System.Windows.Forms.Form",
    "$owner.TopMost = $true",
    "$owner.ShowInTaskbar = $false",
    "$owner.StartPosition = 'Manual'",
    "$owner.Location = New-Object System.Drawing.Point(-32000, -32000)",
    "$owner.Size = New-Object System.Drawing.Size(1, 1)",
    "$dialog = New-Object System.Windows.Forms.FolderBrowserDialog",
    "$dialog.Description = '选择工程文件夹'",
    "$dialog.ShowNewFolderButton = $true",
    "$result = $dialog.ShowDialog($owner)",
    "if ($result -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Out.Write($dialog.SelectedPath) }",
    "$owner.Dispose()",
  ].join("; ")
  return new Promise(resolve => {
    let child
    try {
      child = spawn("powershell.exe", ["-NoProfile", "-STA", "-Command", script], { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] })
    } catch (error) {
      resolve({ error: error?.message || "无法启动系统文件夹选择窗口。" })
      return
    }
    let stdout = "", stderr = "", settled = false
    const finish = value => { if (settled) return; settled = true; clearTimeout(timer); resolve(value) }
    const timer = setTimeout(() => { try { child.kill() } catch { /* 忽略 */ } finish({ error: "等待系统文件夹选择窗口超时。" }) }, pickerTimeoutMs)
    child.stdout.on("data", chunk => { stdout += chunk.toString("utf8") })
    child.stderr.on("data", chunk => { stderr += chunk.toString("utf8") })
    child.on("error", error => finish({ error: error?.message || "无法启动系统文件夹选择窗口。" }))
    child.on("close", code => {
      const chosen = stdout.trim()
      if (!chosen && code !== 0) { finish({ error: stderr.trim().split(/\r?\n/)[0] || `系统文件夹选择窗口异常退出（代码 ${code}）。` }); return }
      finish({ path: chosen })
    })
  })
}

async function pickFolder() {
  if (process.platform !== "win32") return okResult("当前系统暂不支持系统文件夹选择窗口，请在列表中浏览磁盘。", { available: false })
  if (pickingFolder) return errResult("系统文件夹选择窗口已经打开，请先完成或取消它。")
  pickingFolder = true
  try {
    const outcome = await runSystemFolderPicker()
    if (outcome.error) throw new Error(outcome.error)
    if (!outcome.path) return okResult("已取消系统文件夹选择。", { available: true, canceled: true, path: null })
    const resolved = await resolveProject(outcome.path).catch(() => null)
    if (!resolved) throw new Error(`所选路径不是有效文件夹：${outcome.path}`)
    return okResult(`已选择文件夹：${resolved}`, { available: true, canceled: false, path: resolved })
  } finally {
    pickingFolder = false
  }
}

// ---------- 窗口内 AI 对话（第三方 OpenAI 兼容接口） ----------
const dataDir = process.platform === "win32" && process.env.APPDATA
  ? path.join(process.env.APPDATA, "code-window")
  : path.join(os.homedir(), ".config", "code-window")
const settingsFile = path.join(dataDir, "settings.json")
const chatsDir = path.join(dataDir, "chats")
const defaultBaseUrl = "https://api.openai.com/v1"
const presetModels = ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini", "gpt-4.1"]
const chatJobs = new Map()

let settingsCache = null
const envApiKey = () => process.env.CODE_WINDOW_API_KEY || process.env.OPENAI_API_KEY || ""

async function loadSettings() {
  if (settingsCache) return settingsCache
  let stored = {}
  try {
    const parsed = JSON.parse(await readFile(settingsFile, "utf8"))
    if (parsed && typeof parsed === "object") stored = parsed
  } catch { stored = {} }
  settingsCache = {
    baseUrl: typeof stored.baseUrl === "string" && stored.baseUrl.trim() ? stored.baseUrl.trim() : (process.env.CODE_WINDOW_BASE_URL || defaultBaseUrl),
    apiKey: typeof stored.apiKey === "string" ? stored.apiKey : "",
    model: typeof stored.model === "string" && stored.model.trim() ? stored.model.trim() : "",
    models: Array.isArray(stored.models) ? stored.models.filter(item => typeof item === "string" && item).slice(0, 200) : [],
  }
  return settingsCache
}

async function saveSettings() {
  await mkdir(dataDir, { recursive: true })
  await writeFile(settingsFile, JSON.stringify(settingsCache, null, 2), "utf8")
  try { await chmod(settingsFile, 0o600) } catch { /* Windows 上忽略 */ }
}

const effectiveApiKey = settings => settings.apiKey || envApiKey()
const maskKey = key => !key ? "" : key.length <= 8 ? "••••" : `${key.slice(0, 3)}••••${key.slice(-4)}`
const publicConfig = settings => {
  const key = effectiveApiKey(settings)
  return { baseUrl: settings.baseUrl, model: settings.model, hasApiKey: Boolean(key), apiKeyMasked: key ? maskKey(key) : "", keyFromEnv: !settings.apiKey && Boolean(envApiKey()), presetModels, savedModels: settings.models }
}

function normalizeBaseUrl(raw) {
  let value = String(raw ?? "").trim()
  if (!value) throw new Error("Base URL 不能为空。")
  if (!/^https?:\/\//i.test(value)) throw new Error("Base URL 需以 http:// 或 https:// 开头。")
  let url
  try { url = new URL(value) } catch { throw new Error("Base URL 格式无效。") }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Base URL 只支持 http/https。")
  value = value.replace(/\/+$/, "")
  if (/\/chat\/completions$/i.test(value)) value = value.replace(/\/chat\/completions$/i, "")
  return value
}

function isLocalBase(baseUrl) {
  try {
    const host = new URL(baseUrl).hostname.toLowerCase()
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]"
  } catch { return false }
}

async function chatConfigUpdate(args) {
  const settings = await loadSettings()
  if (args.baseUrl !== undefined) settings.baseUrl = normalizeBaseUrl(args.baseUrl)
  if (args.model !== undefined) {
    if (typeof args.model !== "string") throw new Error("model 必须是字符串。")
    settings.model = args.model.trim()
  }
  if (args.clearApiKey === true) settings.apiKey = ""
  else if (typeof args.apiKey === "string" && args.apiKey.trim()) settings.apiKey = args.apiKey.trim()
  await saveSettings()
  return okResult("模型设置已保存。", publicConfig(settings))
}

async function chatModels() {
  const settings = await loadSettings()
  const apiKey = effectiveApiKey(settings)
  const headers = apiKey ? { Authorization: `Bearer ${apiKey}` } : {}
  const fallback = [...new Set([settings.model, ...(settings.models || []), ...presetModels].filter(Boolean))]
  try {
    const res = await fetch(`${settings.baseUrl}/models`, { headers, signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw new Error(`模型服务返回 ${res.status}`)
    const data = await res.json().catch(() => null)
    const list = Array.isArray(data?.data) ? data.data.map(item => item?.id).filter(id => typeof id === "string" && id) : []
    const models = [...new Set(list)].sort()
    if (models.length === 0) return okResult("服务未返回模型列表，已使用预设模型。", { models: fallback, error: "服务未返回模型列表" })
    settings.models = models.slice(0, 200)
    await saveSettings()
    return okResult(`获取到 ${models.length} 个模型。`, { models, error: null })
  } catch (error) {
    return okResult(`获取模型列表失败：${error?.message || "未知错误"}`, { models: fallback, error: error?.message || "获取模型列表失败" })
  }
}

const projectHash = root => createHash("sha256").update(root.toLowerCase()).digest("hex").slice(0, 16)
const chatDirFor = root => path.join(chatsDir, projectHash(root))
const safeConversationId = id => typeof id === "string" && /^[A-Za-z0-9-]{8,64}$/.test(id)

async function loadConversation(root, id) {
  if (!safeConversationId(id)) return null
  try {
    const parsed = JSON.parse(await readFile(path.join(chatDirFor(root), `${id}.json`), "utf8"))
    if (!parsed || parsed.id !== id || !Array.isArray(parsed.items) || !Array.isArray(parsed.apiMessages)) return null
    parsed.changes = Array.isArray(parsed.changes)
      ? parsed.changes.filter(change => change && typeof change.id === "string" && typeof change.relativePath === "string" && typeof change.proposedContent === "string")
      : []
    return parsed
  } catch { return null }
}

async function saveConversation(root, conversation) {
  await mkdir(chatDirFor(root), { recursive: true })
  await writeFile(path.join(chatDirFor(root), `${conversation.id}.json`), JSON.stringify(conversation), "utf8")
}

async function chatHistoryList(args) {
  const root = await resolveProject(args.projectPath)
  const dir = chatDirFor(root)
  const names = await readdir(dir).catch(() => [])
  const conversations = []
  for (const name of names) {
    if (!name.endsWith(".json")) continue
    const id = name.slice(0, -5)
    const data = await loadConversation(root, id)
    if (!data) continue
    conversations.push({
      id: data.id,
      title: typeof data.title === "string" && data.title ? data.title : "对话",
      updatedAt: Number(data.updatedAt) || 0,
      messageCount: data.items.filter(item => item && (item.role === "user" || item.role === "assistant")).length,
    })
  }
  conversations.sort((a, b) => b.updatedAt - a.updatedAt)
  return okResult(`共 ${conversations.length} 个历史对话。`, { projectPath: root, conversations: conversations.slice(0, 200) })
}

async function chatHistoryGet(args) {
  const root = await resolveProject(args.projectPath)
  const data = await loadConversation(root, args.id)
  if (!data) return errResult("对话不存在或已删除。")
  return okResult(`已读取对话「${data.title}」。`, { projectPath: root, conversation: { id: data.id, title: data.title, createdAt: data.createdAt, updatedAt: data.updatedAt, items: data.items, changes: data.changes } })
}

async function chatChangeApply(args) {
  const root = await resolveProject(args.projectPath)
  if (!safeConversationId(args.conversationId)) throw new Error("对话 ID 无效。")
  const conversation = await loadConversation(root, args.conversationId)
  if (!conversation) throw new Error("对话不存在或已删除。")
  const index = conversation.changes.findIndex(change => change.id === args.id)
  if (index === -1) throw new Error("这条修改已不存在（可能已应用或已放弃）。")
  const change = conversation.changes[index]
  const res = await writeProjectFile({
    projectPath: root,
    relativePath: change.relativePath,
    content: change.proposedContent,
    ifMatch: change.kind === "create" ? null : change.baseEtag,
  })
  if (res.isError) throw new Error(res.content?.[0]?.text || "应用修改失败。")
  const outcome = res.structuredContent?.outcome
  if (outcome === "conflict" || outcome === "exists") {
    return okResult("磁盘文件在 AI 提议后已发生变化，未覆盖，原代码保持不变。", { outcome, conflict: true, relativePath: change.relativePath, changes: conversation.changes })
  }
  if (outcome !== "saved") throw new Error("应用修改未完成。")
  conversation.changes.splice(index, 1)
  conversation.updatedAt = Date.now()
  await saveConversation(root, conversation)
  return okResult(`已应用对 ${change.relativePath} 的修改。`, {
    outcome: "saved",
    relativePath: change.relativePath,
    etag: res.structuredContent?.etag ?? null,
    size: res.structuredContent?.size ?? 0,
    changes: conversation.changes,
  })
}

async function chatChangeReject(args) {
  const root = await resolveProject(args.projectPath)
  if (!safeConversationId(args.conversationId)) throw new Error("对话 ID 无效。")
  const conversation = await loadConversation(root, args.conversationId)
  if (!conversation) throw new Error("对话不存在或已删除。")
  const index = conversation.changes.findIndex(change => change.id === args.id)
  if (index === -1) throw new Error("这条修改已不存在（可能已应用或已放弃）。")
  const [change] = conversation.changes.splice(index, 1)
  conversation.updatedAt = Date.now()
  await saveConversation(root, conversation)
  return okResult(`已放弃对 ${change.relativePath} 的修改，原代码保持不变。`, { rejected: true, relativePath: change.relativePath, changes: conversation.changes })
}

async function chatHistoryDelete(args) {
  const root = await resolveProject(args.projectPath)
  if (!safeConversationId(args.id)) return errResult("对话 ID 无效。")
  try { await unlink(path.join(chatDirFor(root), `${args.id}.json`)) }
  catch { return errResult("对话不存在或已删除。") }
  return okResult("对话已删除。", { deleted: true, id: args.id })
}

const agentTools = [
  { type: "function", function: { name: "list_dir", description: "列出工程目录中某个目录的直接子项（文件与文件夹）。", parameters: { type: "object", properties: { relativePath: { type: "string", description: "相对工程根目录的目录路径，根目录使用空字符串。" } }, required: ["relativePath"], additionalProperties: false } } },
  { type: "function", function: { name: "read_file", description: "读取工程中的文本文件内容（最大 1 MiB），返回文件内容。", parameters: { type: "object", properties: { relativePath: { type: "string", description: "相对工程根目录的文件路径。" } }, required: ["relativePath"], additionalProperties: false } } },
  { type: "function", function: { name: "write_file", description: "提交对工程文件的修改或新建：不会立即写入磁盘，而是暂存为待用户确认的改动，用户点击「应用修改」后才落盘，点击「放弃修改」则原代码保持不变；同一文件多次提交会合并为一条待确认改动。必须提供完整的新文件内容（最大 1 MiB）。", parameters: { type: "object", properties: { relativePath: { type: "string", description: "相对工程根目录的文件路径。" }, content: { type: "string", description: "完整的新文件内容。" } }, required: ["relativePath", "content"], additionalProperties: false } } },
]

const systemPromptFor = root => [
  "你是运行在 Qoder「编程窗口」内的 AI 编程助手，帮助用户阅读、修改和生成工程代码。",
  `当前工程根目录：${root}`,
  "你可以调用工具操作工程目录中的文件：list_dir 列出目录、read_file 读取文件、write_file 提交修改或新建。",
  "规则：",
  "- 修改代码前先用 read_file 查看相关文件；需要了解项目结构时用 list_dir。",
  "- 所有路径都必须使用相对工程根目录的路径（用 / 分隔），不要使用绝对路径或 ..。",
  "- write_file 必须提供完整的新文件内容；修改已有文件时保留其余未要求改动的代码。",
  "- write_file 只是暂存改动，不会立即写入磁盘：最终回复中不要声称已经直接修改了磁盘文件，而要告诉用户你提议了哪些文件的修改，并提醒用户点击窗口中的「应用修改」或「放弃修改」来决定是否采用。",
  "- 用户应用或放弃前，你可以用 read_file 读取到自己暂存的内容（提示为「AI 暂存修改」）。",
  "- 用中文简洁回答，说明你做了哪些修改以及涉及的文件。",
  "- 如果用户消息附带了当前文件或选中代码，请优先结合它们理解需求。",
].join("\n")

const truncateText = (text, max) => text.length > max ? `${text.slice(0, max)}\n…（内容过长，已截断）` : text

function summarizeToolCall(toolCall) {
  let args = {}
  try { args = JSON.parse(toolCall.arguments || "{}") } catch { args = {} }
  const rel = typeof args.relativePath === "string" && args.relativePath ? args.relativePath : "(根目录)"
  if (toolCall.name === "list_dir") return `查看目录 ${rel}`
  if (toolCall.name === "read_file") return `读取 ${rel}`
  if (toolCall.name === "write_file") return `提议修改 ${rel}`
  return toolCall.name
}

async function storePendingChange(job, root, rawRelativePath, content) {
  const rel = normalizeRelative(rawRelativePath)
  if (typeof content !== "string") throw new Error("write_file 需要 content 字符串。")
  const buffer = Buffer.from(content, "utf8")
  if (buffer.length > maxFileBytes) throw new Error("内容过大，超过窗口 1 MiB 的保存上限。")
  const target = path.resolve(root, ...rel.split("/"))
  if (!inside(root, target)) throw new Error("路径超出工程目录范围。")
  const existingInfo = await stat(target).catch(() => null)
  if (existingInfo?.isDirectory()) throw new Error(`目标是文件夹：${rel}`)
  const existingReal = existingInfo ? await realpath(target).catch(() => null) : null
  if (existingReal && !inside(root, existingReal)) throw new Error("路径超出工程目录范围。")
  const changes = job.conversation.changes
  const existingChange = changes.find(change => change.relativePath === rel)
  let change
  if (existingChange) {
    change = { ...existingChange, proposedContent: content, updatedAt: Date.now() }
    changes.splice(changes.indexOf(existingChange), 1, change)
  } else if (existingInfo && existingReal) {
    const current = await readFile(existingReal)
    if (current.length > maxFileBytes) throw new Error(`文件过大（${Math.ceil(current.length / 1024)} KiB），超过窗口 1 MiB 的处理上限。`)
    if (current.subarray(0, 8192).includes(0)) throw new Error("这是二进制文件，无法修改。")
    change = {
      id: randomUUID(), relativePath: rel, kind: "modify",
      originalContent: current.toString("utf8"), proposedContent: content,
      baseEtag: etagOf(current), createdAt: Date.now(), updatedAt: Date.now(),
    }
    changes.push(change)
  } else {
    change = {
      id: randomUUID(), relativePath: rel, kind: "create",
      originalContent: null, proposedContent: content,
      baseEtag: null, createdAt: Date.now(), updatedAt: Date.now(),
    }
    changes.push(change)
  }
  pushEvent(job, { type: "change", change })
  return change
}

async function executeAgentTool(job, name, rawArguments) {
  const root = job.root
  let args = {}
  try { args = JSON.parse(rawArguments || "{}") } catch { throw new Error("工具参数不是有效 JSON。") }
  if (!args || typeof args !== "object" || Array.isArray(args)) args = {}
  if (name === "list_dir") {
    const res = await listDirectory({ projectPath: root, relativePath: typeof args.relativePath === "string" ? args.relativePath : "" })
    if (res.isError) throw new Error(res.content?.[0]?.text || "列出目录失败")
    const data = res.structuredContent
    const lines = data.entries.map(entry => entry.type === "directory" ? `${entry.name}/` : entry.name)
    return truncateText(`目录 ${data.path || "."}（${lines.length} 项${data.truncated ? "，已截断" : ""}）：\n${lines.join("\n") || "（空）"}`, 20000)
  }
  if (name === "read_file") {
    const rel = normalizeRelative(args.relativePath)
    const pending = job.conversation.changes.find(change => change.relativePath === rel)
    if (pending) {
      return `文件 ${rel}（AI 暂存修改，尚未应用；${pending.proposedContent.length} 字符）：\n${truncateText(pending.proposedContent, 60000)}`
    }
    const res = await readProjectFile({ projectPath: root, relativePath: rel })
    if (res.isError) throw new Error(res.content?.[0]?.text || "读取失败")
    const data = res.structuredContent
    return `文件 ${data.path}（${data.size} 字节，etag ${String(data.etag).slice(0, 12)}）：\n${truncateText(data.content, 60000)}`
  }
  if (name === "write_file") {
    const change = await storePendingChange(job, root, args.relativePath, args.content)
    return `已暂存对 ${change.relativePath} 的${change.kind === "create" ? "新建" : "修改"}（尚未写入磁盘，等待用户点击「应用修改」；用户放弃则原代码保持完整不变）。在用户决定前，本对话的 read_file 会读取到这份暂存内容。`
  }
  throw new Error(`未知工具：${name}`)
}

async function streamChatCompletion(job, { baseUrl, apiKey, model, messages, signal }) {
  const live = { text: "", reasoning: "", toolCalls: [] }
  job.live = live
  const headers = { "Content-Type": "application/json" }
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({ model, messages, tools: agentTools, stream: true }),
    signal,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    let detail = text.slice(0, 500)
    try { const parsed = JSON.parse(text); detail = parsed?.error?.message || parsed?.message || detail } catch { /* 保持原文 */ }
    throw new Error(`模型服务返回 ${res.status}：${detail || res.statusText || "请求失败"}`)
  }
  const contentType = res.headers.get("content-type") || ""
  if (!contentType.includes("text/event-stream")) {
    // 部分兼容服务忽略 stream 参数直接返回 JSON
    const data = await res.json()
    const message = data?.choices?.[0]?.message ?? {}
    live.text = typeof message.content === "string" ? message.content : ""
    if (live.text) pushEvent(job, { type: "delta", text: live.text })
    for (const call of Array.isArray(message.tool_calls) ? message.tool_calls : []) {
      live.toolCalls.push({ id: call.id || randomUUID(), name: call.function?.name || "", arguments: call.function?.arguments || "{}" })
    }
    return { text: live.text, reasoning: "", toolCalls: live.toolCalls.filter(tc => tc.name) }
  }
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  const handlePayload = payload => {
    if (!payload || payload === "[DONE]") return
    let data
    try { data = JSON.parse(payload) } catch { return }
    const delta = data?.choices?.[0]?.delta
    if (!delta) return
    if (typeof delta.reasoning_content === "string" && delta.reasoning_content) {
      live.reasoning += delta.reasoning_content
      pushEvent(job, { type: "reasoning", text: delta.reasoning_content })
    }
    if (typeof delta.content === "string" && delta.content) {
      live.text += delta.content
      pushEvent(job, { type: "delta", text: delta.content })
    }
    if (Array.isArray(delta.tool_calls)) {
      for (const part of delta.tool_calls) {
        const index = Number.isInteger(part.index) ? part.index : 0
        const slot = live.toolCalls[index] ?? (live.toolCalls[index] = { id: "", name: "", arguments: "" })
        if (part.id) slot.id = part.id
        if (part.function?.name) slot.name += part.function.name
        if (part.function?.arguments) slot.arguments += part.function.arguments
      }
    }
  }
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let index
    while ((index = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, index).trim()
      buffer = buffer.slice(index + 1)
      if (!line.startsWith("data:")) continue
      handlePayload(line.slice(5).trim())
    }
  }
  if (buffer.trim().startsWith("data:")) handlePayload(buffer.trim().slice(5).trim())
  const toolCalls = live.toolCalls.filter(tc => tc && tc.name).map(tc => ({ id: tc.id || randomUUID(), name: tc.name, arguments: tc.arguments || "{}" }))
  return { text: live.text, reasoning: live.reasoning, toolCalls }
}

function pushEvent(job, event) { job.events.push(event) }

async function runChatJob(job, settings) {
  const { conversation, root, model } = job
  const apiKey = effectiveApiKey(settings)
  const baseUrl = settings.baseUrl
  try {
    for (let step = 0; step < 8; step++) {
      pushEvent(job, { type: "step_start" })
      const messages = [{ role: "system", content: systemPromptFor(root) }, ...conversation.apiMessages]
      const result = await streamChatCompletion(job, { baseUrl, apiKey, model, messages, signal: job.controller.signal })
      const assistantItem = { role: "assistant", text: result.text || "", reasoning: result.reasoning || "", model, time: Date.now(), tools: [] }
      if (result.toolCalls.length === 0) {
        conversation.apiMessages.push({ role: "assistant", content: result.text || "" })
        if (assistantItem.text || assistantItem.reasoning) conversation.items.push(assistantItem)
        await finishChatJob(job, "done", null)
        return
      }
      conversation.apiMessages.push({ role: "assistant", content: result.text || null, tool_calls: result.toolCalls.map(tc => ({ id: tc.id, type: "function", function: { name: tc.name, arguments: tc.arguments } })) })
      for (const toolCall of result.toolCalls) {
        const summary = summarizeToolCall(toolCall)
        pushEvent(job, { type: "tool_start", name: toolCall.name, summary })
        let output = "", ok = true
        try { output = await executeAgentTool(job, toolCall.name, toolCall.arguments) }
        catch (error) { output = `错误：${error?.message || "执行失败"}`; ok = false }
        assistantItem.tools.push({ name: toolCall.name, summary, ok })
        pushEvent(job, { type: "tool_end", name: toolCall.name, summary, ok, preview: truncateText(output, 600) })
        conversation.apiMessages.push({ role: "tool", tool_call_id: toolCall.id, content: truncateText(output, 60000) })
      }
      if (assistantItem.text || assistantItem.reasoning || assistantItem.tools.length > 0) conversation.items.push(assistantItem)
      conversation.updatedAt = Date.now()
      await saveConversation(root, conversation)
    }
    pushEvent(job, { type: "error", message: "工具调用步数超过上限（8 步），已停止。" })
    await finishChatJob(job, "error", "工具调用步数超过上限。")
  } catch (error) {
    const aborted = error?.name === "AbortError" || job.controller.signal.aborted
    const live = job.live
    if (live && (live.text || live.reasoning)) {
      const partial = { role: "assistant", text: live.text || "", reasoning: live.reasoning || "", model, time: Date.now(), tools: [] }
      if (aborted) partial.stopped = true
      conversation.items.push(partial)
      conversation.apiMessages.push({ role: "assistant", content: live.text || "" })
      conversation.updatedAt = Date.now()
      if (aborted) await saveConversation(root, conversation).catch(() => {})
    }
    if (aborted) {
      pushEvent(job, { type: "stopped" })
      await finishChatJob(job, "stopped", null)
    } else {
      pushEvent(job, { type: "error", message: error?.message || "请求模型失败。" })
      await finishChatJob(job, "error", error?.message || "请求模型失败。")
    }
  }
}

async function finishChatJob(job, status, error) {
  if (job.done) return
  job.status = status
  job.error = error || null
  job.conversation.updatedAt = Date.now()
  await saveConversation(job.root, job.conversation).catch(() => {})
  pushEvent(job, { type: "done", status, error: job.error, conversationId: job.conversation.id, title: job.conversation.title, changes: job.conversation.changes })
  job.done = true
  job.finishedAt = Date.now()
}

async function chatStart(args) {
  const root = await resolveProject(args.projectPath)
  const prompt = typeof args.prompt === "string" ? args.prompt.trim() : ""
  if (!prompt) throw new Error("消息内容不能为空。")
  if (prompt.length > 100000) throw new Error("消息内容过长。")
  const settings = await loadSettings()
  const apiKey = effectiveApiKey(settings)
  if (!apiKey && !isLocalBase(settings.baseUrl)) throw new Error("尚未配置 API Key：请点击对话面板右上角的设置按钮填写模型服务的 API Key。")
  const model = typeof args.model === "string" && args.model.trim() ? args.model.trim() : (settings.model || presetModels[0])
  let conversation = null
  if (typeof args.conversationId === "string" && args.conversationId) {
    if (!safeConversationId(args.conversationId)) throw new Error("对话 ID 无效。")
    conversation = await loadConversation(root, args.conversationId)
    if (!conversation) throw new Error("对话不存在或已删除，请新建对话。")
    if ([...chatJobs.values()].some(job => !job.done && job.conversation.id === conversation.id)) throw new Error("该对话的上一条回复仍在生成，请先停止或等待完成。")
  } else {
    const now = Date.now()
    conversation = { id: randomUUID(), title: prompt.replace(/\s+/g, " ").slice(0, 28) || "新对话", createdAt: now, updatedAt: now, items: [], apiMessages: [], changes: [] }
  }
  const context = args.context && typeof args.context === "object" && !Array.isArray(args.context) ? args.context : {}
  let contextBlock = ""
  const contextMeta = { file: null, fileIncluded: false, selectionIncluded: false, selection: null }
  if (typeof context.file === "string" && context.file) {
    const rel = context.file
    contextMeta.file = rel
    const hasSelection = context.includeSelection !== false && context.selection && typeof context.selection.text === "string" && context.selection.text.trim()
    if (hasSelection) {
      const snippet = truncateText(context.selection.text, 6000)
      const startLine = Number.isInteger(context.selection.startLine) ? context.selection.startLine : 0
      const endLine = Number.isInteger(context.selection.endLine) ? context.selection.endLine : 0
      contextBlock = `【当前上下文】\n当前文件：${rel}\n选中代码（第 ${startLine}–${endLine} 行）：\n\`\`\`\n${snippet}\n\`\`\``
      contextMeta.selectionIncluded = true
      contextMeta.selection = { startLine, endLine }
    } else if (context.includeFile === true) {
      try {
        const res = await readProjectFile({ projectPath: root, relativePath: rel })
        if (res.isError) contextBlock = `【当前上下文】\n当前文件：${rel}（读取失败：${res.content?.[0]?.text || "未知错误"}）`
        else {
          contextBlock = `【当前上下文】\n当前文件：${rel}（完整内容如下）\n\`\`\`\n${truncateText(res.structuredContent.content, 40000)}\n\`\`\``
          contextMeta.fileIncluded = true
        }
      } catch (error) { contextBlock = `【当前上下文】\n当前文件：${rel}（读取失败：${error?.message || "未知错误"}）` }
    }
  }
  const now = Date.now()
  conversation.items.push({ role: "user", text: prompt, context: contextMeta, time: now })
  conversation.apiMessages.push({ role: "user", content: contextBlock ? `${prompt}\n\n${contextBlock}` : prompt })
  conversation.updatedAt = now
  await saveConversation(root, conversation)
  for (const [id, job] of chatJobs) if (job.done && Date.now() - (job.finishedAt || 0) > 30 * 60 * 1000) chatJobs.delete(id)
  const job = { id: randomUUID(), events: [], status: "running", error: null, done: false, controller: new AbortController(), conversation, root, model, live: null }
  chatJobs.set(job.id, job)
  void runChatJob(job, settings).catch(async error => {
    pushEvent(job, { type: "error", message: error?.message || "内部错误。" })
    await finishChatJob(job, "error", error?.message || "内部错误。")
  })
  return okResult("已开始生成回复。", { jobId: job.id, conversationId: conversation.id, title: conversation.title, changes: conversation.changes })
}

function chatPoll(args) {
  const job = chatJobs.get(args.jobId)
  if (!job) return errResult("对话任务不存在或已过期。")
  const cursor = Number.isInteger(args.cursor) && args.cursor >= 0 ? Math.min(args.cursor, job.events.length) : 0
  return okResult("ok", {
    events: job.events.slice(cursor),
    cursor: job.events.length,
    status: job.status,
    error: job.error,
    done: job.done,
    conversationId: job.conversation.id,
    title: job.conversation.title,
  })
}

function chatStop(args) {
  const job = chatJobs.get(args.jobId)
  if (!job) return errResult("对话任务不存在或已过期。")
  if (!job.done) job.controller.abort()
  return okResult("已请求停止生成。", { stopped: true, done: job.done })
}

async function openWindow(params, { global = false } = {}) {
  if (global) {
    const restored = lastProject ? await resolveProject(lastProject).catch(() => null) : null
    const summary = restored ? `全局编程窗口已打开，恢复了上次的工程目录：${restored}` : "全局编程窗口已打开，请在窗口中选择工程文件夹。"
    return okResult(summary, { projectPath: restored, mode: "global", pluginId: localPluginId })
  }
  const meta = params && typeof params._meta === "object" ? params._meta : {}
  const context = meta["com.qoder/request-context-v1"]
  const cwd = typeof context?.cwd === "string" ? context.cwd : null
  let projectPath = cwd ? await resolveProject(cwd).catch(() => null) : null
  if (projectPath) lastProject = projectPath
  else if (lastProject) projectPath = await resolveProject(lastProject).catch(() => null)
  const summary = projectPath
    ? `编程窗口已打开，工程目录：${projectPath}`
    : "编程窗口已打开，请手动选择工程文件夹。"
  return okResult(summary, { projectPath, mode: "thread", pluginId: localPluginId })
}

const hasOnlyKeys = (args, keys) => {
  const given = Object.keys(args)
  return given.every(key => keys.includes(key))
}

async function runTool(name, args, params) {
  if (name === "open_code_window") {
    if (!hasOnlyKeys(args, [])) return errResult("open_code_window 不接受参数。")
    return await openWindow(params)
  }
  if (name === "open_code_window_global") {
    if (!hasOnlyKeys(args, [])) return errResult("open_code_window_global 不接受参数。")
    return await openWindow(params, { global: true })
  }
  if (name === "browse_folders") {
    if (!hasOnlyKeys(args, ["path"])) return errResult("参数无效。")
    try { return await browseFolders(args) } catch (error) { return errResult(error?.message || "读取文件夹失败。") }
  }
  if (name === "pick_folder") {
    if (!hasOnlyKeys(args, [])) return errResult("pick_folder 不接受参数。")
    try { return await pickFolder() } catch (error) { return errResult(error?.message || "打开系统文件夹选择窗口失败。") }
  }
  if (name === "chat_config_get") {
    if (!hasOnlyKeys(args, [])) return errResult("chat_config_get 不接受参数。")
    try { return okResult("已读取模型设置。", publicConfig(await loadSettings())) } catch (error) { return errResult(error?.message || "读取设置失败。") }
  }
  if (name === "chat_config_update") {
    if (!hasOnlyKeys(args, ["baseUrl", "apiKey", "model", "clearApiKey"])) return errResult("参数无效。")
    try { return await chatConfigUpdate(args) } catch (error) { return errResult(error?.message || "保存设置失败。") }
  }
  if (name === "chat_models") {
    if (!hasOnlyKeys(args, [])) return errResult("chat_models 不接受参数。")
    return await chatModels()
  }
  if (name === "chat_history_list") {
    if (!hasOnlyKeys(args, ["projectPath"])) return errResult("参数无效。")
    try { return await chatHistoryList(args) } catch (error) { return errResult(error?.message || "读取历史列表失败。") }
  }
  if (name === "chat_history_get") {
    if (!hasOnlyKeys(args, ["projectPath", "id"])) return errResult("参数无效。")
    try { return await chatHistoryGet(args) } catch (error) { return errResult(error?.message || "读取对话失败。") }
  }
  if (name === "chat_history_delete") {
    if (!hasOnlyKeys(args, ["projectPath", "id"])) return errResult("参数无效。")
    try { return await chatHistoryDelete(args) } catch (error) { return errResult(error?.message || "删除对话失败。") }
  }
  if (name === "chat_start") {
    if (!hasOnlyKeys(args, ["projectPath", "conversationId", "model", "prompt", "context"])) return errResult("参数无效。")
    try { return await chatStart(args) } catch (error) { return errResult(error?.message || "发送消息失败。") }
  }
  if (name === "chat_poll") {
    if (!hasOnlyKeys(args, ["jobId", "cursor"])) return errResult("参数无效。")
    return chatPoll(args)
  }
  if (name === "chat_stop") {
    if (!hasOnlyKeys(args, ["jobId"])) return errResult("参数无效。")
    return chatStop(args)
  }
  if (name === "chat_change_apply") {
    if (!hasOnlyKeys(args, ["projectPath", "conversationId", "id"])) return errResult("参数无效。")
    try { return await chatChangeApply(args) } catch (error) { return errResult(error?.message || "应用修改失败。") }
  }
  if (name === "chat_change_reject") {
    if (!hasOnlyKeys(args, ["projectPath", "conversationId", "id"])) return errResult("参数无效。")
    try { return await chatChangeReject(args) } catch (error) { return errResult(error?.message || "放弃修改失败。") }
  }
  if (name === "list_directory") {
    if (!hasOnlyKeys(args, ["projectPath", "relativePath"])) return errResult("参数无效。")
    try { return await listDirectory(args) } catch (error) { return errResult(error?.message || "列出目录失败。") }
  }
  if (name === "read_file") {
    if (!hasOnlyKeys(args, ["projectPath", "relativePath"])) return errResult("参数无效。")
    try { return await readProjectFile(args) } catch (error) { return errResult(error?.message || "读取文件失败。") }
  }
  if (name === "write_file") {
    if (!hasOnlyKeys(args, ["projectPath", "relativePath", "content", "ifMatch"])) return errResult("参数无效。")
    try { return await writeProjectFile(args) } catch (error) { return errResult(error?.message || "保存文件失败。") }
  }
  if (name === "create_directory") {
    if (!hasOnlyKeys(args, ["projectPath", "relativePath"])) return errResult("参数无效。")
    try { return await createDirectory(args) } catch (error) { return errResult(error?.message || "创建文件夹失败。") }
  }
  if (name === "rename_path") {
    if (!hasOnlyKeys(args, ["projectPath", "from", "to"])) return errResult("参数无效。")
    try { return await renamePath(args) } catch (error) { return errResult(error?.message || "重命名失败。") }
  }
  if (name === "copy_path") {
    if (!hasOnlyKeys(args, ["projectPath", "from", "to"])) return errResult("参数无效。")
    try { return await copyPath(args) } catch (error) { return errResult(error?.message || "复制失败。") }
  }
  if (name === "delete_path") {
    if (!hasOnlyKeys(args, ["projectPath", "relativePath"])) return errResult("参数无效。")
    try { return await deletePath(args) } catch (error) { return errResult(error?.message || "删除失败。") }
  }
  if (name === "reveal_in_explorer") {
    if (!hasOnlyKeys(args, ["projectPath", "relativePath"])) return errResult("参数无效。")
    try { return await revealInExplorer(args) } catch (error) { return errResult(error?.message || "打开文件资源管理器失败。") }
  }
  if (name === "open_terminal") {
    if (!hasOnlyKeys(args, ["projectPath"])) return errResult("参数无效。")
    try { return await openTerminal(args) } catch (error) { return errResult(error?.message || "打开外部终端失败。") }
  }
  return errResult("未知的工具名称。")
}

// 静态入口只发布给声明 MCP Apps 的宿主；普通 CLI 连接不暴露入口工具。
let offersApps = false
let lastProject = null
const reply = message => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`)

async function handle(request) {
  if (!request || request.jsonrpc !== "2.0" || typeof request.method !== "string") {
    reply({ id: null, error: { code: -32600, message: "Invalid request" } }); return
  }
  if (request.id === undefined) return
  if (typeof request.id !== "string" && typeof request.id !== "number") {
    reply({ id: null, error: { code: -32600, message: "Invalid request identifier" } }); return
  }
  const { id, method, params = {} } = request
  const fail = (code, message) => reply({ id, error: { code, message } })
  if (!params || typeof params !== "object" || Array.isArray(params)) return fail(-32602, "Parameters must be an object")
  switch (method) {
    case "initialize": {
      const mimeTypes = params.capabilities?.extensions?.["io.modelcontextprotocol/ui"]?.mimeTypes
      offersApps = Array.isArray(mimeTypes) && mimeTypes.includes("text/html;profile=mcp-app")
      return reply({ id, result: {
        protocolVersion: ["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"].includes(params.protocolVersion) ? params.protocolVersion : "2025-11-25",
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: "code-window", version },
      } })
    }
    case "ping": return reply({ id, result: {} })
    case "tools/list": return reply({ id, result: { tools: offersApps ? tools : tools.filter(tool => !tool._meta["qoder/ui"]?.entrypoints) } })
    case "resources/list": return reply({ id, result: { resources: [{ uri: resourceUri, name: "编程窗口", mimeType: "text/html;profile=mcp-app" }] } })
    case "resources/read": {
      if (params.uri !== resourceUri) return fail(-32602, "Resource not found")
      return reply({ id, result: { contents: [{
        uri: resourceUri,
        mimeType: "text/html;profile=mcp-app",
        text: html,
        _meta: { "qoder/ui": { availableDisplayModes: ["fullscreen"], preferredDisplayMode: "fullscreen" } },
      }] } })
    }
    case "tools/call": {
      const args = params.arguments ?? {}
      if (!args || typeof args !== "object" || Array.isArray(args)) return fail(-32602, "Tool arguments must be an object")
      if (typeof params.name !== "string") return fail(-32602, "Tool name must be a string")
      return reply({ id, result: await runTool(params.name, args, params) })
    }
    default: return fail(-32601, "Method not supported")
  }
}

// stdio 按行传输 JSON-RPC；限制输入缓冲区，stdout 只用于协议输出。
let buffer = Buffer.alloc(0)
process.stdin.on("data", chunk => {
  buffer = Buffer.concat([buffer, chunk])
  let end
  while ((end = buffer.indexOf(10)) !== -1) {
    const line = buffer.subarray(0, end)
    buffer = buffer.subarray(end + 1)
    if (line.length > maxLineBytes) { process.stderr.write("Request exceeds the server limit\n"); process.exit(1) }
    if (!line.toString("utf8").trim()) continue
    let parsed
    try { parsed = JSON.parse(line.toString("utf8")) }
    catch { reply({ id: null, error: { code: -32700, message: "Invalid JSON" } }); continue }
    handle(parsed).catch(error => reply({ id: parsed?.id ?? null, error: { code: -32603, message: error?.message || "Internal error" } }))
  }
  if (buffer.length > maxLineBytes) { process.stderr.write("Request exceeds the server limit\n"); process.exit(1) }
})
