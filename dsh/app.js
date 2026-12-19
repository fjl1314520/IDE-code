// 页面消息边界：只接受来自父容器的消息；初始化后按宿主声明的能力启用交互。
const $ = id => document.getElementById(id)
const APP_VERSION = "0.9.1"

const ui = {
  projectChip: $("projectChip"), projectName: $("projectName"), projectRoot: $("projectRoot"),
  menuBar: $("menuBar"), menuDropdown: $("menuDropdown"),
  findBar: $("findBar"), findInput: $("findInput"), findCount: $("findCount"), findPrev: $("findPrev"), findNext: $("findNext"),
  findToggleReplace: $("findToggleReplace"), findClose: $("findClose"), replaceRow: $("replaceRow"), replaceInput: $("replaceInput"), replaceOne: $("replaceOne"), replaceAll: $("replaceAll"),
  explorer: $("explorer"), toggleExplorer: $("toggleExplorer"), changeFolder: $("changeFolder"), refreshAll: $("refreshAll"),
  newFileBtn: $("newFileBtn"), refreshTreeBtn: $("refreshTreeBtn"), fileTree: $("fileTree"), openIndependent: $("openIndependent"),
  tabbar: $("tabbar"), breadcrumb: $("breadcrumb"), breadcrumbPath: $("breadcrumbPath"), undoBtn: $("undoBtn"), saveBtn: $("saveBtn"), reloadBtn: $("reloadBtn"),
  welcome: $("welcome"), welcomeText: $("welcomeText"), welcomeActions: $("welcomeActions"),
  editor: $("editor"), gutter: $("gutter"), codeView: $("codeView"), codeHighlight: $("codeHighlight"), codeInput: $("codeInput"),
  chatPanel: $("chatPanel"), chatResizer: $("chatResizer"), chatToggle: $("chatToggle"), chatTitle: $("chatTitle"), chatBody: $("chatBody"),
  chatLog: $("chatLog"), chatChanges: $("chatChanges"), chatNewBtn: $("chatNewBtn"), chatHistoryBtn: $("chatHistoryBtn"), chatModelSelect: $("chatModelSelect"), chatSettingsBtn: $("chatSettingsBtn"),
  composerContext: $("composerContext"), chatInput: $("chatInput"), chatHint: $("chatHint"), chatSend: $("chatSend"), chatStop: $("chatStop"),
  chatSettingsBackdrop: $("chatSettingsBackdrop"), chatSettingsForm: $("chatSettingsForm"), chatBaseUrlInput: $("chatBaseUrlInput"), chatApiKeyInput: $("chatApiKeyInput"),
  chatKeyHint: $("chatKeyHint"), chatClearKey: $("chatClearKey"), chatModelInput: $("chatModelInput"), chatSettingsError: $("chatSettingsError"), chatSettingsCancel: $("chatSettingsCancel"), chatSettingsSave: $("chatSettingsSave"),
  chatHistoryBackdrop: $("chatHistoryBackdrop"), chatHistoryList: $("chatHistoryList"), chatHistoryClose: $("chatHistoryClose"),
  statusLeft: $("statusLeft"), statusPos: $("statusPos"), statusEol: $("statusEol"), statusLang: $("statusLang"),
  promptBackdrop: $("promptBackdrop"), promptForm: $("promptForm"), promptTitle: $("promptTitle"), promptHint: $("promptHint"),
  promptLabel: $("promptLabel"), promptInput: $("promptInput"), promptError: $("promptError"), promptCancel: $("promptCancel"), promptOk: $("promptOk"),
  folderBackdrop: $("folderBackdrop"), folderTitle: $("folderTitle"), folderForm: $("folderForm"), folderPathInput: $("folderPathInput"),
  folderGo: $("folderGo"), folderList: $("folderList"), folderError: $("folderError"), folderCancel: $("folderCancel"), folderChoose: $("folderChoose"), folderNative: $("folderNative"),
  modalBackdrop: $("modalBackdrop"), modalTitle: $("modalTitle"), modalText: $("modalText"), modalActions: $("modalActions"),
  treeMenu: $("treeMenu"),
  toasts: $("toasts"),
}

const ICON_CHEVRON = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8 6 12.5"/></svg>'
const ICON_FOLDER = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M1.5 3.2c0-.66.54-1.2 1.2-1.2h3.1c.36 0 .7.16.93.44l.86 1.06h5.7c.67 0 1.21.54 1.21 1.2v6.9c0 .66-.54 1.2-1.2 1.2H2.7c-.66 0-1.2-.54-1.2-1.2V3.2z"/></svg>'
const ICON_CLOSE = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>'
const ICON_DRIVE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1.5" y="4" width="13" height="8" rx="1.5"/><path d="M4 9.5h3"/><circle cx="11" cy="9.5" r=".9" fill="currentColor" stroke="none"/></svg>'

const FILE_BADGES = {
  c: ["C", "#3b7ddd", "#fff"], h: ["H", "#8a63d2", "#fff"],
  cpp: ["C+", "#2f7fd0", "#fff"], cc: ["C+", "#2f7fd0", "#fff"], cxx: ["C+", "#2f7fd0", "#fff"],
  hpp: ["H+", "#9a6de0", "#fff"], hh: ["H+", "#9a6de0", "#fff"], hxx: ["H+", "#9a6de0", "#fff"], ino: ["A+", "#00979d", "#fff"],
  cs: ["C#", "#68217a", "#fff"], java: ["JV", "#b07219", "#fff"], kt: ["KT", "#7f52ff", "#fff"], swift: ["SW", "#f05138", "#fff"],
  go: ["GO", "#00add8", "#fff"], rs: ["RS", "#dea584", "#222"], php: ["PH", "#777bb4", "#fff"],
  js: ["JS", "#f0db4f", "#222"], mjs: ["JS", "#f0db4f", "#222"], cjs: ["JS", "#f0db4f", "#222"], jsx: ["JX", "#61dafb", "#222"],
  ts: ["TS", "#3178c6", "#fff"], tsx: ["TX", "#3178c6", "#fff"], py: ["PY", "#3776ab", "#fff"], pyw: ["PY", "#3776ab", "#fff"],
  json: ["{}", "#b8a12a", "#fff"], jsonc: ["{}", "#b8a12a", "#fff"], md: ["M", "#519aba", "#fff"], markdown: ["M", "#519aba", "#fff"],
  html: ["<>", "#e44d26", "#fff"], htm: ["<>", "#e44d26", "#fff"], xml: ["<>", "#f1662a", "#fff"], svg: ["<>", "#ffb13b", "#222"],
  css: ["#", "#264de4", "#fff"], scss: ["S", "#c6538c", "#fff"], less: ["L", "#1d365d", "#fff"],
  yml: ["Y", "#cb3837", "#fff"], yaml: ["Y", "#cb3837", "#fff"], toml: ["T", "#9c4221", "#fff"],
  sh: ["$_", "#4eaa25", "#fff"], bash: ["$_", "#4eaa25", "#fff"], zsh: ["$_", "#4eaa25", "#fff"],
  txt: ["T", "#7d8590", "#fff"], log: ["T", "#7d8590", "#fff"], ini: ["I", "#6a9955", "#fff"], cfg: ["I", "#6a9955", "#fff"], conf: ["I", "#6a9955", "#fff"],
  cmake: ["CM", "#064f8c", "#fff"], mk: ["MK", "#9a6b3f", "#fff"],
}
const FILE_BADGE_DEFAULT = ["•", "#7d8590", "#fff"]

const LANG_MAP = {
  c: ["C", "c"], h: ["C", "c"], cpp: ["C++", "c"], cc: ["C++", "c"], cxx: ["C++", "c"], hpp: ["C++", "c"], hh: ["C++", "c"], hxx: ["C++", "c"], ino: ["C++", "c"], m: ["Objective-C", "c"], mm: ["Objective-C++", "c"],
  cs: ["C#", "c"], java: ["Java", "c"], kt: ["Kotlin", "c"], swift: ["Swift", "c"], go: ["Go", "c"], rs: ["Rust", "c"], php: ["PHP", "c"],
  js: ["JavaScript", "c"], mjs: ["JavaScript", "c"], cjs: ["JavaScript", "c"], jsx: ["JavaScript React", "c"], ts: ["TypeScript", "c"], tsx: ["TypeScript React", "c"],
  py: ["Python", "hash"], pyw: ["Python", "hash"], sh: ["Shell 脚本", "hash"], bash: ["Shell 脚本", "hash"], zsh: ["Shell 脚本", "hash"],
  yml: ["YAML", "hash"], yaml: ["YAML", "hash"], toml: ["TOML", "hash"], ini: ["INI", "hash"], cfg: ["配置文件", "hash"], conf: ["配置文件", "hash"], cmake: ["CMake", "hash"],
  json: ["JSON", "json"], jsonc: ["JSON", "c"],
  css: ["CSS", "css"], scss: ["SCSS", "css"], less: ["Less", "css"],
  html: ["HTML", "plain"], htm: ["HTML", "plain"], xml: ["XML", "plain"], svg: ["SVG", "plain"], vue: ["Vue", "plain"],
  md: ["Markdown", "plain"], markdown: ["Markdown", "plain"], txt: ["纯文本", "plain"], log: ["日志", "plain"],
}
const FENCE_LANG = {
  c: "c", h: "c", cpp: "cpp", cc: "cpp", cxx: "cpp", hpp: "cpp", hh: "cpp", hxx: "cpp", ino: "cpp", m: "objc", mm: "objc++",
  cs: "csharp", java: "java", kt: "kotlin", swift: "swift", go: "go", rs: "rust", php: "php",
  js: "javascript", mjs: "javascript", cjs: "javascript", jsx: "jsx", ts: "typescript", tsx: "tsx", py: "python", pyw: "python",
  sh: "bash", bash: "bash", zsh: "bash", yml: "yaml", yaml: "yaml", toml: "toml", json: "json", jsonc: "jsonc",
  css: "css", scss: "scss", less: "less", html: "html", htm: "html", xml: "xml", svg: "xml", vue: "vue", md: "markdown", markdown: "markdown",
}

const state = {
  ready: false, initialized: false, closed: false,
  caps: {}, context: {}, entryResult: null, mode: "thread", pluginId: "", lastDeepLink: "",
  projectPath: null, projectName: "",
  expanded: new Set(), children: new Map(),
  tabs: new Map(), order: [], activePath: null,
  pendingSave: 0,
  highlightTimer: null,
  autoSave: false, autoSaveTimer: null,
  chord: null, chordTimer: null,
  tabEscape: false, lastFocusRefresh: 0,
  chat: {
    config: null, model: "", models: [], conversationId: null, title: "",
    items: [], streaming: false, job: null, steps: [], pollTimer: null, pollFailures: 0,
    includeFile: true, includeSelection: true, settingsSaving: false, historyBusy: false,
    changes: [], busyChange: false,
  },
}

// ---------- 与宿主的 JSON-RPC 通信 ----------
const pending = new Map()
let sequence = 0
const send = message => window.parent.postMessage({ jsonrpc: "2.0", ...message }, "*")

function request(method, params, timeoutMs = 20000) {
  if (state.closed || pending.size >= 12) return Promise.reject(new Error("窗口不可用，请重新打开。"))
  const id = `codewin-${++sequence}`
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id)
      const error = new Error("请求超时")
      error.timeout = true
      reject(error)
    }, timeoutMs)
    pending.set(id, { resolve, reject, timer })
    try { send({ id, method, params }) }
    catch {
      clearTimeout(timer); pending.delete(id)
      reject(new Error("无法连接到宿主，请重新打开窗口。"))
    }
  })
}

async function callTool(name, args, timeoutMs = 30000) {
  try {
    const result = await request("tools/call", { name, arguments: args }, timeoutMs)
    if (!result || typeof result !== "object") return { isError: true, content: [{ type: "text", text: "宿主未返回结果。" }] }
    return result
  } catch (error) {
    if (error.timeout) return { isError: true, content: [{ type: "text", text: "操作超时，结果未确认，请刷新核对。" }] }
    throw error
  }
}

const toolError = result => {
  const text = result?.content?.find?.(item => item?.type === "text")?.text
  return typeof text === "string" && text ? text : "操作失败。"
}

function receive(event) {
  if (event.source !== window.parent || state.closed) return
  const message = event.data
  if (!message || typeof message !== "object" || message.jsonrpc !== "2.0") return
  if (!("method" in message)) {
    if (!pending.has(message.id)) return
    const task = pending.get(message.id)
    if (!("error" in message) && !("result" in message)) return
    pending.delete(message.id)
    clearTimeout(task.timer)
    if (message.error) task.reject(new Error(message.error.message || "宿主未完成请求。"))
    else task.resolve(message.result)
    return
  }
  const method = message.method
  if (message.id === undefined) {
    if (method === "ui/notifications/tool-result") {
      if (state.initialized) onEntryResult(message.params)
      else state.entryResult = message.params
    } else if (method === "ui/notifications/host-context-changed") {
      hostContext(message.params ?? {})
    } else if (method === "ui/notifications/tool-cancelled") {
      if (!state.projectPath && state.initialized) showWelcome("打开操作已取消。", [{ label: "打开工程文件夹", primary: true, onClick: openFolderFlow }])
    }
    return
  }
  if (method === "ping") { send({ id: message.id, result: {} }); return }
  if (method === "ui/resource-teardown") { handleTeardown(message.id); return }
  send({ id: message.id, error: { code: -32601, message: "Method not supported" } })
}

function hostContext(value) {
  if (!value || typeof value !== "object") return
  state.context = { ...state.context, ...value }
  if (state.context.theme === "light" || state.context.theme === "dark") document.documentElement.dataset.theme = state.context.theme
  if (state.initialized) handleDeepLink()
}

async function init() {
  if (window.parent === window) {
    showWelcome("请在 Qoder 中通过会话侧边栏打开此页面；直接打开 HTML 无法连接宿主。")
    setStatusLeft("未连接宿主")
    return
  }
  try {
    const result = await request("ui/initialize", {
      protocolVersion: "2026-01-26",
      appInfo: { name: "code-window", version: APP_VERSION },
      appCapabilities: { availableDisplayModes: ["fullscreen"] },
    }, 15000)
    if (state.closed) return
    if (result?.protocolVersion !== "2026-01-26") throw new Error("宿主协议版本不匹配，请更新 Qoder。")
    state.caps = result.hostCapabilities && typeof result.hostCapabilities === "object" ? result.hostCapabilities : {}
    hostContext(result.hostContext ?? {})
    send({ method: "ui/notifications/initialized", params: {} })
    state.ready = Boolean(state.caps.serverTools)
    applyCapabilities()
    state.initialized = true
    if (!state.ready) { showWelcome("当前宿主不支持工具调用，无法浏览工程文件。"); setStatusLeft("功能不可用"); return }
    void initChatConfig()
    if (state.entryResult) { const entry = state.entryResult; state.entryResult = null; onEntryResult(entry) }
    else showWelcome("正在等待宿主提供当前会话的工程文件夹…")
  } catch (error) {
    if (!state.closed) { showWelcome(error?.message || "连接宿主失败，请重新打开窗口。"); setStatusLeft("连接失败") }
  }
}

function applyCapabilities() {
  const canIndependent = state.mode !== "global" && Boolean(state.caps.openLinks)
  ui.openIndependent.hidden = !canIndependent
  updateChatControls()
}

// ---------- 通用界面反馈 ----------
function setStatusLeft(text) { ui.statusLeft.textContent = text }

function showToast(message, error = false, duration = 4000) {
  if (state.closed) return
  while (ui.toasts.children.length >= 4) ui.toasts.firstElementChild.remove()
  const node = document.createElement("div")
  node.className = "toast" + (error ? " error" : "")
  node.textContent = message
  ui.toasts.append(node)
  setTimeout(() => node.remove(), duration)
}

function showWelcome(text, actions = []) {
  ui.breadcrumb.hidden = true
  ui.welcome.hidden = false
  ui.editor.hidden = true
  if (!ui.findBar.hidden) closeFindBar()
  ui.welcomeText.textContent = text
  ui.welcomeActions.replaceChildren()
  for (const action of actions) {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "btn" + (action.primary ? " primary" : "")
    button.textContent = action.label
    button.addEventListener("click", action.onClick)
    ui.welcomeActions.append(button)
  }
  refreshEditorButtons()
}

// ---------- 对话框 ----------
let promptState = null
function promptDialog(options) {
  return new Promise(resolve => {
    promptState = { resolve, validate: options.validate || null }
    ui.promptTitle.textContent = options.title
    ui.promptHint.textContent = options.hint || ""
    ui.promptHint.hidden = !options.hint
    ui.promptLabel.textContent = options.label || ""
    ui.promptInput.placeholder = options.placeholder || ""
    ui.promptInput.value = options.value || ""
    ui.promptError.textContent = ""
    ui.promptOk.textContent = options.okLabel || "确定"
    ui.promptOk.disabled = false
    ui.promptBackdrop.hidden = false
    requestAnimationFrame(() => { ui.promptInput.focus(); ui.promptInput.select() })
  })
}

function closePrompt(value) {
  const current = promptState
  promptState = null
  ui.promptBackdrop.hidden = true
  current?.resolve(value)
}

async function onPromptSubmit(event) {
  event.preventDefault()
  if (!promptState) return
  const value = ui.promptInput.value.trim()
  if (!promptState.validate) { closePrompt(value); return }
  ui.promptOk.disabled = true
  ui.promptError.textContent = ""
  ui.promptForm.setAttribute("aria-busy", "true")
  try {
    const error = await promptState.validate(value)
    if (!promptState) return
    if (error) { ui.promptError.textContent = error; ui.promptInput.focus(); return }
    closePrompt(value)
  } catch (error) {
    if (promptState) ui.promptError.textContent = error?.message || "操作失败。"
  } finally {
    ui.promptOk.disabled = false
    ui.promptForm.removeAttribute("aria-busy")
  }
}

function confirmDialog({ title, message, actions }) {
  return new Promise(resolve => {
    ui.modalTitle.textContent = title
    ui.modalText.textContent = message
    ui.modalActions.replaceChildren()
    let settled = false
    const finish = value => {
      if (settled) return
      settled = true
      ui.modalBackdrop.hidden = true
      resolve(value)
    }
    for (const action of actions) {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "btn" + (action.primary ? " primary" : "") + (action.danger ? " danger" : "")
      button.textContent = action.label
      button.addEventListener("click", () => finish(action.value))
      ui.modalActions.append(button)
    }
    ui.modalBackdrop.hidden = false
    ui.modalActions.firstElementChild?.focus()
  })
}

// 拖拽关闭对话框时视为取消
ui.modalBackdrop.addEventListener("click", event => { if (event.target === ui.modalBackdrop && ui.modalActions.firstElementChild) ui.modalActions.firstElementChild.click() })
ui.promptBackdrop.addEventListener("click", event => { if (event.target === ui.promptBackdrop) closePrompt(null) })

// ---------- 文件图标与语言 ----------
function extOf(name) {
  const base = String(name).split("/").pop()
  const index = base.lastIndexOf(".")
  return index > 0 ? base.slice(index + 1).toLowerCase() : ""
}

function fileIcon(name) {
  const base = String(name).split("/").pop()
  const ext = extOf(name)
  let badge = FILE_BADGES[ext]
  if (!badge && /^(makefile|gnumakefile)$/i.test(base)) badge = FILE_BADGES.mk
  if (!badge) badge = FILE_BADGE_DEFAULT
  const span = document.createElement("span")
  span.className = "file-icon" + (badge[0].length > 1 ? " wide" : "")
  span.style.background = badge[1]
  span.style.color = badge[2]
  span.textContent = badge[0]
  span.setAttribute("aria-hidden", "true")
  return span
}

function languageInfo(name) {
  const base = String(name).split("/").pop()
  if (/^(makefile|gnumakefile)$/i.test(base)) return ["Makefile", "hash"]
  return LANG_MAP[extOf(name)] || ["纯文本", "plain"]
}

// ---------- 语法高亮（自包含，无外部依赖） ----------
const KW_CTRL = new Set(["if", "else", "for", "while", "do", "switch", "case", "default", "break", "continue", "return", "goto", "try", "catch", "finally", "throw", "await", "yield", "new", "delete", "typeof", "instanceof", "in", "of", "match", "with", "as", "assert", "raise", "pass", "elif", "then", "fi", "done", "esac", "select", "defer", "go"])
const KW_PLAIN = new Set(["const", "static", "extern", "inline", "register", "volatile", "restrict", "auto", "typedef", "struct", "union", "enum", "class", "namespace", "template", "typename", "public", "private", "protected", "virtual", "override", "final", "using", "friend", "explicit", "operator", "export", "import", "from", "package", "func", "fn", "let", "var", "mut", "pub", "use", "mod", "impl", "trait", "where", "interface", "type", "extends", "implements", "abstract", "sealed", "readonly", "declare", "module", "require", "async", "sizeof", "def", "lambda", "global", "nonlocal", "del", "echo", "local", "self", "this", "super", "nil", "None", "True", "False", "true", "false", "null", "nullptr", "NULL", "TRUE", "FALSE", "undefined", "and", "or", "not", "is"])
const KW_TYPE = new Set(["void", "char", "short", "int", "long", "float", "double", "signed", "unsigned", "bool", "boolean", "byte", "string", "String", "str", "list", "dict", "tuple", "set", "any", "unknown", "never", "object", "number", "bigint", "symbol", "size_t", "ssize_t", "ptrdiff_t", "intptr_t", "uintptr_t", "int8_t", "int16_t", "int32_t", "int64_t", "uint8_t", "uint16_t", "uint32_t", "uint64_t", "u8", "u16", "u32", "u64", "i8", "i16", "i32", "i64", "usize", "isize", "f32", "f64", "Vec", "Option", "Result", "Box", "wchar_t", "__IO", "HAL_StatusTypeDef", "IRQn_Type"])

const escapeHtml = value => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

function tokenize(text, regex, classify) {
  regex.lastIndex = 0
  let out = "", last = 0, guard = 0, match
  while ((match = regex.exec(text)) !== null) {
    const token = match[0]
    if (!token) { regex.lastIndex++; if (++guard > 10000) break; continue }
    out += escapeHtml(text.slice(last, match.index))
    const cls = classify(token)
    out += cls ? `<span class="tok-${cls}">${escapeHtml(token)}</span>` : escapeHtml(token)
    last = match.index + token.length
  }
  out += escapeHtml(text.slice(last))
  return out
}

const C_LIKE_REGEX = /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?|^[ \t]*#[^\n]*|\b(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfF]*\b|[A-Za-z_]\w*/gm
function classifyCode(token) {
  if (token.startsWith("//") || token.startsWith("/*")) return "com"
  const first = token[0]
  if (first === '"' || first === "'" || first === "`") return "str"
  if (first === "#" || first === " " || first === "\t") return "pre"
  if (/^(?:0[xXbB]|\d)/.test(token)) return "num"
  if (KW_CTRL.has(token)) return "ctrl"
  if (KW_TYPE.has(token)) return "type"
  if (KW_PLAIN.has(token)) return "kw"
  return null
}

const HASH_REGEX = /#[^\n]*|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)[uUlLfF]*\b|[A-Za-z_]\w*/gm
function classifyHash(token) {
  if (token.startsWith("#")) return "com"
  const first = token[0]
  if (first === '"' || first === "'") return "str"
  if (/^(?:0[xX]|\d)/.test(token)) return "num"
  if (KW_CTRL.has(token)) return "ctrl"
  if (KW_TYPE.has(token)) return "type"
  if (KW_PLAIN.has(token)) return "kw"
  return null
}

const JSON_REGEX = /"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g
function classifyJson(token) {
  if (token[0] === '"') return "str"
  if (/^-?\d/.test(token)) return "num"
  return "kw"
}

const CSS_REGEX = /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|#[0-9a-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|s|ms|deg)?\b|[A-Za-z-][\w-]*/g
function classifyCss(token) {
  if (token.startsWith("/*")) return "com"
  const first = token[0]
  if (first === '"' || first === "'") return "str"
  if (first === "#" || /^-?\d/.test(token)) return "num"
  return null
}

function highlightByProfile(profile, text) {
  if (profile === "c") return tokenize(text, C_LIKE_REGEX, classifyCode)
  if (profile === "hash") return tokenize(text, HASH_REGEX, classifyHash)
  if (profile === "json") return tokenize(text, JSON_REGEX, classifyJson)
  if (profile === "css") return tokenize(text, CSS_REGEX, classifyCss)
  return escapeHtml(text)
}

const HIGHLIGHT_LIMIT = 200000

// ---------- 工程打开与文件树 ----------
function baseName(value) {
  return String(value).split(/[\\/]/).filter(Boolean).pop() || String(value)
}

function renderProjectHeader() {
  const open = Boolean(state.projectPath)
  ui.projectChip.textContent = open ? state.projectPath : "未打开文件夹"
  ui.projectChip.title = open ? state.projectPath : ""
  ui.projectName.textContent = open ? state.projectName : "未打开文件夹"
  ui.projectRoot.title = open ? state.projectPath : ""
  document.title = open ? `${state.projectName} - 编程窗口` : "编程窗口"
  ui.newFileBtn.disabled = !open
  ui.refreshTreeBtn.disabled = !open
}

async function openProject(rawPath) {
  const target = String(rawPath ?? "").trim()
  if (!target) throw new Error("请输入工程文件夹的绝对路径。")
  setStatusLeft("正在打开工程文件夹…")
  const res = await callTool("list_directory", { projectPath: target, relativePath: "" })
  if (res.isError) throw new Error(toolError(res))
  const data = res.structuredContent ?? {}
  const projectPath = typeof data.projectPath === "string" && data.projectPath ? data.projectPath : target
  const entries = Array.isArray(data.entries) ? data.entries : []

  state.projectPath = projectPath
  state.projectName = baseName(projectPath)
  state.expanded = new Set()
  state.children = new Map([["", entries]])
  state.tabs = new Map()
  state.order = []
  state.activePath = null
  ui.codeInput.value = ""
  ui.codeHighlight.innerHTML = ""
  ui.gutter.textContent = ""
  renderProjectHeader()
  renderTree()
  renderTabs()
  syncEditor()
  updateComposerContext()
  void chatOnProjectOpened()
  setStatusLeft(`已打开 ${state.projectName}`)
  if (data.truncated) showToast("该文件夹条目过多，仅显示前 2000 项。", true)
  return projectPath
}

// ---------- 文件夹选择对话框 ----------
let folderDialogOpen = false
let folderBrowseSeq = 0

function folderHint(text) {
  const p = document.createElement("p")
  p.className = "folder-hint"
  p.textContent = text
  return p
}

function openFolderFlow() {
  if (state.closed || !state.ready) return
  if ([...state.tabs.values()].some(isDirty)) { showToast("当前有未保存的文件，请先保存或放弃修改后再切换文件夹。", true); return }
  ui.folderTitle.textContent = state.projectPath ? "打开其他工程文件夹" : "打开工程文件夹"
  ui.folderPathInput.value = state.projectPath || ""
  ui.folderError.textContent = ""
  ui.folderChoose.disabled = false
  ui.folderBackdrop.hidden = false
  folderDialogOpen = true
  requestAnimationFrame(() => { ui.folderPathInput.focus(); ui.folderPathInput.select() })
  void browseFoldersForDialog(state.projectPath || null)
}

function closeFolderDialog() {
  if (!folderDialogOpen) return
  folderDialogOpen = false
  ui.folderBackdrop.hidden = true
  ui.folderChoose.disabled = false
}

async function browseFoldersForDialog(targetPath) {
  if (state.closed || !folderDialogOpen) return
  const seq = ++folderBrowseSeq
  ui.folderError.textContent = ""
  ui.folderList.replaceChildren(folderHint("正在读取文件夹…"))
  try {
    const res = await callTool("browse_folders", { path: targetPath || null })
    if (seq !== folderBrowseSeq || !folderDialogOpen || state.closed) return
    if (res.isError) throw new Error(toolError(res))
    const data = res.structuredContent ?? {}
    if (typeof data.path === "string" && data.path) ui.folderPathInput.value = data.path
    renderFolderEntries(data)
  } catch (error) {
    if (seq === folderBrowseSeq && folderDialogOpen) {
      ui.folderList.replaceChildren()
      ui.folderError.textContent = error?.message || "无法读取文件夹。"
    }
  }
}

function renderFolderEntries(data) {
  const frag = document.createDocumentFragment()
  if (typeof data.path === "string" && data.path) {
    const rootLink = document.createElement("button")
    rootLink.type = "button"; rootLink.className = "folder-row root-link"; rootLink.title = "查看本机所有磁盘与常用位置"
    const rootIcon = document.createElement("span"); rootIcon.className = "folder-icon"; rootIcon.style.color = "var(--muted)"; rootIcon.innerHTML = ICON_DRIVE; rootLink.append(rootIcon)
    const rootName = document.createElement("span"); rootName.className = "folder-name"; rootName.textContent = "此电脑（所有磁盘）"; rootLink.append(rootName)
    rootLink.addEventListener("click", () => { ui.folderPathInput.value = ""; void browseFoldersForDialog(null) })
    frag.append(rootLink)
  }
  if (typeof data.parent === "string" && data.parent) {
    const row = document.createElement("button")
    row.type = "button"; row.className = "folder-row parent"; row.title = data.parent
    const icon = document.createElement("span"); icon.className = "folder-icon"; icon.innerHTML = ICON_FOLDER; row.append(icon)
    const name = document.createElement("span"); name.className = "folder-name"; name.textContent = "..（上一级）"; row.append(name)
    row.addEventListener("click", () => { ui.folderPathInput.value = data.parent; void browseFoldersForDialog(data.parent) })
    frag.append(row)
  }
  const entries = Array.isArray(data.entries) ? data.entries : []
  if (entries.length === 0) frag.append(folderHint(data.path ? "（没有子文件夹，可直接点击“打开此文件夹”）" : "（没有可用位置）"))
  for (const entry of entries) {
    const row = document.createElement("button")
    row.type = "button"; row.className = "folder-row"; row.title = entry.path || entry.name
    const icon = document.createElement("span"); icon.className = "folder-icon"; icon.innerHTML = ICON_FOLDER; row.append(icon)
    const name = document.createElement("span"); name.className = "folder-name"; name.textContent = entry.name; row.append(name)
    row.addEventListener("click", () => { ui.folderPathInput.value = entry.path; void browseFoldersForDialog(entry.path) })
    frag.append(row)
  }
  ui.folderList.replaceChildren(frag)
  ui.folderList.scrollTop = 0
}

async function chooseFolder() {
  if (state.closed || ui.folderChoose.disabled) return
  const value = ui.folderPathInput.value.trim()
  if (!value) { ui.folderError.textContent = "请输入或选择一个文件夹。"; ui.folderPathInput.focus(); return }
  if ([...state.tabs.values()].some(isDirty)) { ui.folderError.textContent = "当前有未保存的文件，请先保存或放弃修改后再切换文件夹。"; return }
  ui.folderChoose.disabled = true
  ui.folderError.textContent = ""
  try {
    await openProject(value)
    closeFolderDialog()
  } catch (error) {
    if (folderDialogOpen) ui.folderError.textContent = error?.message || "无法打开该文件夹。"
  } finally { ui.folderChoose.disabled = false }
}

async function pickFolderNative() {
  if (state.closed || !folderDialogOpen || ui.folderNative.disabled) return
  ui.folderNative.disabled = true
  ui.folderChoose.disabled = true
  ui.folderList.classList.add("disabled")
  ui.folderNative.textContent = "请在弹出的窗口中选择…"
  ui.folderError.textContent = ""
  try {
    const res = await callTool("pick_folder", {}, 15 * 60 * 1000)
    if (state.closed || !folderDialogOpen) return
    if (res.isError) throw new Error(toolError(res))
    const data = res.structuredContent ?? {}
    if (data.available === false) { ui.folderError.textContent = "当前系统暂不支持系统文件夹选择窗口，请在下方列表中浏览磁盘。"; return }
    if (data.canceled || typeof data.path !== "string" || !data.path) return
    ui.folderPathInput.value = data.path
    await browseFoldersForDialog(data.path)
  } catch (error) {
    if (!state.closed && folderDialogOpen) ui.folderError.textContent = `无法打开系统文件夹选择窗口：${error?.message || "未知错误"}。请在下方列表中浏览磁盘。`
  } finally {
    ui.folderNative.disabled = false
    ui.folderChoose.disabled = false
    ui.folderList.classList.remove("disabled")
    ui.folderNative.textContent = "浏览磁盘…"
  }
}

function renderTree() {
  const frag = document.createDocumentFragment()
  if (!state.projectPath) {
    const hint = document.createElement("p"); hint.className = "tree-hint"; hint.textContent = "尚未打开工程文件夹"; frag.append(hint)
    ui.fileTree.replaceChildren(frag); return
  }
  const rootEntries = state.children.get("") || []
  if (rootEntries.length === 0) {
    const hint = document.createElement("p"); hint.className = "tree-hint"; hint.textContent = "（空文件夹）"; frag.append(hint)
    ui.fileTree.replaceChildren(frag); return
  }
  const loadingRow = (text, depth) => {
    const row = document.createElement("div"); row.className = "tree-row loading"; row.style.setProperty("--depth", String(depth)); row.textContent = text
    return row
  }
  const build = (entries, parent, depth) => {
    for (const entry of entries) {
      const rel = parent ? `${parent}/${entry.name}` : entry.name
      if (entry.type === "directory") {
        const open = state.expanded.has(rel)
        const row = document.createElement("button")
        row.type = "button"; row.className = "tree-row"; row.style.setProperty("--depth", String(depth))
        row.title = rel; row.setAttribute("aria-expanded", String(open))
        row.dataset.kind = "directory"; row.dataset.rel = rel
        const chev = document.createElement("span"); chev.className = "chev" + (open ? " open" : ""); chev.innerHTML = ICON_CHEVRON; row.append(chev)
        const icon = document.createElement("span"); icon.className = "folder-icon"; icon.innerHTML = ICON_FOLDER; row.append(icon)
        const name = document.createElement("span"); name.className = "tree-name"; name.textContent = entry.name; row.append(name)
        row.addEventListener("click", () => void toggleDir(rel))
        frag.append(row)
        if (open) {
          const kids = state.children.get(rel)
          if (kids === undefined) frag.append(loadingRow("正在加载…", depth + 1))
          else if (kids.length === 0) frag.append(loadingRow("（空）", depth + 1))
          else build(kids, rel, depth + 1)
        }
      } else if (entry.type === "file") {
        const row = document.createElement("button")
        row.type = "button"; row.className = "tree-row" + (rel === state.activePath ? " active" : ""); row.style.setProperty("--depth", String(depth)); row.title = rel
        row.dataset.kind = "file"; row.dataset.rel = rel
        const spacer = document.createElement("span"); spacer.className = "chev"; row.append(spacer)
        row.append(fileIcon(entry.name))
        const name = document.createElement("span"); name.className = "tree-name"; name.textContent = entry.name; row.append(name)
        row.addEventListener("click", () => void openFile(rel))
        frag.append(row)
      }
    }
  }
  build(rootEntries, "", 0)
  ui.fileTree.replaceChildren(frag)
}

async function toggleDir(rel) {
  if (state.closed || !state.projectPath) return
  if (state.expanded.has(rel)) { state.expanded.delete(rel); renderTree(); return }
  const project = state.projectPath
  state.expanded.add(rel)
  renderTree()
  if (state.children.has(rel)) return
  try {
    const res = await callTool("list_directory", { projectPath: project, relativePath: rel })
    if (state.closed || state.projectPath !== project) return
    if (res.isError) throw new Error(toolError(res))
    state.children.set(rel, Array.isArray(res.structuredContent?.entries) ? res.structuredContent.entries : [])
    if (res.structuredContent?.truncated) showToast(`目录 ${rel} 条目过多，仅显示前 2000 项。`, true)
  } catch (error) {
    if (state.projectPath !== project) return
    state.expanded.delete(rel)
    showToast(`无法读取目录 ${rel}：${error?.message || "未知错误"}`, true)
  }
  if (!state.closed) renderTree()
}

async function refreshTreeAndClean() {
  if (state.closed || !state.projectPath) return
  const project = state.projectPath
  const dirs = ["", ...state.expanded]
  for (const dir of dirs) {
    const res = await callTool("list_directory", { projectPath: project, relativePath: dir })
    if (state.closed || state.projectPath !== project) return
    if (res.isError) { if (dir !== "") state.expanded.delete(dir); continue }
    state.children.set(dir, Array.isArray(res.structuredContent?.entries) ? res.structuredContent.entries : [])
  }
  renderTree()
  setStatusLeft("文件树已刷新")
}

// ---------- 资源管理器右键菜单与文件操作 ----------
let fileClipboard = null
let treeMenuOpen = false

function parentDir(rel) { const index = String(rel).lastIndexOf("/"); return index === -1 ? "" : String(rel).slice(0, index) }
function joinRel(dir, name) { return dir ? `${dir}/${name}` : name }

function expandFoldersFor(relDir) {
  if (!relDir) return
  let cur = ""
  for (const part of String(relDir).split("/")) {
    if (!part) continue
    cur = cur ? `${cur}/${part}` : part
    state.expanded.add(cur)
  }
}

function normalizeEntryInput(value) {
  const raw = String(value ?? "").trim().replaceAll("\\", "/")
  if (!raw) return { error: "请输入名称。" }
  if (raw.startsWith("/") || /^[A-Za-z]:/.test(raw)) return { error: "请输入相对路径，不能是绝对路径。" }
  const parts = raw.split("/").filter(part => part !== "" && part !== ".")
  if (!parts.length) return { error: "请输入有效的名称。" }
  if (parts.some(part => part === "..")) return { error: "路径不能包含 ..。" }
  return { rel: parts.join("/") }
}

function remapTabsAfterMove(from, to) {
  const map = new Map()
  for (const oldPath of state.order) {
    if (oldPath === from || oldPath.startsWith(from + "/")) map.set(oldPath, to + oldPath.slice(from.length))
  }
  if (!map.size) return
  for (const [oldPath, newPath] of map) {
    const tab = state.tabs.get(oldPath)
    if (!tab) continue
    state.tabs.delete(oldPath)
    tab.path = newPath
    tab.name = newPath.split("/").pop()
    state.tabs.set(newPath, tab)
    state.order = state.order.map(p => p === oldPath ? newPath : p)
    if (state.activePath === oldPath) state.activePath = newPath
  }
  renderTabs()
  if (state.activePath) syncEditor()
}

function remapExpandedAfterMove(from, to) {
  const expanded = new Set()
  for (const key of state.expanded) expanded.add(key === from || key.startsWith(from + "/") ? to + key.slice(from.length) : key)
  state.expanded = expanded
  const children = new Map()
  for (const [key, value] of state.children) children.set(key === from || key.startsWith(from + "/") ? to + key.slice(from.length) : key, value)
  state.children = children
}

function pruneStateAfterDelete(rel) {
  const affected = state.order.filter(p => p === rel || p.startsWith(rel + "/"))
  for (const p of affected) closeTabImmediate(p)
  for (const key of [...state.expanded]) if (key === rel || key.startsWith(rel + "/")) state.expanded.delete(key)
  for (const key of [...state.children.keys()]) if (key === rel || key.startsWith(rel + "/")) state.children.delete(key)
}

function newFileFlow(baseDir = "") {
  if (!state.projectPath) { showToast("请先打开工程文件夹。", true); return }
  const dir = typeof baseDir === "string" ? baseDir : ""
  promptDialog({
    title: "新建文件",
    hint: dir ? `将在文件夹 ${dir}/ 下创建；可输入子路径，例如 util.h 或 sub/util.h。` : "输入相对工程根目录的文件路径，例如 src/util.h 或 notes/plan.md。",
    label: dir ? `相对 ${dir}/ 的文件路径` : "文件路径",
    placeholder: "util.h",
    okLabel: "创建",
    validate: async value => {
      const parsed = normalizeEntryInput(value)
      if (parsed.error) return parsed.error === "请输入名称。" ? "请输入文件路径。" : parsed.error
      const rel = joinRel(dir, parsed.rel)
      const project = state.projectPath
      try {
        const res = await callTool("write_file", { projectPath: project, relativePath: rel, content: "", ifMatch: null })
        if (res.isError) return toolError(res)
        const outcome = res.structuredContent?.outcome
        if (outcome === "exists") return "同名文件或文件夹已存在。"
        if (outcome !== "saved") return "创建失败，请重试。"
      } catch (error) { return error?.message || "创建失败。" }
      if (state.projectPath !== project) return null
      expandFoldersFor(dir)
      await refreshTreeAndClean()
      void openFile(rel)
      showToast(`已创建 ${rel}`)
      return null
    },
  })
}

function newFolderFlow(baseDir = "") {
  if (!state.projectPath) { showToast("请先打开工程文件夹。", true); return }
  const dir = typeof baseDir === "string" ? baseDir : ""
  promptDialog({
    title: "新建文件夹",
    hint: dir ? `将在文件夹 ${dir}/ 下创建；可输入多级名称，例如 drivers/uart。` : "输入相对工程根目录的文件夹路径，例如 drivers/uart。",
    label: dir ? `相对 ${dir}/ 的文件夹路径` : "文件夹路径",
    placeholder: "new-folder",
    okLabel: "创建",
    validate: async value => {
      const parsed = normalizeEntryInput(value)
      if (parsed.error) return parsed.error === "请输入名称。" ? "请输入文件夹名称。" : parsed.error
      const rel = joinRel(dir, parsed.rel)
      const project = state.projectPath
      try {
        const res = await callTool("create_directory", { projectPath: project, relativePath: rel })
        if (res.isError) return toolError(res)
        const outcome = res.structuredContent?.outcome
        if (outcome === "exists") return "同名文件或文件夹已存在。"
        if (outcome !== "created") return "创建失败，请重试。"
      } catch (error) { return error?.message || "创建失败。" }
      if (state.projectPath !== project) return null
      expandFoldersFor(rel)
      await refreshTreeAndClean()
      showToast(`已创建文件夹 ${rel}`)
      return null
    },
  })
}

function renameEntry(target) {
  if (!state.projectPath || !target) return
  const rel = target.rel
  const isDir = target.type === "directory"
  promptDialog({
    title: isDir ? "重命名文件夹" : "重命名文件",
    hint: "输入新名称；也可输入相对工程根目录的路径将其移动到其他目录。",
    label: "新名称",
    value: rel.split("/").pop(),
    okLabel: "重命名",
    validate: async value => {
      const parsed = normalizeEntryInput(value)
      if (parsed.error) return parsed.error
      const to = parsed.rel.includes("/") ? parsed.rel : joinRel(parentDir(rel), parsed.rel)
      if (to === rel) return null
      const project = state.projectPath
      try {
        const res = await callTool("rename_path", { projectPath: project, from: rel, to })
        if (res.isError) return toolError(res)
        const outcome = res.structuredContent?.outcome
        if (outcome === "exists") return "目标位置已存在同名项目。"
        if (outcome !== "renamed") return "重命名失败，请重试。"
      } catch (error) { return error?.message || "重命名失败。" }
      if (state.projectPath !== project) return null
      remapTabsAfterMove(rel, to)
      remapExpandedAfterMove(rel, to)
      expandFoldersFor(parentDir(to))
      await refreshTreeAndClean()
      showToast(`已重命名为 ${to}`)
      return null
    },
  })
}

async function deleteEntry(target) {
  if (!state.projectPath || !target) return
  const rel = target.rel
  const isDir = target.type === "directory"
  const choice = await confirmDialog({
    title: `删除 ${rel.split("/").pop()}？`,
    message: isDir ? `将删除文件夹 ${rel} 及其中的所有内容，无法恢复。` : `将删除文件 ${rel}，无法恢复。`,
    actions: [{ label: "删除", value: "delete", danger: true }, { label: "取消", value: "cancel" }],
  })
  if (choice !== "delete") return
  const project = state.projectPath
  try {
    const res = await callTool("delete_path", { projectPath: project, relativePath: rel })
    if (res.isError) throw new Error(toolError(res))
    if (res.structuredContent?.outcome !== "deleted") throw new Error("删除未完成。")
  } catch (error) { showToast(`删除失败：${error?.message || "未知错误"}`, true); return }
  if (state.projectPath !== project) return
  if (fileClipboard && (fileClipboard.relativePath === rel || fileClipboard.relativePath.startsWith(rel + "/"))) fileClipboard = null
  pruneStateAfterDelete(rel)
  await refreshTreeAndClean()
  showToast(`已删除 ${rel}`)
}

function cutEntry(rel) {
  fileClipboard = { mode: "cut", relativePath: rel }
  showToast(`已剪切 ${rel}，右键目标文件夹选择「粘贴」即可移动`)
}

function copyEntry(rel) {
  fileClipboard = { mode: "copy", relativePath: rel }
  showToast(`已复制 ${rel}，右键目标文件夹选择「粘贴」`)
}

async function pasteEntry(targetDir) {
  if (!fileClipboard || !state.projectPath) return
  const src = fileClipboard
  const project = state.projectPath
  const dest = joinRel(targetDir, src.relativePath.split("/").pop())
  if (dest === src.relativePath) { showToast("已在当前所在位置。"); return }
  if (src.mode === "cut") {
    try {
      const res = await callTool("rename_path", { projectPath: project, from: src.relativePath, to: dest })
      if (res.isError) throw new Error(toolError(res))
      const outcome = res.structuredContent?.outcome
      if (outcome === "exists") { showToast(`目标位置已存在同名项目：${dest}`, true); return }
      if (outcome !== "renamed") throw new Error("移动未完成。")
    } catch (error) { showToast(`移动失败：${error?.message || "未知错误"}`, true); return }
    if (state.projectPath !== project) return
    fileClipboard = null
    remapTabsAfterMove(src.relativePath, dest)
    remapExpandedAfterMove(src.relativePath, dest)
    expandFoldersFor(targetDir)
    await refreshTreeAndClean()
    showToast(`已移动到 ${dest}`)
    return
  }
  try {
    const res = await callTool("copy_path", { projectPath: project, from: src.relativePath, to: dest })
    if (res.isError) throw new Error(toolError(res))
    const outcome = res.structuredContent?.outcome
    if (outcome === "exists") { showToast(`目标位置已存在同名项目：${dest}`, true); return }
    if (outcome !== "copied") throw new Error("粘贴未完成。")
  } catch (error) { showToast(`粘贴失败：${error?.message || "未知错误"}`, true); return }
  if (state.projectPath !== project) return
  expandFoldersFor(targetDir)
  await refreshTreeAndClean()
  showToast(`已粘贴到 ${dest}`)
}

async function copyEntryPath(rel, absolute) {
  if (!state.projectPath) return
  let value
  if (absolute) {
    const rootPath = state.projectPath.replace(/[\\/]+$/, "")
    const sep = rootPath.includes("\\") && !rootPath.includes("/") ? "\\" : "/"
    value = rel ? `${rootPath}${sep}${rel.split("/").join(sep)}` : rootPath
  } else {
    value = rel || "."
  }
  const ok = await copyText(value)
  showToast(ok ? `已复制：${value}` : "复制失败", !ok)
}

async function revealInExplorer(rel) {
  if (!state.projectPath) return
  try {
    const res = await callTool("reveal_in_explorer", { projectPath: state.projectPath, relativePath: rel || "" }, 15000)
    if (res.isError) throw new Error(toolError(res))
    if (res.structuredContent?.available === false) showToast("当前系统不支持在文件资源管理器中显示。", true)
  } catch (error) { showToast(`无法打开文件资源管理器：${error?.message || "未知错误"}`, true) }
}

function closeTreeMenu() {
  if (!treeMenuOpen && ui.treeMenu.hidden) return
  treeMenuOpen = false
  ui.treeMenu.hidden = true
}

function menuItem(label, shortcut, onClick, { danger = false, disabled = false, checked = false, title = "" } = {}) {
  const btn = document.createElement("button")
  btn.type = "button"
  btn.className = "context-menu-item" + (danger ? " danger" : "")
  btn.setAttribute("role", "menuitem")
  const main = document.createElement("span"); main.className = "menu-item-main"
  if (checked) { const chk = document.createElement("span"); chk.className = "menu-check"; chk.textContent = "✓"; chk.setAttribute("aria-hidden", "true"); main.append(chk) }
  const text = document.createElement("span"); text.textContent = label; main.append(text); btn.append(main)
  if (shortcut) { const key = document.createElement("span"); key.className = "context-menu-key"; key.textContent = shortcut; btn.append(key) }
  if (title) btn.title = title
  btn.disabled = Boolean(disabled)
  btn.addEventListener("click", () => { closeTreeMenu(); closeMenuBar(); if (!disabled) void onClick() })
  return btn
}

function menuSep() {
  const sep = document.createElement("div")
  sep.className = "context-menu-sep"
  sep.setAttribute("role", "separator")
  return sep
}

function openTreeMenu(event, target) {
  event.preventDefault()
  event.stopPropagation()
  closeMenuBar()
  const isDir = target.type === "directory" || target.type === "root"
  const baseDir = isDir ? (target.rel || "") : parentDir(target.rel)
  const items = []
  if (isDir) {
    items.push(menuItem("新建文件…", "", () => newFileFlow(baseDir)))
    items.push(menuItem("新建文件夹…", "", () => newFolderFlow(baseDir)))
    items.push(menuSep())
  }
  if (target.type !== "root") items.push(menuItem("在文件资源管理器中显示", "Shift+Alt+R", () => revealInExplorer(target.rel)))
  if (target.type !== "root") items.push(menuSep())
  if (target.type !== "root") {
    items.push(menuItem("剪切", "Ctrl+X", () => cutEntry(target.rel)))
    items.push(menuItem("复制", "Ctrl+C", () => copyEntry(target.rel)))
  }
  items.push(menuItem("粘贴", "Ctrl+V", () => pasteEntry(baseDir), { disabled: !fileClipboard }))
  items.push(menuSep())
  items.push(menuItem("复制路径", "Shift+Alt+C", () => copyEntryPath(target.rel, true)))
  items.push(menuItem("复制相对路径", "", () => copyEntryPath(target.rel, false)))
  if (target.type !== "root") {
    items.push(menuSep())
    items.push(menuItem("重命名…", "F2", () => renameEntry(target)))
    items.push(menuItem("删除", "Del", () => deleteEntry(target), { danger: true }))
  } else {
    items.push(menuSep())
    items.push(menuItem("刷新", "", () => refreshTreeAndClean()))
    items.push(menuItem("在文件资源管理器中显示", "Shift+Alt+R", () => revealInExplorer("")))
  }
  ui.treeMenu.replaceChildren(...items)
  ui.treeMenu.hidden = false
  treeMenuOpen = true
  const rect = ui.treeMenu.getBoundingClientRect()
  const left = Math.max(4, Math.min(event.clientX, window.innerWidth - rect.width - 6))
  const top = Math.max(4, Math.min(event.clientY, window.innerHeight - rect.height - 6))
  ui.treeMenu.style.left = `${left}px`
  ui.treeMenu.style.top = `${top}px`
  requestAnimationFrame(() => ui.treeMenu.querySelector("button:not(:disabled)")?.focus())
}

// ---------- 标签页与编辑器 ----------
function activeTab() { return state.activePath ? state.tabs.get(state.activePath) : null }
function isDirty(tab) { return Boolean(tab) && !tab.loading && !tab.error && tab.content !== tab.original }

function renderTabs() {
  const frag = document.createDocumentFragment()
  for (const rel of state.order) {
    const tab = state.tabs.get(rel)
    if (!tab) continue
    const dirty = isDirty(tab)
    const wrapper = document.createElement("div")
    wrapper.className = "tab" + (rel === state.activePath ? " active" : "") + (dirty ? " dirty" : "")
    wrapper.setAttribute("role", "tab")
    wrapper.setAttribute("aria-selected", String(rel === state.activePath))
    wrapper.tabIndex = rel === state.activePath ? 0 : -1
    wrapper.title = rel
    wrapper.append(fileIcon(tab.name))
    const label = document.createElement("span"); label.className = "tab-label"; label.textContent = tab.name; wrapper.append(label)
    const dot = document.createElement("span"); dot.className = "dirty-dot"; dot.title = "未保存"; dot.setAttribute("aria-hidden", "true"); wrapper.append(dot)
    const close = document.createElement("button")
    close.type = "button"; close.className = "tab-close"; close.title = "关闭"; close.setAttribute("aria-label", `关闭 ${tab.name}`); close.innerHTML = ICON_CLOSE
    close.addEventListener("click", event => { event.stopPropagation(); void requestCloseTab(rel) })
    wrapper.append(close)
    wrapper.addEventListener("click", () => activateTab(rel))
    wrapper.addEventListener("auxclick", event => { if (event.button === 1) { event.preventDefault(); void requestCloseTab(rel) } })
    wrapper.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); activateTab(rel) }
      else if (event.key === "Delete" && event.target === wrapper) { event.preventDefault(); void requestCloseTab(rel) }
    })
    frag.append(wrapper)
  }
  ui.tabbar.replaceChildren(frag)
}

function refreshTabsDirty() {
  state.order.forEach((rel, index) => {
    const node = ui.tabbar.children[index]
    const tab = state.tabs.get(rel)
    if (node && tab) node.classList.toggle("dirty", isDirty(tab))
  })
}

function saveActiveViewState() {
  const tab = activeTab()
  if (!tab || ui.editor.hidden) return
  tab.selStart = ui.codeInput.selectionStart
  tab.selEnd = ui.codeInput.selectionEnd
  tab.scrollTop = ui.codeInput.scrollTop
  tab.scrollLeft = ui.codeInput.scrollLeft
}

function activateTab(rel) {
  if (state.closed || !state.tabs.has(rel)) return
  if (state.activePath === rel) return
  saveActiveViewState()
  state.activePath = rel
  renderTabs()
  renderTree()
  syncEditor()
  if (!ui.editor.hidden) ui.codeInput.focus({ preventScroll: true })
}

async function openFile(rel) {
  if (state.closed || !state.projectPath) return
  if (state.tabs.has(rel)) { activateTab(rel); return }
  const project = state.projectPath
  const tab = { path: rel, name: rel.split("/").pop(), content: "", original: "", etag: null, size: 0, bom: false, eol: "\n", loading: true, error: null, saving: false, selStart: 0, selEnd: 0, scrollTop: 0, scrollLeft: 0, undo: [], redo: [], pendingSnap: null, lastUndoAt: 0, lastUndoKind: "" }
  state.tabs.set(rel, tab)
  state.order.push(rel)
  state.activePath = rel
  renderTabs()
  renderTree()
  syncEditor()
  try {
    const res = await callTool("read_file", { projectPath: project, relativePath: rel })
    if (res.isError) throw new Error(toolError(res))
    applyLoaded(tab, res.structuredContent ?? {})
  } catch (error) {
    tab.loading = false
    tab.error = error?.message || "读取失败。"
  }
  if (state.closed || state.projectPath !== project) return
  renderTabs()
  if (state.activePath === rel) {
    syncEditor()
    if (!ui.editor.hidden) ui.codeInput.focus({ preventScroll: true })
  }
  renderTree()
}

function applyLoaded(tab, data) {
  if (typeof data.content !== "string") throw new Error("宿主返回的文件内容无效。")
  const raw = data.content
  tab.bom = raw.startsWith("\uFEFF")
  const body = tab.bom ? raw.slice(1) : raw
  tab.eol = body.includes("\r\n") ? "\r\n" : "\n"
  tab.content = body.replace(/\r\n/g, "\n")
  tab.original = tab.content
  tab.etag = typeof data.etag === "string" ? data.etag : null
  tab.size = Number.isFinite(data.size) ? data.size : raw.length
  tab.loading = false
  tab.error = null
  tab.selStart = 0; tab.selEnd = 0; tab.scrollTop = 0; tab.scrollLeft = 0
  tab.undo = []; tab.redo = []; tab.pendingSnap = null; tab.lastUndoAt = 0; tab.lastUndoKind = ""
}

function encodeForDisk(tab) {
  let body = tab.eol === "\r\n" ? tab.content.replace(/\n/g, "\r\n") : tab.content
  if (tab.bom) body = "\uFEFF" + body
  return body
}

function closeTabImmediate(rel) {
  const index = state.order.indexOf(rel)
  if (index === -1) return
  const wasActive = state.activePath === rel
  state.order.splice(index, 1)
  state.tabs.delete(rel)
  if (wasActive) state.activePath = state.order[index] ?? state.order[index - 1] ?? null
  renderTabs()
  renderTree()
  syncEditor()
}

async function requestCloseTab(rel) {
  const tab = state.tabs.get(rel)
  if (!tab) return
  if (isDirty(tab)) {
    const choice = await confirmDialog({
      title: `关闭 ${tab.name}？`,
      message: "该文件有尚未保存的修改。",
      actions: [
        { label: "保存并关闭", value: "save", primary: true },
        { label: "放弃修改", value: "discard", danger: true },
        { label: "取消", value: "cancel" },
      ],
    })
    if (choice !== "save" && choice !== "discard") return
    if (choice === "save") {
      activateTab(rel)
      const saved = await saveActive()
      const current = state.tabs.get(rel)
      if (!saved || !current || isDirty(current)) return
    }
  }
  closeTabImmediate(rel)
}

function renderBreadcrumb() {
  const tab = activeTab()
  if (!tab) { ui.breadcrumbPath.replaceChildren(); return }
  const frag = document.createDocumentFragment()
  const parts = tab.path.split("/")
  parts.forEach((part, index) => {
    if (index > 0) { const sep = document.createElement("span"); sep.className = "crumb-sep"; sep.textContent = "›"; sep.setAttribute("aria-hidden", "true"); frag.append(sep) }
    const crumb = document.createElement("span"); crumb.className = "crumb"; crumb.textContent = part; frag.append(crumb)
  })
  ui.breadcrumbPath.replaceChildren(frag)
}

function refreshEditorButtons() {
  const tab = activeTab()
  ui.undoBtn.disabled = !tab || tab.loading || Boolean(tab.error) || tab.saving || !(tab.undo && tab.undo.length) || state.closed
  ui.saveBtn.disabled = !tab || tab.loading || Boolean(tab.error) || tab.saving || !isDirty(tab) || state.closed
  ui.reloadBtn.disabled = !tab || tab.loading || tab.saving || state.closed
  ui.saveBtn.title = tab?.saving ? "正在保存…" : "保存 (Ctrl+S)"
}

function syncEditor() {
  const tab = activeTab()
  ui.breadcrumb.hidden = !tab
  renderBreadcrumb()
  if (!tab) {
    showWelcome(state.projectPath ? "从左侧资源管理器选择一个文件开始编辑。" : "打开工程文件夹，在资源管理器中选择文件开始编辑。",
      state.projectPath ? [] : [{ label: "打开工程文件夹", primary: true, onClick: openFolderFlow }])
    updateComposerContext(); updateStatusPos(); updateStatusLang()
    return
  }
  if (tab.error) {
    showWelcome(`无法打开 ${tab.name}：${tab.error}`, [
      { label: "重试", primary: true, onClick: () => void reloadTab(tab.path) },
      { label: "关闭标签", onClick: () => closeTabImmediate(tab.path) },
    ])
    updateComposerContext(); updateStatusPos(); updateStatusLang()
    return
  }
  if (tab.loading) {
    showWelcome(`正在打开 ${tab.name}…`)
    updateComposerContext(); updateStatusPos(); updateStatusLang()
    return
  }
  ui.welcome.hidden = true
  ui.editor.hidden = false
  if (ui.codeInput.value !== tab.content) ui.codeInput.value = tab.content
  ui.codeInput.setAttribute("aria-label", `编辑 ${tab.path}`)
  renderHighlight(tab)
  renderGutter(tab)
  const length = tab.content.length
  const start = Math.max(0, Math.min(tab.selStart ?? 0, length))
  const end = Math.max(0, Math.min(tab.selEnd ?? length, length))
  try { ui.codeInput.setSelectionRange(start, end) } catch { /* 忽略 */ }
  ui.codeInput.scrollTop = tab.scrollTop || 0
  ui.codeInput.scrollLeft = tab.scrollLeft || 0
  syncScroll()
  if (!ui.findBar.hidden) updateFindCount()
  refreshEditorButtons()
  updateComposerContext(); updateStatusPos(); updateStatusLang()
}

function renderGutter(tab) {
  let count = 1
  for (let i = tab.content.indexOf("\n"); i !== -1; i = tab.content.indexOf("\n", i + 1)) count++
  let out = ""
  for (let line = 1; line <= count; line++) out += line === 1 ? "1" : `\n${line}`
  ui.gutter.textContent = out
  ui.gutter.style.minWidth = `${Math.max(42, String(count).length * 8 + 26)}px`
}

function renderHighlight(tab) {
  const profile = languageInfo(tab.name)[1]
  let html
  if (profile === "plain" || tab.content.length > HIGHLIGHT_LIMIT) html = escapeHtml(tab.content)
  else {
    try { html = highlightByProfile(profile, tab.content) }
    catch { html = escapeHtml(tab.content) }
  }
  // 末尾补一个空行占位，保证滚动到底部时高亮层不短于文本域
  ui.codeHighlight.innerHTML = html + "\n "
}

function scheduleHighlight(tab) {
  clearTimeout(state.highlightTimer)
  if (tab.content.length <= 60000) { renderHighlight(tab); return }
  state.highlightTimer = setTimeout(() => {
    const current = activeTab()
    if (!state.closed && current === tab) renderHighlight(tab)
  }, 150)
}

function syncScroll() {
  const top = ui.codeInput.scrollTop
  const left = ui.codeInput.scrollLeft
  ui.codeView.scrollTop = top
  ui.codeView.scrollLeft = left
  ui.gutter.scrollTop = top
}

function updateStatusLang() {
  const tab = activeTab()
  ui.statusLang.textContent = tab && !tab.loading && !tab.error ? languageInfo(tab.name)[0] : ""
  ui.statusEol.textContent = tab && !tab.loading && !tab.error ? (tab.eol === "\r\n" ? "CRLF" : "LF") : ""
}

function updateStatusPos() {
  const tab = activeTab()
  if (!tab || tab.loading || tab.error || ui.editor.hidden) { ui.statusPos.textContent = ""; return }
  const value = tab.content
  const caret = Math.min(ui.codeInput.selectionEnd ?? 0, value.length)
  let line = 1, lastBreak = -1
  for (let i = 0; i < caret; i++) if (value.charCodeAt(i) === 10) { line++; lastBreak = i }
  const column = caret - lastBreak
  const selected = Math.abs((ui.codeInput.selectionEnd ?? 0) - (ui.codeInput.selectionStart ?? 0))
  ui.statusPos.textContent = selected > 0 ? `已选择 ${selected} 个字符` : `行 ${line}，列 ${column}`
}

function getSelectionInfo(tab) {
  if (!tab || tab.loading || tab.error || ui.editor.hidden || state.activePath !== tab.path) return null
  const value = tab.content
  const a = Math.max(0, Math.min(ui.codeInput.selectionStart ?? 0, value.length))
  const b = Math.max(0, Math.min(ui.codeInput.selectionEnd ?? 0, value.length))
  const start = Math.min(a, b), end = Math.max(a, b)
  const posOf = index => {
    let line = 1, lastBreak = -1
    for (let i = 0; i < index; i++) if (value.charCodeAt(i) === 10) { line++; lastBreak = i }
    return { line, column: index - lastBreak }
  }
  const sp = posOf(start), ep = posOf(end)
  return { start, end, startLine: sp.line, endLine: ep.line, startColumn: sp.column, endColumn: ep.column, text: value.slice(start, end) }
}

function updateComposerContext() {
  const frag = document.createDocumentFragment()
  const tab = activeTab()
  if (!tab || tab.loading || tab.error) {
    const span = document.createElement("span"); span.textContent = "未打开文件（仅发送文字）"; frag.append(span)
    ui.composerContext.replaceChildren(frag); return
  }
  const sel = getSelectionInfo(tab)
  const hasSelection = Boolean(sel && sel.text)
  const selectionOn = hasSelection && state.chat.includeSelection
  const fileOn = state.chat.includeFile && !selectionOn
  const fileChip = document.createElement("button")
  fileChip.type = "button"; fileChip.className = "ctx-chip"; fileChip.setAttribute("aria-pressed", String(fileOn))
  fileChip.title = "点击切换是否附带当前文件的完整内容"
  fileChip.textContent = `附带文件：${tab.name}${isDirty(tab) ? "（未保存）" : ""}`
  fileChip.addEventListener("click", () => {
    if (fileOn) state.chat.includeFile = false
    else { state.chat.includeFile = true; state.chat.includeSelection = false }
    updateComposerContext()
  })
  frag.append(fileChip)
  if (hasSelection) {
    const range = sel.startLine === sel.endLine ? `第 ${sel.startLine} 行` : `第 ${sel.startLine}–${sel.endLine} 行`
    const selChip = document.createElement("button")
    selChip.type = "button"; selChip.className = "ctx-chip"; selChip.setAttribute("aria-pressed", String(selectionOn))
    selChip.title = "点击切换是否附带选中的代码"
    selChip.textContent = `附带选区：${range}`
    selChip.addEventListener("click", () => { state.chat.includeSelection = !state.chat.includeSelection; updateComposerContext() })
    frag.append(selChip)
  }
  ui.composerContext.replaceChildren(frag)
}

// ---------- 编辑器输入 ----------
function currentEditSnapshot(content) {
  return {
    content,
    selStart: ui.codeInput.selectionStart ?? content.length,
    selEnd: ui.codeInput.selectionEnd ?? content.length,
    scrollTop: ui.codeInput.scrollTop,
    scrollLeft: ui.codeInput.scrollLeft,
  }
}

function recordUndo(tab, next, event) {
  if (next === tab.content) return
  const pending = tab.pendingSnap
  tab.pendingSnap = null
  const snap = pending && Date.now() - pending.at < 1000 ? pending : { ...currentEditSnapshot(tab.content), at: Date.now() }
  const inputType = event?.inputType || "programmatic"
  const kind = inputType.startsWith("insert") ? "insert" : inputType.startsWith("delete") ? "delete" : "other"
  const data = typeof event?.data === "string" ? event.data : ""
  const typing = (inputType === "insertText" && data && !/\s/.test(data)) || inputType === "deleteContentBackward" || inputType === "deleteContentForward"
  const now = Date.now()
  const merge = typing && tab.undo.length > 0 && kind === tab.lastUndoKind && now - tab.lastUndoAt < 800
  if (!merge) {
    tab.undo.push(snap)
    if (tab.undo.length > 200) tab.undo.shift()
  }
  tab.redo = []
  tab.lastUndoAt = now
  tab.lastUndoKind = kind
}

function applyEditSnapshot(tab, snap) {
  tab.content = snap.content
  ui.codeInput.value = snap.content
  renderGutter(tab)
  renderHighlight(tab)
  const length = snap.content.length
  const start = Math.max(0, Math.min(snap.selStart ?? length, length))
  const end = Math.max(0, Math.min(snap.selEnd ?? length, length))
  try { ui.codeInput.setSelectionRange(start, end) } catch { /* 忽略 */ }
  ui.codeInput.scrollTop = Math.max(0, snap.scrollTop ?? 0)
  ui.codeInput.scrollLeft = Math.max(0, snap.scrollLeft ?? 0)
  syncScroll()
  refreshTabsDirty(); refreshEditorButtons(); updateStatusPos(); updateComposerContext()
}

function undoEdit() {
  const tab = activeTab()
  if (!tab || tab.loading || tab.error || tab.saving || !tab.undo || !tab.undo.length) return
  const snap = tab.undo.pop()
  tab.redo.push(currentEditSnapshot(tab.content))
  if (tab.redo.length > 200) tab.redo.shift()
  tab.pendingSnap = null; tab.lastUndoAt = 0; tab.lastUndoKind = ""
  applyEditSnapshot(tab, snap)
  if (!ui.editor.hidden) ui.codeInput.focus({ preventScroll: true })
}

function redoEdit() {
  const tab = activeTab()
  if (!tab || tab.loading || tab.error || tab.saving || !tab.redo || !tab.redo.length) return
  const snap = tab.redo.pop()
  tab.undo.push(currentEditSnapshot(tab.content))
  if (tab.undo.length > 200) tab.undo.shift()
  tab.pendingSnap = null; tab.lastUndoAt = 0; tab.lastUndoKind = ""
  applyEditSnapshot(tab, snap)
  if (!ui.editor.hidden) ui.codeInput.focus({ preventScroll: true })
}

function onCodeInput(event) {
  const tab = activeTab()
  if (!tab || tab.loading || tab.error) return
  const next = ui.codeInput.value
  recordUndo(tab, next, event)
  tab.content = next
  renderGutter(tab)
  scheduleHighlight(tab)
  refreshTabsDirty()
  refreshEditorButtons()
  updateStatusPos()
  updateComposerContext()
  scheduleAutoSave()
}

function insertIndent() {
  const input = ui.codeInput
  const tab = activeTab()
  if (!tab || tab.loading || tab.error) return
  const indent = "  "
  const start = input.selectionStart, end = input.selectionEnd
  const value = input.value
  if (start === end) {
    try {
      if (document.execCommand && document.execCommand("insertText", false, indent)) return
    } catch { /* 回退到手动插入 */ }
    input.value = value.slice(0, start) + indent + value.slice(end)
    input.setSelectionRange(start + indent.length, start + indent.length)
    onCodeInput()
    syncScroll()
    return
  }
  const lineStart = value.lastIndexOf("\n", start - 1) + 1
  const block = value.slice(lineStart, end)
  const updated = block.split("\n").map(line => indent + line).join("\n")
  input.value = value.slice(0, lineStart) + updated + value.slice(end)
  const added = updated.length - block.length
  input.setSelectionRange(Math.min(start + indent.length, input.value.length), Math.min(end + added, input.value.length))
  onCodeInput()
  syncScroll()
}

function onCodeKeyDown(event) {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  const mod = (event.ctrlKey || event.metaKey) && !event.altKey
  if (mod && key === "z") {
    event.preventDefault()
    if (event.shiftKey) redoEdit(); else undoEdit()
    return
  }
  if (mod && key === "y") { event.preventDefault(); redoEdit(); return }
  if (mod && !event.shiftKey && key === "/") { event.preventDefault(); toggleLineComment(); return }
  if (event.altKey && event.shiftKey && !(event.ctrlKey || event.metaKey) && key === "a") { event.preventDefault(); toggleBlockComment(); return }
  if (event.altKey && event.shiftKey && !(event.ctrlKey || event.metaKey) && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault(); duplicateLine(event.key === "ArrowUp" ? -1 : 1); return
  }
  if (event.altKey && !event.shiftKey && !(event.ctrlKey || event.metaKey) && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
    event.preventDefault(); moveLine(event.key === "ArrowUp" ? -1 : 1); return
  }
  if (event.key === "F3") {
    event.preventDefault()
    if (ui.findBar.hidden) openFindBar(false); else findNext(event.shiftKey ? -1 : 1)
    return
  }
  if (event.key === "Escape") {
    if (!ui.findBar.hidden) { event.preventDefault(); closeFindBar(); return }
    state.tabEscape = true; return
  }
  if (event.key === "Tab" && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
    if (state.tabEscape) { state.tabEscape = false; return }
    event.preventDefault()
    insertIndent()
    return
  }
  state.tabEscape = false
}

// ---------- 编辑命令（菜单 / 快捷键） ----------
function requireEditableTab() {
  const tab = activeTab()
  if (!tab || tab.loading || tab.error || tab.saving || ui.editor.hidden) return null
  return tab
}

function applyCodeEdit(tab, nextContent, selStart, selEnd, inputType = "insertFromPaste") {
  if (nextContent === tab.content) return false
  tab.pendingSnap = { ...currentEditSnapshot(tab.content), at: Date.now() }
  ui.codeInput.value = nextContent
  const start = Math.max(0, Math.min(selStart, nextContent.length))
  const end = Math.max(0, Math.min(selEnd, nextContent.length))
  try { ui.codeInput.setSelectionRange(start, end) } catch { /* 忽略 */ }
  onCodeInput({ inputType })
  syncScroll()
  ui.codeInput.focus({ preventScroll: true })
  return true
}

function editSelectAll() {
  const tab = requireEditableTab()
  if (!tab) return
  ui.codeInput.focus({ preventScroll: true })
  ui.codeInput.select()
  updateStatusPos(); updateComposerContext()
}

async function editCopySelection() {
  const tab = requireEditableTab()
  if (!tab) return false
  const start = ui.codeInput.selectionStart, end = ui.codeInput.selectionEnd
  if (start === end) { showToast("请先选中要复制的代码。"); return false }
  const ok = await copyText(tab.content.slice(start, end))
  if (!ok) showToast("复制失败", true)
  return ok
}

async function editCutSelection() {
  const tab = requireEditableTab()
  if (!tab) return false
  const start = ui.codeInput.selectionStart, end = ui.codeInput.selectionEnd
  if (start === end) { showToast("请先选中要剪切的代码。"); return false }
  const ok = await copyText(tab.content.slice(start, end))
  if (!ok) { showToast("剪切失败：无法写入剪贴板。", true); return false }
  return applyCodeEdit(tab, tab.content.slice(0, start) + tab.content.slice(end), start, start, "deleteByCut")
}

async function editPaste() {
  const tab = requireEditableTab()
  if (!tab) return false
  let text = null
  try { text = await navigator.clipboard.readText() } catch { text = null }
  if (typeof text !== "string") { showToast("无法读取剪贴板，请按 Ctrl+V 粘贴。", true); return false }
  if (!text) return false
  const start = ui.codeInput.selectionStart, end = ui.codeInput.selectionEnd
  const next = tab.content.slice(0, start) + text + tab.content.slice(end)
  return applyCodeEdit(tab, next, start + text.length, start + text.length, "insertFromPaste")
}

function selectionLineRange(content, selStart, selEnd) {
  const start = content.lastIndexOf("\n", selStart - 1) + 1
  const probe = Math.max(selStart, selEnd - 1)
  const nl = content.indexOf("\n", Math.max(probe, start))
  const end = nl === -1 ? content.length : nl
  return { start, end }
}

function duplicateLine(direction) {
  const tab = requireEditableTab()
  if (!tab) return
  const content = tab.content
  const { start, end } = selectionLineRange(content, ui.codeInput.selectionStart, ui.codeInput.selectionEnd)
  const block = content.slice(start, end)
  const selStart = ui.codeInput.selectionStart, selEnd = ui.codeInput.selectionEnd
  if (direction > 0) {
    const next = content.slice(0, end) + "\n" + block + content.slice(end)
    applyCodeEdit(tab, next, selStart, selEnd, "duplicateLine")
  } else {
    const next = content.slice(0, start) + block + "\n" + content.slice(start)
    const delta = block.length + 1
    applyCodeEdit(tab, next, selStart + delta, selEnd + delta, "duplicateLine")
  }
}

function moveLine(direction) {
  const tab = requireEditableTab()
  if (!tab) return
  const content = tab.content
  const { start, end } = selectionLineRange(content, ui.codeInput.selectionStart, ui.codeInput.selectionEnd)
  const block = content.slice(start, end)
  const selStart = ui.codeInput.selectionStart, selEnd = ui.codeInput.selectionEnd
  if (direction < 0) {
    if (start === 0) return
    const prevStart = content.lastIndexOf("\n", start - 2) + 1
    const prev = content.slice(prevStart, start - 1)
    const next = content.slice(0, prevStart) + block + "\n" + prev + content.slice(end)
    const delta = block.length - prev.length
    applyCodeEdit(tab, next, selStart + delta, selEnd + delta, "moveLine")
  } else {
    if (end >= content.length) return
    const nextStart = end + 1
    const nextNl = content.indexOf("\n", nextStart)
    const nextEnd = nextNl === -1 ? content.length : nextNl
    const nextLine = content.slice(nextStart, nextEnd)
    const next = content.slice(0, start) + nextLine + "\n" + block + content.slice(nextEnd)
    const delta = nextLine.length - block.length
    applyCodeEdit(tab, next, selStart + delta, selEnd + delta, "moveLine")
  }
}

function commentTokens(tab) {
  const ext = extOf(tab.name)
  if (["py", "pyw", "sh", "bash", "zsh", "yml", "yaml", "toml", "ini", "cfg", "conf", "cmake", "mk"].includes(ext)) return { line: "#" }
  if (["c", "h", "cpp", "cc", "cxx", "hpp", "hh", "hxx", "ino", "cs", "java", "kt", "swift", "go", "rs", "php", "js", "mjs", "cjs", "jsx", "ts", "tsx", "scss", "less"].includes(ext)) return { line: "//", block: ["/*", "*/"] }
  if (ext === "css") return { block: ["/*", "*/"] }
  if (["html", "htm", "xml", "svg", "vue", "md", "markdown"].includes(ext)) return { block: ["<!--", "-->"] }
  return null
}

function toggleLineComment() {
  const tab = requireEditableTab()
  if (!tab) return
  const tokens = commentTokens(tab)
  if (!tokens || !tokens.line) { showToast("当前文件类型不支持行注释。"); return }
  const prefix = tokens.line
  const content = tab.content
  const { start, end } = selectionLineRange(content, ui.codeInput.selectionStart, ui.codeInput.selectionEnd)
  const lines = content.slice(start, end).split("\n")
  const nonEmpty = lines.filter(line => line.trim() !== "")
  if (!nonEmpty.length) return
  const allCommented = nonEmpty.every(line => line.trimStart().startsWith(prefix))
  const updated = lines.map(line => {
    if (!line.trim()) return line
    const match = line.match(/^(\s*)/)
    const indent = match ? match[1] : ""
    const rest = line.slice(indent.length)
    if (allCommented) {
      if (!rest.startsWith(prefix)) return line
      let after = rest.slice(prefix.length)
      if (after.startsWith(" ")) after = after.slice(1)
      return indent + after
    }
    return `${indent}${prefix} ${rest}`
  }).join("\n")
  const next = content.slice(0, start) + updated + content.slice(end)
  applyCodeEdit(tab, next, start, start + updated.length, "toggleLineComment")
}

function toggleBlockComment() {
  const tab = requireEditableTab()
  if (!tab) return
  const tokens = commentTokens(tab)
  if (!tokens || !tokens.block) { showToast("当前文件类型不支持块注释。"); return }
  const [open, close] = tokens.block
  const start = ui.codeInput.selectionStart, end = ui.codeInput.selectionEnd
  if (start === end) { showToast("请先选中要注释的代码。"); return }
  const content = tab.content
  const selected = content.slice(start, end)
  let replacement
  if (selected.startsWith(open) && selected.endsWith(close) && selected.length >= open.length + close.length) {
    replacement = selected.slice(open.length, selected.length - close.length)
  } else {
    replacement = `${open} ${selected} ${close}`
  }
  const next = content.slice(0, start) + replacement + content.slice(end)
  applyCodeEdit(tab, next, start, start + replacement.length, "toggleBlockComment")
}

// ---------- 查找与替换（当前文件） ----------
function findMatchesIn(content, query) {
  if (!query) return []
  const haystack = content.toLowerCase()
  const needle = query.toLowerCase()
  const matches = []
  let index = 0
  while (true) {
    const found = haystack.indexOf(needle, index)
    if (found === -1) break
    matches.push({ start: found, end: found + needle.length })
    index = found + Math.max(1, needle.length)
  }
  return matches
}

function openFindBar(showReplace = false) {
  const tab = requireEditableTab()
  if (!tab) { showToast("请先打开一个文件再查找。", true); return }
  ui.findBar.hidden = false
  ui.replaceRow.hidden = !showReplace
  ui.findToggleReplace.setAttribute("aria-pressed", String(showReplace))
  const selStart = ui.codeInput.selectionStart, selEnd = ui.codeInput.selectionEnd
  if (selEnd > selStart) {
    const selected = tab.content.slice(selStart, selEnd)
    if (selected && !selected.includes("\n")) ui.findInput.value = selected
  }
  requestAnimationFrame(() => {
    if (showReplace && !ui.findInput.value) ui.replaceInput.focus()
    else { ui.findInput.focus(); ui.findInput.select() }
  })
  if (ui.findInput.value) findNext(1)
  else updateFindCount()
}

function closeFindBar() {
  ui.findBar.hidden = true
  if (!ui.editor.hidden) ui.codeInput.focus({ preventScroll: true })
}

function revealOffset(offset) {
  const content = ui.codeInput.value
  let line = 0
  const limit = Math.min(offset, content.length)
  for (let i = 0; i < limit; i++) if (content.charCodeAt(i) === 10) line++
  const input = ui.codeInput
  const target = line * 20 - Math.floor(input.clientHeight / 2) + 10
  input.scrollTop = Math.max(0, Math.min(Math.max(0, input.scrollHeight - input.clientHeight), target))
  syncScroll(); updateStatusPos(); updateComposerContext()
}

function updateFindCount() {
  const tab = activeTab()
  const query = ui.findInput.value
  if (!tab || !query) { ui.findCount.textContent = ""; return { matches: [], index: -1 } }
  const matches = findMatchesIn(tab.content, query)
  const exact = matches.findIndex(m => m.start === ui.codeInput.selectionStart && m.end === ui.codeInput.selectionEnd)
  ui.findCount.textContent = matches.length === 0 ? "无结果" : exact !== -1 ? `${exact + 1}/${matches.length}` : `${matches.length} 个结果`
  return { matches, index: exact }
}

function selectFindMatch(match) {
  const input = ui.codeInput
  input.focus({ preventScroll: true })
  input.setSelectionRange(match.start, match.end)
  revealOffset(match.start)
}

function findNext(direction) {
  const tab = requireEditableTab()
  if (!tab) return
  const query = ui.findInput.value
  if (!query) { ui.findCount.textContent = ""; return }
  const matches = findMatchesIn(tab.content, query)
  if (!matches.length) { ui.findCount.textContent = "无结果"; return }
  const selStart = ui.codeInput.selectionStart, selEnd = ui.codeInput.selectionEnd
  const exact = matches.findIndex(m => m.start === selStart && m.end === selEnd)
  let index = -1
  if (exact !== -1) index = (exact + direction + matches.length) % matches.length
  else if (direction > 0) {
    index = matches.findIndex(m => m.start >= selEnd)
    if (index === -1) index = 0
  } else {
    for (let i = matches.length - 1; i >= 0; i--) if (matches[i].end <= selStart) { index = i; break }
    if (index === -1) index = matches.length - 1
  }
  selectFindMatch(matches[index])
  updateFindCount()
}

function replaceCurrentMatch() {
  const tab = requireEditableTab()
  if (!tab) return
  const query = ui.findInput.value
  if (!query) return
  let matches = findMatchesIn(tab.content, query)
  if (!matches.length) { updateFindCount(); return }
  let index = matches.findIndex(m => m.start === ui.codeInput.selectionStart && m.end === ui.codeInput.selectionEnd)
  if (index === -1) { findNext(1); index = matches.findIndex(m => m.start === ui.codeInput.selectionStart && m.end === ui.codeInput.selectionEnd) }
  if (index === -1) return
  const replacement = ui.replaceInput.value
  const match = matches[index]
  const next = tab.content.slice(0, match.start) + replacement + tab.content.slice(match.end)
  const after = match.start + replacement.length
  applyCodeEdit(tab, next, after, after, "replace")
  const remaining = findMatchesIn(tab.content, query)
  const nextMatch = remaining.find(m => m.start >= after) || remaining[0]
  if (nextMatch) selectFindMatch(nextMatch)
  updateFindCount()
}

function replaceAllMatches() {
  const tab = requireEditableTab()
  if (!tab) return
  const query = ui.findInput.value
  if (!query) return
  const matches = findMatchesIn(tab.content, query)
  if (!matches.length) { updateFindCount(); return }
  const replacement = ui.replaceInput.value
  let out = "", last = 0
  for (const match of matches) { out += tab.content.slice(last, match.start) + replacement; last = match.end }
  out += tab.content.slice(last)
  const count = matches.length
  applyCodeEdit(tab, out, 0, 0, "replaceAll")
  updateFindCount()
  showToast(`已替换 ${count} 处`)
}

// ---------- 保存全部、自动保存、关闭文件夹、转到、终端、帮助 ----------
async function saveAll() {
  if (!state.projectPath) { showToast("请先打开工程文件夹。", true); return }
  const project = state.projectPath
  const original = state.activePath
  let saved = 0, failed = 0
  for (const rel of [...state.order]) {
    if (state.closed || state.projectPath !== project) break
    const tab = state.tabs.get(rel)
    if (!tab || tab.loading || tab.error || tab.saving || !isDirty(tab)) continue
    activateTab(rel)
    const ok = await saveActive()
    if (ok) saved++; else failed++
  }
  if (state.closed || state.projectPath !== project) return
  if (original && state.tabs.has(original)) activateTab(original)
  if (failed) showToast(`已保存 ${saved} 个文件，${failed} 个保存失败或被取消。`, true)
  else if (saved) setStatusLeft(`已保存 ${saved} 个文件`)
}

function scheduleAutoSave() {
  clearTimeout(state.autoSaveTimer)
  state.autoSaveTimer = null
  if (!state.autoSave) return
  state.autoSaveTimer = setTimeout(() => {
    state.autoSaveTimer = null
    if (!state.autoSave || state.closed || !state.projectPath) return
    const tab = activeTab()
    if (tab && isDirty(tab) && !tab.saving && !tab.loading && !tab.error) void saveActive()
  }, 1200)
}

function toggleAutoSave() {
  state.autoSave = !state.autoSave
  if (state.autoSave) {
    showToast("已开启自动保存：停止输入约 1 秒后自动保存当前文件")
    const tab = activeTab()
    if (tab && isDirty(tab)) scheduleAutoSave()
  } else {
    clearTimeout(state.autoSaveTimer)
    state.autoSaveTimer = null
    showToast("已关闭自动保存")
  }
}

function closeActiveEditor() {
  if (state.activePath && state.tabs.has(state.activePath)) void requestCloseTab(state.activePath)
}

async function closeFolderFlow() {
  if (!state.projectPath) return
  if ([...state.tabs.values()].some(isDirty)) {
    const choice = await confirmDialog({
      title: "关闭文件夹？",
      message: "有尚未保存的修改，关闭文件夹会丢弃这些修改。",
      actions: [{ label: "仍然关闭", value: "close", danger: true }, { label: "取消", value: "cancel" }],
    })
    if (choice !== "close") return
  }
  if (!ui.findBar.hidden) closeFindBar()
  state.projectPath = null
  state.projectName = ""
  state.expanded = new Set()
  state.children = new Map()
  state.tabs = new Map()
  state.order = []
  state.activePath = null
  ui.codeInput.value = ""
  ui.codeHighlight.innerHTML = ""
  ui.gutter.textContent = ""
  renderProjectHeader()
  renderTree()
  renderTabs()
  syncEditor()
  updateComposerContext()
  updateChatControls()
  void chatOnProjectOpened()
  setStatusLeft("已关闭文件夹")
}

function closeWindowAction() {
  try { window.close() } catch { /* 忽略 */ }
  setTimeout(() => { if (!state.closed) showToast("请在 Qoder 中关闭此标签页或窗口。") }, 250)
}

function cycleTab(direction) {
  if (state.order.length < 2) return
  const index = state.order.indexOf(state.activePath)
  const nextIndex = (index + direction + state.order.length) % state.order.length
  activateTab(state.order[nextIndex])
}

function goToFileFlow() {
  if (!state.projectPath) { showToast("请先打开工程文件夹。", true); return }
  promptDialog({
    title: "转到文件",
    hint: "输入相对工程根目录的文件路径，打开或切换到该文件。",
    label: "文件路径",
    placeholder: "HAL_Port/bsp.c",
    okLabel: "打开",
    validate: async value => {
      const parsed = normalizeEntryInput(value)
      if (parsed.error) return parsed.error
      const rel = parsed.rel
      const project = state.projectPath
      try {
        const res = await callTool("read_file", { projectPath: project, relativePath: rel })
        if (res.isError) return toolError(res)
      } catch (error) { return error?.message || "无法读取文件。" }
      if (state.projectPath !== project) return null
      await openFile(rel)
      return null
    },
  })
}

function goToLineFlow() {
  const tab = requireEditableTab()
  if (!tab) { showToast("请先打开一个文件。", true); return }
  const total = tab.content.split("\n").length
  promptDialog({
    title: "转到行",
    hint: `输入行号（1–${total}）。`,
    label: "行号",
    placeholder: "1",
    okLabel: "转到",
    validate: async value => {
      const line = Number(String(value).trim())
      if (!Number.isInteger(line) || line < 1 || line > total) return `请输入 1 到 ${total} 之间的行号。`
      let offset = 0, current = 1
      while (current < line) {
        const nl = tab.content.indexOf("\n", offset)
        if (nl === -1) break
        offset = nl + 1; current++
      }
      ui.codeInput.focus({ preventScroll: true })
      ui.codeInput.setSelectionRange(offset, offset)
      revealOffset(offset)
      return null
    },
  })
}

function showShortcutsDialog() {
  confirmDialog({
    title: "键盘快捷键",
    message: "Ctrl+S 保存 · Ctrl+K S 全部保存\nCtrl+Z 撤销 · Ctrl+Y / Ctrl+Shift+Z 重做\nCtrl+F 查找 · Ctrl+H 替换 · F3 / Shift+F3 下一个 / 上一个匹配\nCtrl+/ 切换行注释 · Shift+Alt+A 切换块注释\nShift+Alt+↑/↓ 复制行 · Alt+↑/↓ 移动行\nCtrl+A 全选 · Ctrl+G 转到行\nCtrl+K Ctrl+O 打开文件夹 · Ctrl+K Ctrl+F 关闭文件夹\nEnter 发送 AI 消息 · Shift+Enter 换行",
    actions: [{ label: "确定", value: "ok", primary: true }],
  })
}

function showAboutDialog() {
  confirmDialog({
    title: "关于编程窗口",
    message: `编程窗口（code-window）v${APP_VERSION}\n类似 VS Code 的工程浏览与编辑窗口，内置 AI 对话（OpenAI 兼容接口）、AI 修改确认（保留 / 撤销）与资源管理器右键文件操作。\n\n模型服务的 Base URL、API Key 与默认模型在右上角 ⚙ 中配置，API Key 仅保存在本机。`,
    actions: [{ label: "确定", value: "ok", primary: true }],
  })
}

// ---------- 顶部菜单栏 ----------
let menuBarOpenId = null

const menuDefs = [
  { id: "file", label: "文件(F)", build: buildFileMenu },
  { id: "edit", label: "编辑(E)", build: buildEditMenu },
  { id: "selection", label: "选择(S)", build: buildSelectionMenu },
  { id: "view", label: "查看(V)", build: buildViewMenu },
  { id: "go", label: "转到(G)", build: buildGoMenu },
  { id: "help", label: "帮助(H)", build: buildHelpMenu },
]

const menuEntry = (label, shortcut, action, opts = {}) => ({ label, shortcut, action, ...opts })
const menuDivider = () => ({ sep: true })

function buildFileMenu() {
  const tab = activeTab()
  const dirtyTabs = [...state.tabs.values()].filter(item => !item.loading && !item.error && isDirty(item)).length
  const canSave = Boolean(tab && !tab.loading && !tab.error && !tab.saving && isDirty(tab))
  return [
    menuEntry("新建文件…", "Ctrl+N", () => newFileFlow("")),
    menuEntry("新建文件夹…", "", () => newFolderFlow("")),
    menuEntry("打开文件夹…", "Ctrl+K Ctrl+O", openFolderFlow),
    menuDivider(),
    menuEntry("保存", "Ctrl+S", () => { void saveActive() }, { disabled: !canSave }),
    menuEntry("全部保存", "Ctrl+K S", () => { void saveAll() }, { disabled: dirtyTabs === 0 }),
    menuDivider(),
    menuEntry("自动保存", "", toggleAutoSave, { checked: state.autoSave }),
    menuDivider(),
    menuEntry("关闭编辑器", "Ctrl+F4", closeActiveEditor, { disabled: !tab }),
    menuEntry("关闭文件夹", "Ctrl+K F", () => { void closeFolderFlow() }, { disabled: !state.projectPath }),
    menuEntry("关闭窗口", "Alt+F4", closeWindowAction),
  ]
}

function buildEditMenu() {
  const tab = requireEditableTab()
  const editable = Boolean(tab)
  const hasSelection = editable && ui.codeInput.selectionStart !== ui.codeInput.selectionEnd
  return [
    menuEntry("撤销", "Ctrl+Z", undoEdit, { disabled: !editable || !(tab.undo && tab.undo.length) }),
    menuEntry("恢复", "Ctrl+Y", redoEdit, { disabled: !editable || !(tab.redo && tab.redo.length) }),
    menuDivider(),
    menuEntry("剪切", "Ctrl+X", () => { void editCutSelection() }, { disabled: !hasSelection }),
    menuEntry("复制", "Ctrl+C", () => { void editCopySelection() }, { disabled: !hasSelection }),
    menuEntry("粘贴", "Ctrl+V", () => { void editPaste() }, { disabled: !editable }),
    menuDivider(),
    menuEntry("查找", "Ctrl+F", () => openFindBar(false), { disabled: !editable }),
    menuEntry("替换", "Ctrl+H", () => openFindBar(true), { disabled: !editable }),
    menuEntry("在文件中查找", "Ctrl+Shift+F", () => {}, { disabled: true, title: "当前窗口暂不支持跨文件搜索" }),
    menuEntry("在文件中替换", "Ctrl+Shift+H", () => {}, { disabled: true, title: "当前窗口暂不支持跨文件搜索" }),
    menuDivider(),
    menuEntry("切换行注释", "Ctrl+/", toggleLineComment, { disabled: !editable }),
    menuEntry("切换块注释", "Shift+Alt+A", toggleBlockComment, { disabled: !editable }),
  ]
}

function buildSelectionMenu() {
  const editable = Boolean(requireEditableTab())
  return [
    menuEntry("全选", "Ctrl+A", editSelectAll, { disabled: !editable }),
    menuDivider(),
    menuEntry("向上复制一行", "Shift+Alt+↑", () => duplicateLine(-1), { disabled: !editable }),
    menuEntry("向下复制一行", "Shift+Alt+↓", () => duplicateLine(1), { disabled: !editable }),
    menuEntry("向上移动一行", "Alt+↑", () => moveLine(-1), { disabled: !editable }),
    menuEntry("向下移动一行", "Alt+↓", () => moveLine(1), { disabled: !editable }),
    menuDivider(),
    menuEntry("上面添加光标", "Ctrl+Alt+↑", () => {}, { disabled: true, title: "当前窗口暂不支持多光标编辑" }),
    menuEntry("下面添加光标", "Ctrl+Alt+↓", () => {}, { disabled: true, title: "当前窗口暂不支持多光标编辑" }),
    menuEntry("添加下一个匹配项", "Ctrl+D", () => {}, { disabled: true, title: "当前窗口暂不支持多光标编辑" }),
  ]
}

function buildViewMenu() {
  return [
    menuEntry("资源管理器", "", () => { ui.toggleExplorer.click() }, { checked: !ui.explorer.hidden }),
    menuEntry("AI 对话面板", "", () => { ui.chatToggle.click() }, { checked: !ui.chatPanel.classList.contains("collapsed") }),
    menuDivider(),
    menuEntry("刷新文件树", "", () => { void refreshTreeAndClean() }, { disabled: !state.projectPath }),
    menuEntry("刷新未修改的文件", "", () => { void refreshAll() }, { disabled: !state.projectPath }),
  ]
}

function buildGoMenu() {
  const editable = Boolean(requireEditableTab())
  return [
    menuEntry("转到文件…", "", goToFileFlow, { disabled: !state.projectPath }),
    menuEntry("转到行…", "Ctrl+G", goToLineFlow, { disabled: !editable }),
    menuDivider(),
    menuEntry("下一个编辑器", "", () => cycleTab(1), { disabled: state.order.length < 2 }),
    menuEntry("上一个编辑器", "", () => cycleTab(-1), { disabled: state.order.length < 2 }),
  ]
}

function buildHelpMenu() {
  return [
    menuEntry("模型与 API 设置…", "", openChatSettings),
    menuEntry("键盘快捷键", "", showShortcutsDialog),
    menuDivider(),
    menuEntry("关于编程窗口", "", showAboutDialog),
  ]
}

function buildMenuBar() {
  const frag = document.createDocumentFragment()
  for (const def of menuDefs) {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "menubar-btn"
    btn.textContent = def.label
    btn.setAttribute("role", "menuitem")
    btn.setAttribute("aria-haspopup", "menu")
    btn.setAttribute("aria-expanded", "false")
    btn.dataset.menuId = def.id
    btn.addEventListener("click", event => {
      event.stopPropagation()
      if (menuBarOpenId === def.id) closeMenuBar()
      else openMenuBar(def.id, btn)
    })
    btn.addEventListener("mouseenter", () => { if (menuBarOpenId && menuBarOpenId !== def.id) openMenuBar(def.id, btn) })
    frag.append(btn)
  }
  ui.menuBar.replaceChildren(frag)
}

function closeMenuBar() {
  if (!menuBarOpenId && ui.menuDropdown.hidden) return
  menuBarOpenId = null
  ui.menuDropdown.hidden = true
  for (const btn of ui.menuBar.querySelectorAll(".menubar-btn")) btn.setAttribute("aria-expanded", "false")
}

function openMenuBar(menuId, trigger) {
  const def = menuDefs.find(item => item.id === menuId)
  if (!def) return
  closeTreeMenu()
  const items = def.build().map(entry => entry.sep ? menuSep() : menuItem(entry.label, entry.shortcut, entry.action, entry))
  ui.menuDropdown.replaceChildren(...items)
  ui.menuDropdown.hidden = false
  for (const btn of ui.menuBar.querySelectorAll(".menubar-btn")) btn.setAttribute("aria-expanded", String(btn === trigger))
  menuBarOpenId = menuId
  const rect = trigger.getBoundingClientRect()
  const menuRect = ui.menuDropdown.getBoundingClientRect()
  const left = Math.max(4, Math.min(rect.left, window.innerWidth - menuRect.width - 6))
  const top = Math.max(4, Math.min(rect.bottom + 2, window.innerHeight - menuRect.height - 6))
  ui.menuDropdown.style.left = `${left}px`
  ui.menuDropdown.style.top = `${top}px`
  requestAnimationFrame(() => ui.menuDropdown.querySelector("button:not(:disabled)")?.focus())
}

// ---------- 保存、重新加载、刷新 ----------
async function saveActive() {
  const tab = activeTab()
  if (!tab || tab.loading || tab.error || tab.saving || !state.projectPath) return false
  if (!isDirty(tab)) return true
  const project = state.projectPath
  const savedNormalized = tab.content
  const snapshot = encodeForDisk(tab)
  tab.saving = true
  state.pendingSave++
  refreshEditorButtons()
  renderTabs()
  let res
  try {
    res = await callTool("write_file", { projectPath: project, relativePath: tab.path, content: snapshot, ifMatch: tab.etag })
  } catch (error) {
    tab.saving = false
    state.pendingSave = Math.max(0, state.pendingSave - 1)
    refreshEditorButtons(); refreshTabsDirty()
    if (state.closed) return false
    showToast(error.timeout ? "保存结果未确认：请点击「重新加载」核对磁盘内容后再决定是否再次保存。" : `保存失败：${error?.message || "未知错误"}`, true, 8000)
    setStatusLeft(error.timeout ? "保存未确认" : "保存失败")
    return false
  }
  tab.saving = false
  state.pendingSave = Math.max(0, state.pendingSave - 1)
  refreshEditorButtons(); refreshTabsDirty()
  if (state.closed || state.projectPath !== project) return false
  if (res?.isError) { showToast(`保存失败：${toolError(res)}`, true); setStatusLeft("保存失败"); return false }
  const data = res.structuredContent ?? {}
  if (data.outcome === "saved") {
    tab.etag = typeof data.etag === "string" ? data.etag : tab.etag
    tab.size = Number.isFinite(data.size) ? data.size : tab.size
    tab.original = savedNormalized
    refreshTabsDirty(); refreshEditorButtons(); updateComposerContext()
    showToast(`已保存 ${tab.name}`)
    setStatusLeft(`已保存 ${tab.name}`)
    return !isDirty(tab)
  }
  if (data.outcome === "conflict") {
    const diskEtag = typeof data.etag === "string" ? data.etag : null
    const choice = await confirmDialog({
      title: `${tab.name} 在磁盘上已被修改`,
      message: "文件内容在你打开之后发生了变化（可能是模型或其他工具刚刚修改）。你的本地修改尚未保存。",
      actions: [
        { label: "载入磁盘版本", value: "reload", primary: true },
        { label: "用本地内容覆盖磁盘", value: "overwrite", danger: true },
        { label: "取消", value: "cancel" },
      ],
    })
    if (choice === "reload") { await reloadTab(tab.path, { force: true }); return !isDirty(tab) }
    if (choice === "overwrite" && diskEtag) { tab.etag = diskEtag; return await saveActive() }
    setStatusLeft("保存冲突未解决")
    return false
  }
  showToast("未知的保存结果，请点击「重新加载」核对磁盘内容。", true)
  return false
}

async function reloadTab(rel, { force = false } = {}) {
  const tab = state.tabs.get(rel)
  if (!tab || state.closed || !state.projectPath || tab.saving) return
  const project = state.projectPath
  if (!force && isDirty(tab)) {
    const choice = await confirmDialog({
      title: `重新加载 ${tab.name}？`,
      message: "重新加载会丢弃该文件中尚未保存的修改。",
      actions: [{ label: "重新加载", value: "reload", primary: true }, { label: "取消", value: "cancel" }],
    })
    if (choice !== "reload") return
  }
  const wasError = Boolean(tab.error)
  if (wasError) { tab.loading = true; tab.error = null; renderTabs(); if (state.activePath === rel) syncEditor() }
  try {
    const res = await callTool("read_file", { projectPath: project, relativePath: rel })
    if (state.closed || state.projectPath !== project) return
    if (res.isError) throw new Error(toolError(res))
    applyLoaded(tab, res.structuredContent ?? {})
    renderTabs()
    if (state.activePath === rel) syncEditor()
    refreshTabsDirty(); refreshEditorButtons()
    showToast(`已重新加载 ${tab.name}`)
  } catch (error) {
    if (state.closed) return
    if (tab.loading) {
      tab.loading = false
      tab.error = error?.message || "读取失败。"
      renderTabs()
      if (state.activePath === rel) syncEditor()
    } else showToast(`重新加载失败：${error?.message || "未知错误"}`, true)
  }
}

async function refreshAll() {
  if (state.closed || !state.projectPath) return
  const project = state.projectPath
  setStatusLeft("正在刷新…")
  let dirtyKept = 0
  try {
    for (const rel of [...state.order]) {
      const tab = state.tabs.get(rel)
      if (!tab || tab.loading || tab.error || tab.saving) continue
      if (isDirty(tab)) { dirtyKept++; continue }
      const res = await callTool("read_file", { projectPath: project, relativePath: rel })
      if (state.closed || state.projectPath !== project) return
      if (res.isError) continue
      const data = res.structuredContent ?? {}
      if (typeof data.etag === "string" && data.etag !== tab.etag) applyLoaded(tab, data)
    }
    await refreshTreeAndClean()
    if (state.closed || state.projectPath !== project) return
    renderTabs(); refreshTabsDirty()
    if (state.activePath) syncEditor()
    setStatusLeft("已刷新")
    showToast(dirtyKept > 0 ? `已刷新；${dirtyKept} 个有未保存修改的文件保持不变。` : "已刷新文件树和未修改的文件。")
  } catch (error) {
    if (!state.closed) { showToast(`刷新失败：${error?.message || "未知错误"}`, true); setStatusLeft("刷新失败") }
  }
}

let lastFocusRefresh = 0
async function refreshActiveIfClean() {
  const tab = activeTab()
  if (!tab || tab.loading || tab.error || tab.saving || isDirty(tab) || !state.ready || state.closed || !state.projectPath) return
  const project = state.projectPath
  try {
    const res = await callTool("read_file", { projectPath: project, relativePath: tab.path })
    if (state.closed || state.projectPath !== project || res.isError) return
    const data = res.structuredContent ?? {}
    if (typeof data.etag !== "string" || data.etag === tab.etag || isDirty(tab) || tab.saving || state.activePath !== tab.path) return
    const scrollTop = ui.codeInput.scrollTop, selStart = ui.codeInput.selectionStart, selEnd = ui.codeInput.selectionEnd
    applyLoaded(tab, data)
    syncEditor()
    ui.codeInput.scrollTop = scrollTop
    const length = tab.content.length
    try { ui.codeInput.setSelectionRange(Math.min(selStart, length), Math.min(selEnd, length)) } catch { /* 忽略 */ }
    syncScroll(); updateStatusPos()
    showToast(`已从磁盘同步 ${tab.name}`)
  } catch { /* 忽略被动同步失败 */ }
}

// ---------- 窗口内 AI 对话（第三方 OpenAI 兼容接口） ----------
function appendInline(parent, text) {
  const re = /(`[^`\n]+`|\*\*[^*\n]+\*\*)/g
  let last = 0, match
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) parent.append(document.createTextNode(text.slice(last, match.index)))
    const token = match[0]
    if (token.startsWith("`")) { const code = document.createElement("code"); code.textContent = token.slice(1, -1); parent.append(code) }
    else { const strong = document.createElement("strong"); strong.textContent = token.slice(2, -2); parent.append(strong) }
    last = match.index + token.length
  }
  if (last < text.length) parent.append(document.createTextNode(text.slice(last)))
}

function markdownInto(container, text) {
  container.replaceChildren()
  const source = String(text ?? "")
  const addTextBlocks = chunk => {
    if (!chunk) return
    const paragraphs = chunk.replace(/^\n+|\n+$/g, "").split(/\n{2,}/)
    for (const paragraph of paragraphs) {
      if (!paragraph.trim()) continue
      const div = document.createElement("div")
      div.className = "md-text"
      appendInline(div, paragraph)
      container.append(div)
    }
  }
  const fenceRegex = /```([^\n`]*)\n?([\s\S]*?)(?:```|$)/g
  let last = 0, match
  while ((match = fenceRegex.exec(source)) !== null) {
    if (match[0].length === 0) { fenceRegex.lastIndex++; continue }
    if (match.index > last) addTextBlocks(source.slice(last, match.index))
    const lang = match[1].trim()
    const code = match[2].replace(/\n$/, "")
    const block = document.createElement("div")
    block.className = "md-code"
    const head = document.createElement("div")
    head.className = "md-code-head"
    const langLabel = document.createElement("span"); langLabel.textContent = lang || "code"; head.append(langLabel)
    const copyBtn = document.createElement("button")
    copyBtn.type = "button"; copyBtn.className = "link-btn"; copyBtn.textContent = "复制"
    copyBtn.addEventListener("click", () => { void copyText(code).then(ok => showToast(ok ? "已复制代码" : "复制失败", !ok)) })
    head.append(copyBtn)
    const pre = document.createElement("pre")
    const codeEl = document.createElement("code"); codeEl.textContent = code; pre.append(codeEl)
    block.append(head, pre)
    container.append(block)
    last = match.index + match[0].length
  }
  if (last < source.length) addTextBlocks(source.slice(last))
  if (!container.childNodes.length && source) addTextBlocks(source)
}

function describeItemContext(context) {
  if (!context || typeof context !== "object") return ""
  const parts = []
  if (context.file) parts.push(context.file)
  if (context.selection) parts.push(context.selection.startLine === context.selection.endLine ? `第 ${context.selection.startLine} 行` : `第 ${context.selection.startLine}–${context.selection.endLine} 行`)
  else if (context.fileIncluded) parts.push("完整文件")
  return parts.length ? `附带：${parts.join(" · ")}` : ""
}

function renderChatItem(item) {
  if (item.role === "user") {
    const wrapper = document.createElement("div"); wrapper.className = "msg msg-user"
    const bubble = document.createElement("div"); bubble.className = "msg-bubble"; bubble.textContent = item.text || ""
    wrapper.append(bubble)
    const ctxText = describeItemContext(item.context)
    if (ctxText) { const note = document.createElement("div"); note.className = "msg-context"; note.textContent = ctxText; wrapper.append(note) }
    return wrapper
  }
  const wrapper = document.createElement("div"); wrapper.className = "msg msg-assistant"
  const head = document.createElement("div"); head.className = "msg-head"
  const name = document.createElement("span"); name.textContent = "AI"; head.append(name)
  if (item.model) { const model = document.createElement("span"); model.textContent = item.model; head.append(model) }
  wrapper.append(head)
  const bubble = document.createElement("div"); bubble.className = "msg-bubble"
  if (item.reasoning) {
    const details = document.createElement("details"); details.className = "msg-reasoning"
    const summary = document.createElement("summary"); summary.textContent = "思考过程"; details.append(summary)
    const body = document.createElement("div"); body.className = "reasoning-body"; body.textContent = item.reasoning; details.append(body)
    bubble.append(details)
  }
  if (item.text) { const body = document.createElement("div"); body.className = "msg-md"; markdownInto(body, item.text); bubble.append(body) }
  if (Array.isArray(item.tools) && item.tools.length) {
    const tools = document.createElement("div"); tools.className = "msg-tools"
    for (const tool of item.tools) {
      const row = document.createElement("div"); row.className = "msg-tool"; row.dataset.ok = String(tool.ok !== false)
      row.textContent = `${tool.ok === false ? "✗" : "✓"} ${tool.summary || tool.name}`
      tools.append(row)
    }
    bubble.append(tools)
  }
  if (item.stopped) { const note = document.createElement("div"); note.className = "msg-note"; note.textContent = "已停止生成"; bubble.append(note) }
  if (item.error) { const note = document.createElement("div"); note.className = "msg-note error"; note.textContent = item.error; bubble.append(note) }
  wrapper.append(bubble)
  return wrapper
}

function chatEmptyNode(text) {
  const div = document.createElement("div"); div.className = "chat-empty"; div.textContent = text; return div
}

function scrollChatToBottom(force = false) {
  if (force || ui.chatLog.scrollHeight - ui.chatLog.scrollTop - ui.chatLog.clientHeight < 80) ui.chatLog.scrollTop = ui.chatLog.scrollHeight
}

function updateChatTitle() {
  ui.chatTitle.textContent = state.chat.conversationId && state.chat.title ? `· ${state.chat.title}` : ""
  ui.chatTitle.title = state.chat.title || ""
}

function normalizeChanges(list) {
  if (!Array.isArray(list)) return []
  const out = []
  for (const item of list) {
    if (!item || typeof item !== "object") continue
    if (typeof item.id !== "string" || typeof item.relativePath !== "string" || typeof item.proposedContent !== "string") continue
    out.push({
      id: item.id,
      relativePath: item.relativePath,
      kind: item.kind === "create" ? "create" : "modify",
      originalContent: typeof item.originalContent === "string" ? item.originalContent : null,
      proposedContent: item.proposedContent,
      createdAt: Number(item.createdAt) || 0,
    })
  }
  return out
}

function upsertChatChange(change) {
  const normalized = normalizeChanges([change])
  if (!normalized.length) return
  const next = normalized[0]
  const index = state.chat.changes.findIndex(item => item.id === next.id)
  if (index === -1) state.chat.changes.push(next)
  else state.chat.changes.splice(index, 1, next)
  renderChatChanges()
  scrollChatToBottom()
}

function splitDiffLines(text) {
  if (!text) return []
  const lines = String(text).replace(/\r\n/g, "\n").split("\n")
  if (lines.length && lines[lines.length - 1] === "") lines.pop()
  return lines
}

function computeLineDiff(oldText, newText) {
  const a = splitDiffLines(oldText), b = splitDiffLines(newText)
  let pre = 0
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++
  let suf = 0
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++
  const am = a.slice(pre, a.length - suf), bm = b.slice(pre, b.length - suf)
  const ops = []
  for (let i = 0; i < pre; i++) ops.push({ t: "same", text: a[i] })
  if (am.length * bm.length > 250000) {
    for (const line of am) ops.push({ t: "del", text: line })
    for (const line of bm) ops.push({ t: "add", text: line })
  } else {
    const n = am.length, m = bm.length
    const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) dp[i][j] = am[i] === bm[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
    let i = 0, j = 0
    while (i < n && j < m) {
      if (am[i] === bm[j]) { ops.push({ t: "same", text: am[i] }); i++; j++ }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ t: "del", text: am[i] }); i++ }
      else { ops.push({ t: "add", text: bm[j] }); j++ }
    }
    while (i < n) ops.push({ t: "del", text: am[i++] })
    while (j < m) ops.push({ t: "add", text: bm[j++] })
  }
  for (let i = a.length - suf; i < a.length; i++) ops.push({ t: "same", text: a[i] })
  let added = 0, removed = 0
  for (const op of ops) { if (op.t === "add") added++; else if (op.t === "del") removed++ }
  const folded = []
  let i = 0
  while (i < ops.length) {
    if (ops[i].t === "same") {
      let j = i
      while (j < ops.length && ops[j].t === "same") j++
      const run = ops.slice(i, j)
      if (run.length > 6) folded.push(...run.slice(0, 2), { t: "skip", count: run.length - 4 }, ...run.slice(-2))
      else folded.push(...run)
      i = j
    } else { folded.push(ops[i]); i++ }
  }
  return { added, removed, lines: folded }
}

function renderChatChanges() {
  const changes = state.chat.changes || []
  ui.chatChanges.hidden = !changes.length
  if (!changes.length) { ui.chatChanges.replaceChildren(); return }
  const locked = state.chat.streaming || state.chat.busyChange
  const frag = document.createDocumentFragment()
  const title = document.createElement("div"); title.className = "changes-title"
  title.textContent = `AI 修改待确认（${changes.length}）— 请选择保留还是撤销`
  frag.append(title)
  for (const change of changes) {
    const card = document.createElement("div")
    card.className = "change-card" + (change.kind === "create" ? " create" : "")
    card.dataset.id = change.id
    const info = document.createElement("div"); info.className = "change-info"
    const badge = document.createElement("span"); badge.className = "change-badge" + (change.kind === "create" ? " create" : ""); badge.textContent = change.kind === "create" ? "新建" : "修改"; info.append(badge)
    const pathEl = document.createElement("span"); pathEl.className = "change-path"; pathEl.textContent = change.relativePath; pathEl.title = change.relativePath; info.append(pathEl)
    const diff = computeLineDiff(change.kind === "create" ? "" : change.originalContent ?? "", change.proposedContent)
    const stat = document.createElement("span"); stat.className = "change-stat"
    const addEl = document.createElement("span"); addEl.className = "stat-add"; addEl.textContent = `+${diff.added}`
    const delEl = document.createElement("span"); delEl.className = "stat-del"; delEl.textContent = ` −${diff.removed}`
    stat.append(addEl, delEl); info.append(stat)
    card.append(info)
    const actions = document.createElement("div"); actions.className = "change-actions"
    const keepBtn = document.createElement("button"); keepBtn.type = "button"; keepBtn.className = "btn small primary"; keepBtn.dataset.action = "apply"
    keepBtn.textContent = "保留修改"; keepBtn.title = "把 AI 的修改写入磁盘"; keepBtn.disabled = locked
    keepBtn.addEventListener("click", () => void applyChatChange(change))
    const undoBtn = document.createElement("button"); undoBtn.type = "button"; undoBtn.className = "btn small danger"; undoBtn.dataset.action = "reject"
    undoBtn.textContent = "撤销修改"; undoBtn.title = "不采用 AI 的修改，保留之前的代码"; undoBtn.disabled = locked
    undoBtn.addEventListener("click", () => void rejectChatChange(change))
    actions.append(keepBtn, undoBtn); card.append(actions)
    const details = document.createElement("details"); details.className = "change-diff"
    const summary = document.createElement("summary"); summary.textContent = "查看改动对比"; details.append(summary)
    const view = document.createElement("div"); view.className = "diff-view"
    let shown = 0
    for (const line of diff.lines) {
      if (shown >= 600) { const note = document.createElement("div"); note.className = "diff-line skip"; note.textContent = "… 对比内容过长，已截断预览"; view.append(note); break }
      shown++
      const row = document.createElement("div")
      if (line.t === "skip") { row.className = "diff-line skip"; row.textContent = `… 省略 ${line.count} 行未改动`; view.append(row); continue }
      row.className = `diff-line ${line.t}`
      const sign = document.createElement("span"); sign.className = "diff-sign"; sign.textContent = line.t === "add" ? "+" : line.t === "del" ? "-" : " "
      const textEl = document.createElement("span"); textEl.className = "diff-text"; textEl.textContent = line.text || " "
      row.append(sign, textEl); view.append(row)
    }
    details.append(view); card.append(details)
    frag.append(card)
  }
  ui.chatChanges.replaceChildren(frag)
}

async function refreshTabAfterExternalWrite(rel) {
  const tab = state.tabs.get(rel)
  if (!tab || tab.loading || tab.error || tab.saving || !state.projectPath) return
  if (isDirty(tab)) { showToast(`${rel} 在编辑器中有未保存修改，未自动刷新，请先保存或重新加载。`, true, 6000); return }
  const project = state.projectPath
  const active = state.activePath === rel
  let saved = null
  if (active) { saveActiveViewState(); saved = { selStart: tab.selStart, selEnd: tab.selEnd, scrollTop: tab.scrollTop, scrollLeft: tab.scrollLeft } }
  try {
    const res = await callTool("read_file", { projectPath: project, relativePath: rel }, 20000)
    if (state.closed || state.projectPath !== project || res.isError || state.tabs.get(rel) !== tab) return
    applyLoaded(tab, res.structuredContent ?? {})
    if (saved) Object.assign(tab, saved)
    refreshTabsDirty()
    if (active) syncEditor()
  } catch { /* 忽略刷新失败，磁盘内容已更新 */ }
}

async function applyChatChange(change) {
  if (state.chat.busyChange || state.chat.streaming || state.closed) return
  const project = state.projectPath
  if (!project) { showToast("请先打开工程文件夹。", true); return }
  if (!state.chat.conversationId) { showToast("对话尚未保存，无法保留修改。", true); return }
  state.chat.busyChange = true
  renderChatChanges()
  try {
    const res = await callTool("chat_change_apply", { projectPath: project, conversationId: state.chat.conversationId, id: change.id }, 30000)
    if (state.closed) return
    if (res.isError) throw new Error(toolError(res))
    const data = res.structuredContent ?? {}
    if (Array.isArray(data.changes)) state.chat.changes = normalizeChanges(data.changes)
    if (data.conflict) {
      showToast(`未覆盖：${change.relativePath} 在 AI 提议后已被修改，原代码保持不变。可撤销这次修改后让 AI 重新读取。`, true, 8000)
      return
    }
    showToast(`已保留 AI 修改：${change.relativePath} 已写入磁盘`)
    if (state.projectPath !== project) return
    await refreshTreeAndClean()
    if (state.projectPath !== project) return
    await refreshTabAfterExternalWrite(change.relativePath)
  } catch (error) {
    if (!state.closed) showToast(`保留修改失败：${error?.message || "未知错误"}`, true, 6000)
  } finally {
    state.chat.busyChange = false
    if (!state.closed) renderChatChanges()
  }
}

async function rejectChatChange(change) {
  if (state.chat.busyChange || state.chat.streaming || state.closed) return
  const project = state.projectPath
  if (!project) return
  if (!state.chat.conversationId) { showToast("对话尚未保存，无法撤销修改。", true); return }
  state.chat.busyChange = true
  renderChatChanges()
  try {
    const res = await callTool("chat_change_reject", { projectPath: project, conversationId: state.chat.conversationId, id: change.id }, 20000)
    if (state.closed) return
    if (res.isError) throw new Error(toolError(res))
    const data = res.structuredContent ?? {}
    state.chat.changes = Array.isArray(data.changes) ? normalizeChanges(data.changes) : state.chat.changes.filter(item => item.id !== change.id)
    showToast(`已撤销 AI 修改，${change.relativePath} 保持之前的代码`)
  } catch (error) {
    if (!state.closed) showToast(`撤销修改失败：${error?.message || "未知错误"}`, true, 6000)
  } finally {
    state.chat.busyChange = false
    if (!state.closed) renderChatChanges()
  }
}

function renderChatLog() {
  const frag = document.createDocumentFragment()
  if (!state.chat.items.length) {
    const text = !state.projectPath ? "打开工程文件夹后即可开始 AI 对话。"
      : state.chat.config && !state.chat.config.hasApiKey && !isLocalBaseUrl(state.chat.config.baseUrl)
        ? "尚未配置模型 API。\n点击右上角 ⚙ 设置 Base URL 与 API Key（本地 Ollama 可填 http://localhost:11434/v1 并留空 Key）。\n配置后即可在此对话，模型可以读取、修改和生成工程代码。"
        : "在下方输入问题，让模型帮你阅读、修改或生成工程代码。\n可附带当前文件或选中代码作为上下文。"
    frag.append(chatEmptyNode(text))
  } else {
    for (const item of state.chat.items) frag.append(renderChatItem(item))
  }
  ui.chatLog.replaceChildren(frag)
  renderChatChanges()
  scrollChatToBottom(true)
  updateChatTitle()
}

function chatStartStep() {
  const step = { text: "", reasoning: "", tools: [], dirty: true, stopped: false, error: null }
  step.wrapper = document.createElement("div"); step.wrapper.className = "msg msg-assistant"
  const head = document.createElement("div"); head.className = "msg-head"; head.textContent = "AI"; step.wrapper.append(head)
  step.bubble = document.createElement("div"); step.bubble.className = "msg-bubble"
  step.reasoningDetails = document.createElement("details"); step.reasoningDetails.className = "msg-reasoning"; step.reasoningDetails.hidden = true
  const summary = document.createElement("summary"); summary.textContent = "思考过程"; step.reasoningDetails.append(summary)
  step.reasoningBody = document.createElement("div"); step.reasoningBody.className = "reasoning-body"; step.reasoningDetails.append(step.reasoningBody)
  step.mdBox = document.createElement("div"); step.mdBox.className = "msg-md"
  step.toolsBox = document.createElement("div"); step.toolsBox.className = "msg-tools"; step.toolsBox.hidden = true
  step.noteBox = document.createElement("div"); step.noteBox.className = "msg-note"; step.noteBox.hidden = true
  step.bubble.append(step.reasoningDetails, step.mdBox, step.toolsBox, step.noteBox)
  step.wrapper.append(step.bubble)
  state.chat.steps.push(step)
  const empty = ui.chatLog.querySelector(".chat-empty"); if (empty) empty.remove()
  ui.chatLog.append(step.wrapper)
  return step
}

function currentChatStep() { return state.chat.steps[state.chat.steps.length - 1] || null }

function renderStreamingStep(step, generating) {
  if (!step) return
  if (step.reasoning) { step.reasoningDetails.hidden = false; step.reasoningBody.textContent = step.reasoning }
  if (step.text) markdownInto(step.mdBox, step.text)
  step.mdBox.classList.toggle("typing", Boolean(generating) && !step.tools.some(tool => tool.running) && !step.error && !step.stopped)
  if (step.tools.length) {
    step.toolsBox.hidden = false
    step.toolsBox.replaceChildren()
    for (const tool of step.tools) {
      const row = document.createElement("div"); row.className = "msg-tool"
      row.dataset.ok = String(tool.ok !== false)
      if (tool.running) row.dataset.running = "true"
      row.textContent = `${tool.running ? "…" : tool.ok === false ? "✗" : "✓"} ${tool.summary || tool.name}`
      step.toolsBox.append(row)
    }
  }
  if (step.error) { step.noteBox.hidden = false; step.noteBox.classList.add("error"); step.noteBox.textContent = step.error }
  else if (step.stopped) { step.noteBox.hidden = false; step.noteBox.textContent = "已停止生成" }
  step.dirty = false
}

function handleChatEvent(event) {
  if (!event || typeof event !== "object") return
  if (event.type === "step_start") { chatStartStep(); return }
  if (event.type === "delta") { const step = currentChatStep(); if (step) { step.text += event.text || ""; step.dirty = true } return }
  if (event.type === "reasoning") { const step = currentChatStep(); if (step) { step.reasoning += event.text || ""; step.dirty = true } return }
  if (event.type === "tool_start") {
    const step = currentChatStep()
    if (step) { step.tools.push({ name: event.name, summary: event.summary, ok: true, running: true }); step.dirty = true }
    return
  }
  if (event.type === "tool_end") {
    const step = currentChatStep(); if (!step) return
    const tool = [...step.tools].reverse().find(item => item.running && item.name === event.name) || step.tools[step.tools.length - 1]
    if (tool) { tool.running = false; tool.ok = event.ok !== false; tool.summary = event.summary || tool.summary; tool.preview = event.preview || "" }
    step.dirty = true; return
  }
  if (event.type === "error") { const step = currentChatStep() || chatStartStep(); step.error = event.message || "请求模型失败。"; step.dirty = true; return }
  if (event.type === "stopped") { const step = currentChatStep(); if (step) { step.stopped = true; step.dirty = true } return }
  if (event.type === "change") { upsertChatChange(event.change); return }
  if (event.type === "done") { if (Array.isArray(event.changes)) { state.chat.changes = normalizeChanges(event.changes); renderChatChanges() } return }
}

function collectStreamingItems() {
  const items = []
  for (const step of state.chat.steps) {
    const text = step.text || "", reasoning = step.reasoning || ""
    const tools = step.tools.map(tool => ({ name: tool.name, summary: tool.summary, ok: tool.ok !== false }))
    if (!text && !reasoning && !tools.length && !step.error && !step.stopped) continue
    items.push({ role: "assistant", text, reasoning, model: state.chat.model, time: Date.now(), tools, stopped: Boolean(step.stopped), error: step.error || null })
  }
  return items
}

function stopChatPolling() {
  if (state.chat.pollTimer) { clearTimeout(state.chat.pollTimer); state.chat.pollTimer = null }
}

function beginChatStreaming() {
  state.chat.streaming = true
  state.chat.steps = []
  state.chat.pollFailures = 0
  updateChatControls()
  renderChatChanges()
}

function endChatStreaming() {
  state.chat.streaming = false
  state.chat.job = null
  stopChatPolling()
  updateChatControls()
  renderChatChanges()
}

function failChatStream(message) {
  const step = currentChatStep() || chatStartStep()
  step.error = message || "与对话服务的连接中断。"
  state.chat.items.push(...collectStreamingItems())
  state.chat.steps = []
  endChatStreaming()
  renderChatLog()
  showToast(message || "与对话服务的连接中断。", true, 6000)
}

function beginChatPolling(jobId) {
  const job = { id: jobId, cursor: 0 }
  state.chat.job = job
  stopChatPolling()
  const tick = async () => {
    if (state.chat.job !== job || state.closed) return
    let res
    try { res = await callTool("chat_poll", { jobId: job.id, cursor: job.cursor }, 20000) }
    catch (error) { res = { isError: true, content: [{ type: "text", text: error?.message || "轮询失败" }] } }
    if (state.chat.job !== job || state.closed) return
    if (res.isError) {
      state.chat.pollFailures++
      if (state.chat.pollFailures >= 4) { failChatStream(toolError(res)); return }
      state.chat.pollTimer = setTimeout(() => void tick(), 500)
      return
    }
    state.chat.pollFailures = 0
    const data = res.structuredContent ?? {}
    const events = Array.isArray(data.events) ? data.events : []
    for (const event of events) handleChatEvent(event)
    job.cursor = Number.isInteger(data.cursor) ? data.cursor : job.cursor + events.length
    let changed = false
    for (const step of state.chat.steps) { if (step.dirty) { renderStreamingStep(step, !data.done); changed = true } }
    if (changed) scrollChatToBottom()
    if (data.done) {
      state.chat.items.push(...collectStreamingItems())
      state.chat.steps = []
      if (data.conversationId) state.chat.conversationId = data.conversationId
      if (data.title) state.chat.title = data.title
      const status = data.status, errorText = data.error
      endChatStreaming()
      renderChatLog()
      if (status === "error" && errorText) showToast(`生成失败：${errorText}`, true, 6000)
      return
    }
    state.chat.pollTimer = setTimeout(() => void tick(), 90)
  }
  void tick()
}

function isLocalBaseUrl(url) {
  try {
    const host = new URL(url).hostname.toLowerCase()
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]"
  } catch { return false }
}

function updateChatControls() {
  const streaming = state.chat.streaming
  ui.chatSend.hidden = streaming
  ui.chatSend.disabled = streaming || state.closed || !state.ready || !state.projectPath
  ui.chatStop.hidden = !streaming
  ui.chatStop.disabled = !streaming || state.closed
  ui.chatNewBtn.disabled = streaming || state.closed
  ui.chatHistoryBtn.disabled = streaming || state.closed
  ui.chatModelSelect.disabled = streaming || state.closed
  ui.chatSettingsBtn.disabled = streaming || state.closed
  const configured = state.chat.config ? state.chat.config.hasApiKey || isLocalBaseUrl(state.chat.config.baseUrl) : true
  let hint = ""
  if (!state.projectPath) hint = "请先打开工程文件夹"
  else if (state.chat.config && !configured) hint = "尚未配置 API Key，点击右上角 ⚙ 设置"
  else if (!streaming) hint = "Enter 发送 · Shift+Enter 换行"
  ui.chatHint.textContent = hint
  ui.chatHint.title = hint
}

function chatModelList() {
  const config = state.chat.config || {}
  const set = new Set()
  if (state.chat.model) set.add(state.chat.model)
  for (const model of state.chat.models || []) set.add(model)
  for (const model of config.savedModels || []) set.add(model)
  for (const model of config.presetModels || []) set.add(model)
  if (config.model) set.add(config.model)
  return [...set].filter(Boolean)
}

function renderModelOptions() {
  const options = chatModelList()
  const frag = document.createDocumentFragment()
  for (const model of options) { const opt = document.createElement("option"); opt.value = model; opt.textContent = model; frag.append(opt) }
  ui.chatModelSelect.replaceChildren(frag)
  if (!state.chat.model && options.length) state.chat.model = options[0]
  ui.chatModelSelect.value = state.chat.model || ""
}

function applyChatConfigToUi() {
  const config = state.chat.config || {}
  if (!state.chat.model) state.chat.model = config.model || ""
  renderModelOptions()
  updateChatControls()
}

async function initChatConfig() {
  try {
    const res = await callTool("chat_config_get", {}, 20000)
    if (state.closed) return
    if (res.isError) throw new Error(toolError(res))
    state.chat.config = res.structuredContent ?? null
  } catch { state.chat.config = null }
  if (state.closed) return
  applyChatConfigToUi()
  renderChatLog()
  if (state.projectPath) void chatOnProjectOpened()
}

function normalizeHistoryItem(item) {
  if (!item || typeof item !== "object") return null
  if (item.role === "user") return { role: "user", text: String(item.text || ""), context: item.context && typeof item.context === "object" ? item.context : null, time: item.time || 0 }
  if (item.role === "assistant") {
    return {
      role: "assistant", text: String(item.text || ""), reasoning: String(item.reasoning || ""),
      model: typeof item.model === "string" ? item.model : "", time: item.time || 0,
      tools: Array.isArray(item.tools) ? item.tools.filter(tool => tool && typeof tool === "object").map(tool => ({ name: String(tool.name || ""), summary: String(tool.summary || tool.name || ""), ok: tool.ok !== false })) : [],
      stopped: Boolean(item.stopped), error: item.error ? String(item.error) : null,
    }
  }
  return null
}

let chatProjectToken = 0
async function chatOnProjectOpened() {
  const token = ++chatProjectToken
  if (state.chat.streaming && state.chat.job) { void callTool("chat_stop", { jobId: state.chat.job.id }, 3000).catch(() => {}) }
  state.chat.streaming = false; state.chat.job = null; state.chat.steps = []; state.chat.pollFailures = 0
  stopChatPolling()
  state.chat.conversationId = null; state.chat.title = ""; state.chat.items = []; state.chat.changes = []; state.chat.busyChange = false
  renderChatLog(); updateChatControls(); updateComposerContext()
  if (!state.ready || !state.projectPath) return
  const project = state.projectPath
  try {
    const res = await callTool("chat_history_list", { projectPath: project }, 20000)
    if (state.closed || token !== chatProjectToken || res.isError) return
    const list = Array.isArray(res.structuredContent?.conversations) ? res.structuredContent.conversations : []
    if (!list.length) return
    const got = await callTool("chat_history_get", { projectPath: project, id: list[0].id }, 20000)
    if (state.closed || token !== chatProjectToken || got.isError) return
    const conversation = got.structuredContent?.conversation
    if (!conversation) return
    state.chat.conversationId = conversation.id
    state.chat.title = conversation.title || ""
    state.chat.items = Array.isArray(conversation.items) ? conversation.items.map(normalizeHistoryItem).filter(Boolean) : []
    state.chat.changes = normalizeChanges(conversation.changes)
    renderChatLog()
  } catch { /* 忽略历史加载失败 */ }
}

async function chatSend() {
  if (state.chat.streaming || state.closed || !state.ready) return
  if (!state.projectPath) { showToast("请先打开工程文件夹。", true); return }
  const text = ui.chatInput.value.trim()
  if (!text) { ui.chatInput.focus(); return }
  if (state.chat.config && !state.chat.config.hasApiKey && !isLocalBaseUrl(state.chat.config.baseUrl)) { showToast("请先配置模型 API Key。", true); openChatSettings(); return }
  const tab = activeTab()
  let context = null
  if (tab && !tab.loading && !tab.error) {
    const sel = getSelectionInfo(tab)
    const hasSelection = Boolean(sel && sel.text)
    const selectionOn = hasSelection && state.chat.includeSelection
    const fileOn = state.chat.includeFile && !selectionOn
    if (selectionOn || fileOn) {
      context = { file: tab.path, includeSelection: selectionOn, includeFile: fileOn, selection: selectionOn ? { startLine: sel.startLine, endLine: sel.endLine, text: sel.text.slice(0, 20000) } : null }
    }
  }
  const model = state.chat.model || ui.chatModelSelect.value || ""
  const project = state.projectPath
  const optimistic = {
    role: "user", text, time: Date.now(),
    context: context ? { file: context.file, fileIncluded: context.includeFile, selection: context.includeSelection && context.selection ? { startLine: context.selection.startLine, endLine: context.selection.endLine } : null } : null,
  }
  state.chat.items.push(optimistic)
  renderChatLog()
  ui.chatInput.value = ""
  beginChatStreaming()
  try {
    const res = await callTool("chat_start", { projectPath: project, conversationId: state.chat.conversationId, model, prompt: text, context }, 30000)
    if (state.closed) return
    if (state.projectPath !== project) return
    if (res.isError) throw new Error(toolError(res))
    const data = res.structuredContent ?? {}
    if (data.conversationId) state.chat.conversationId = data.conversationId
    if (data.title) state.chat.title = data.title
    if (Array.isArray(data.changes)) { state.chat.changes = normalizeChanges(data.changes); renderChatChanges() }
    updateChatTitle()
    beginChatPolling(data.jobId)
  } catch (error) {
    const index = state.chat.items.lastIndexOf(optimistic)
    if (index !== -1) state.chat.items.splice(index, 1)
    if (!ui.chatInput.value.trim()) ui.chatInput.value = text
    state.chat.steps = []
    endChatStreaming()
    renderChatLog()
    const message = error?.message || "未知错误"
    showToast(`发送失败：${message}`, true, 6000)
    if (message.includes("API Key")) openChatSettings()
  }
}

async function chatStopGeneration() {
  const job = state.chat.job
  if (!job || !state.chat.streaming) return
  ui.chatStop.disabled = true
  try {
    const res = await callTool("chat_stop", { jobId: job.id }, 10000)
    if (res.isError) showToast(`停止失败：${toolError(res)}`, true)
  } catch (error) { showToast(`停止失败：${error?.message || "未知错误"}`, true) }
}

function chatNewConversation() {
  if (state.chat.streaming) return
  state.chat.conversationId = null
  state.chat.title = ""
  state.chat.items = []
  state.chat.changes = []
  renderChatLog()
  ui.chatInput.focus()
}

function formatTime(ms) {
  if (!ms) return ""
  const date = new Date(ms); const pad = n => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

async function openChatHistory() {
  if (!state.projectPath) { showToast("请先打开工程文件夹。", true); return }
  if (state.chat.streaming) return
  ui.chatHistoryBackdrop.hidden = false
  ui.chatHistoryList.replaceChildren(folderHint("正在读取历史对话…"))
  try {
    const res = await callTool("chat_history_list", { projectPath: state.projectPath }, 20000)
    if (res.isError) throw new Error(toolError(res))
    renderChatHistoryList(Array.isArray(res.structuredContent?.conversations) ? res.structuredContent.conversations : [])
  } catch (error) {
    ui.chatHistoryList.replaceChildren(folderHint(`读取失败：${error?.message || "未知错误"}`))
  }
}

function renderChatHistoryList(conversations) {
  const frag = document.createDocumentFragment()
  if (!conversations.length) { frag.append(folderHint("当前工程还没有历史对话。")); ui.chatHistoryList.replaceChildren(frag); return }
  for (const item of conversations) {
    const row = document.createElement("div"); row.className = "history-row"
    const open = document.createElement("button"); open.type = "button"; open.className = "history-open"
    const title = document.createElement("span"); title.className = "history-title"; title.textContent = item.title || "对话"; open.append(title)
    const meta = document.createElement("span"); meta.className = "history-meta"; meta.textContent = `${formatTime(item.updatedAt)} · ${item.messageCount ?? 0} 条消息`; open.append(meta)
    open.addEventListener("click", () => void loadConversationIntoChat(item.id))
    const del = document.createElement("button"); del.type = "button"; del.className = "btn small danger history-del"; del.textContent = "删除"
    del.addEventListener("click", () => void deleteConversationHistory(item.id))
    row.append(open, del)
    frag.append(row)
  }
  ui.chatHistoryList.replaceChildren(frag)
}

async function loadConversationIntoChat(id) {
  if (!state.projectPath || state.chat.streaming) return
  ui.chatHistoryBackdrop.hidden = true
  try {
    const res = await callTool("chat_history_get", { projectPath: state.projectPath, id }, 20000)
    if (res.isError) throw new Error(toolError(res))
    const conversation = res.structuredContent?.conversation
    if (!conversation) throw new Error("对话不存在。")
    state.chat.conversationId = conversation.id
    state.chat.title = conversation.title || ""
    state.chat.items = Array.isArray(conversation.items) ? conversation.items.map(normalizeHistoryItem).filter(Boolean) : []
    state.chat.changes = normalizeChanges(conversation.changes)
    renderChatLog()
    showToast(`已载入对话「${state.chat.title || "未命名"}」`)
  } catch (error) { showToast(`载入对话失败：${error?.message || "未知错误"}`, true) }
}

async function deleteConversationHistory(id) {
  if (!state.projectPath) return
  const choice = await confirmDialog({
    title: "删除这条对话历史？",
    message: "删除后无法恢复。",
    actions: [{ label: "删除", value: "delete", danger: true }, { label: "取消", value: "cancel" }],
  })
  if (choice !== "delete") return
  try {
    const res = await callTool("chat_history_delete", { projectPath: state.projectPath, id }, 20000)
    if (res.isError) throw new Error(toolError(res))
    if (state.chat.conversationId === id) { state.chat.conversationId = null; state.chat.title = ""; state.chat.items = []; state.chat.changes = []; renderChatLog() }
    showToast("已删除对话历史")
    void openChatHistory()
  } catch (error) { showToast(`删除失败：${error?.message || "未知错误"}`, true) }
}

function openChatSettings() {
  const config = state.chat.config || {}
  ui.chatBaseUrlInput.value = config.baseUrl || ""
  ui.chatModelInput.value = state.chat.model || config.model || ""
  ui.chatApiKeyInput.value = ""
  ui.chatKeyHint.textContent = config.hasApiKey ? `已配置：${config.apiKeyMasked}${config.keyFromEnv ? "（来自环境变量）" : ""}，留空保持不变` : "尚未配置"
  ui.chatClearKey.hidden = !(config.hasApiKey && !config.keyFromEnv)
  ui.chatSettingsError.textContent = ""
  ui.chatSettingsSave.disabled = false
  ui.chatSettingsBackdrop.hidden = false
  requestAnimationFrame(() => ui.chatBaseUrlInput.focus())
}

function closeChatSettings() { ui.chatSettingsBackdrop.hidden = true }

async function onChatSettingsSubmit(event) {
  event.preventDefault()
  if (state.chat.settingsSaving) return
  state.chat.settingsSaving = true
  ui.chatSettingsSave.disabled = true
  ui.chatSettingsSave.textContent = "保存中…"
  ui.chatSettingsError.textContent = ""
  try {
    const payload = { baseUrl: ui.chatBaseUrlInput.value.trim(), model: ui.chatModelInput.value.trim() }
    const key = ui.chatApiKeyInput.value.trim()
    if (key) payload.apiKey = key
    const update = await callTool("chat_config_update", payload, 15000)
    if (update.isError) throw new Error(toolError(update))
    state.chat.config = update.structuredContent ?? state.chat.config
    state.chat.model = payload.model || state.chat.config?.model || state.chat.model
    const modelsRes = await callTool("chat_models", {}, 25000)
    const modelsData = modelsRes.structuredContent ?? {}
    if (!modelsRes.isError && Array.isArray(modelsData.models)) {
      state.chat.models = modelsData.models
      if (modelsData.models.length && !state.chat.model) state.chat.model = modelsData.models[0]
    }
    applyChatConfigToUi()
    if (modelsRes.isError) { ui.chatSettingsError.textContent = `设置已保存，但测试连接失败：${toolError(modelsRes)}`; return }
    if (modelsData.error) { ui.chatSettingsError.textContent = `设置已保存，但获取模型列表失败：${modelsData.error}。可直接填写模型名使用。`; return }
    closeChatSettings()
    renderChatLog()
    showToast("设置已保存，连接测试成功。")
  } catch (error) {
    ui.chatSettingsError.textContent = error?.message || "保存设置失败。"
  } finally {
    state.chat.settingsSaving = false
    ui.chatSettingsSave.disabled = false
    ui.chatSettingsSave.textContent = "保存并测试连接"
  }
}

async function onChatClearKey() {
  try {
    const res = await callTool("chat_config_update", { clearApiKey: true }, 15000)
    if (res.isError) throw new Error(toolError(res))
    state.chat.config = res.structuredContent ?? state.chat.config
    openChatSettings()
    updateChatControls()
    showToast("已清除保存的 API Key")
  } catch (error) { showToast(`清除失败：${error?.message || "未知错误"}`, true) }
}

async function onChatModelChange() {
  state.chat.model = ui.chatModelSelect.value
  if (!state.chat.model) return
  try {
    const res = await callTool("chat_config_update", { model: state.chat.model }, 15000)
    if (!res.isError) state.chat.config = res.structuredContent ?? state.chat.config
  } catch { /* 忽略持久化失败 */ }
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* 回退到旧接口 */ }
  const helper = document.createElement("textarea")
  helper.value = text
  helper.setAttribute("readonly", "")
  helper.style.position = "fixed"; helper.style.opacity = "0"; helper.style.pointerEvents = "none"
  document.body.append(helper)
  helper.select()
  let copied = false
  try { copied = document.execCommand("copy") } catch { copied = false }
  helper.remove()
  return copied
}

// ---------- 独立窗口（全局入口）与深链 ----------
function encodeRoute(value) {
  const bytes = new TextEncoder().encode(value)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
}

function decodeRoute(url) {
  if (typeof url !== "string") return null
  const match = url.match(/^\/open\/([A-Za-z0-9_-]+)$/)
  if (!match) return null
  try {
    let base64 = match[1].replaceAll("-", "+").replaceAll("_", "/")
    while (base64.length % 4) base64 += "="
    const bytes = Uint8Array.from(atob(base64), ch => ch.charCodeAt(0))
    const decoded = new TextDecoder().decode(bytes)
    return decoded || null
  } catch { return null }
}

const samePath = (a, b) => String(a).replace(/[\\/]+$/, "").toLowerCase() === String(b).replace(/[\\/]+$/, "").toLowerCase()

function buildIndependentLinks() {
  const route = state.projectPath ? `/open/${encodeRoute(state.projectPath)}` : "/"
  const ids = [...new Set([state.pluginId, "code-window@local", "code-window"].filter(Boolean))]
  const links = []
  for (const scheme of ["qoder-cn", "qoder"]) for (const id of ids) links.push(`${scheme}://plugins/${encodeURIComponent(id)}/app/open_code_window_global?path=${route}`)
  return links
}

let openingIndependent = false
async function openIndependentWindow() {
  if (openingIndependent || state.closed || !state.ready || !state.caps.openLinks) return
  const links = buildIndependentLinks()
  openingIndependent = true
  ui.openIndependent.disabled = true
  let opened = false
  try {
    for (const url of links) {
      try {
        const result = await request("ui/open-link", { url }, 8000)
        if (result && result.isError !== true) { opened = true; break }
      } catch (error) { if (error.timeout) break }
    }
  } finally {
    openingIndependent = false
    ui.openIndependent.disabled = false
  }
  if (state.closed) return
  if (opened) {
    showToast("已在独立窗口中打开编程窗口。")
    setStatusLeft("已在独立窗口中打开")
    return
  }
  const link = links[0]
  const choice = await confirmDialog({
    title: "无法直接打开独立窗口",
    message: `当前环境不支持从窗口内直接唤起独立窗口。\n可改用左侧底部「更多」→「编程窗口」打开；或复制下面的深链并在浏览器地址栏粘贴访问：\n${link}`,
    actions: [{ label: "复制深链", value: "copy", primary: true }, { label: "关闭", value: "close" }],
  })
  if (choice === "copy") {
    const copied = await copyText(link)
    showToast(copied ? "已复制深链，粘贴到浏览器地址栏即可唤起独立窗口。" : "复制失败，请手动复制弹窗中的深链。", !copied, 6000)
  }
}

async function applyDeepLinkProject(target) {
  if (state.closed || !state.ready) return
  if ([...state.tabs.values()].some(isDirty)) { showToast("当前有未保存的修改，未自动切换工程文件夹。", true, 6000); return }
  try {
    await openProject(target)
    showToast(`已打开工程文件夹：${state.projectName}`)
  } catch (error) {
    if (!state.closed) showToast(`无法打开深链中的工程文件夹：${error?.message || "未知错误"}`, true, 6000)
  }
}

function handleDeepLink() {
  if (state.closed || !state.ready) return
  const url = state.context["qoder/deepLink"]?.url
  if (typeof url !== "string" || url === state.lastDeepLink) return
  state.lastDeepLink = url
  const target = decodeRoute(url)
  if (!target) return
  if (state.projectPath && samePath(state.projectPath, target)) return
  void applyDeepLinkProject(target)
}

// ---------- 生命周期 ----------
function handleTeardown(id) {
  const dirtyCount = [...state.tabs.values()].filter(isDirty).length
  if (state.pendingSave > 0) {
    showToast("正在保存文件，请稍候再关闭窗口。", true)
    send({ id, error: { code: -32000, message: "正在保存文件，请稍候再关闭。" } })
    return
  }
  if (dirtyCount > 0) {
    showToast(`有 ${dirtyCount} 个文件尚未保存，已阻止关闭窗口。请先保存或放弃修改后再关闭。`, true, 8000)
    setStatusLeft(`有 ${dirtyCount} 个文件未保存`)
    send({ id, error: { code: -32000, message: `有 ${dirtyCount} 个文件尚未保存，请先保存或放弃修改。` } })
    return
  }
  stopChatJobSilently()
  send({ id, result: {} })
  dispose("窗口已关闭")
}

function stopChatJobSilently() {
  if (!state.chat.streaming || !state.chat.job) return
  try { void request("tools/call", { name: "chat_stop", arguments: { jobId: state.chat.job.id } }, 3000).catch(() => {}) } catch { /* 忽略 */ }
}

function dispose(reason) {
  if (state.closed) return
  state.closed = true
  clearTimeout(state.highlightTimer)
  clearTimeout(state.autoSaveTimer)
  clearTimeout(state.chordTimer)
  closeMenuBar()
  closeTreeMenu()
  stopChatPolling()
  for (const task of pending.values()) { clearTimeout(task.timer); task.reject(new Error("窗口已关闭。")) }
  pending.clear()
  window.removeEventListener("message", receive)
  window.removeEventListener("pagehide", onPageHide)
  window.removeEventListener("focus", onWindowFocus)
  document.removeEventListener("keydown", onGlobalKey)
  ui.openIndependent.disabled = true
  ui.chatSend.disabled = true
  ui.chatStop.disabled = true
  setStatusLeft(reason || "窗口已关闭")
}

function onPageHide() {
  stopChatJobSilently()
  dispose("窗口已关闭")
}

function onWindowFocus() {
  const now = Date.now()
  if (now - lastFocusRefresh < 1500) return
  lastFocusRefresh = now
  void refreshActiveIfClean()
}

function onGlobalKey(event) {
  if (state.closed) return
  const ctrl = event.ctrlKey || event.metaKey
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (state.chord === "ctrl+k" && ctrl && !event.altKey && !event.shiftKey) {
    state.chord = null
    clearTimeout(state.chordTimer)
    if (key === "o") { event.preventDefault(); openFolderFlow(); return }
    if (key === "f") { event.preventDefault(); void closeFolderFlow(); return }
    if (key === "s") { event.preventDefault(); void saveAll(); return }
  }
  if (ctrl && !event.altKey && !event.shiftKey && key === "k") {
    event.preventDefault()
    state.chord = "ctrl+k"
    clearTimeout(state.chordTimer)
    state.chordTimer = setTimeout(() => { state.chord = null }, 1500)
    return
  }
  if (ctrl && !event.altKey && key === "s") {
    if (!ui.editor.hidden) { event.preventDefault(); void saveActive() }
  } else if (ctrl && !event.altKey && !event.shiftKey && key === "f") {
    if (!ui.editor.hidden && requireEditableTab()) { event.preventDefault(); openFindBar(false) }
  } else if (ctrl && !event.altKey && !event.shiftKey && key === "h") {
    if (!ui.editor.hidden && requireEditableTab()) { event.preventDefault(); openFindBar(true) }
  } else if (ctrl && !event.altKey && !event.shiftKey && key === "g") {
    if (!ui.editor.hidden && requireEditableTab()) { event.preventDefault(); goToLineFlow() }
  } else if (key === "Escape") {
    if (menuBarOpenId) { event.preventDefault(); closeMenuBar() }
    else if (!ui.findBar.hidden && (document.activeElement === ui.findInput || document.activeElement === ui.replaceInput)) { event.preventDefault(); closeFindBar() }
    else if (folderDialogOpen) { event.preventDefault(); closeFolderDialog() }
    else if (!ui.promptBackdrop.hidden) { event.preventDefault(); closePrompt(null) }
    else if (!ui.chatSettingsBackdrop.hidden) { event.preventDefault(); closeChatSettings() }
    else if (!ui.chatHistoryBackdrop.hidden) { event.preventDefault(); ui.chatHistoryBackdrop.hidden = true }
  }
}

function onEntryResult(result) {
  if (state.closed) return
  if (result?.isError) { showWelcome(`无法初始化编程窗口：${toolError(result)}`); setStatusLeft("初始化失败"); return }
  const data = result?.structuredContent ?? {}
  state.mode = data.mode === "global" ? "global" : "thread"
  if (typeof data.pluginId === "string" && data.pluginId) state.pluginId = data.pluginId
  applyCapabilities()
  const projectPath = typeof data.projectPath === "string" && data.projectPath ? data.projectPath : null
  const deepTarget = decodeRoute(state.context["qoder/deepLink"]?.url)
  if (projectPath) {
    openProject(projectPath).then(() => handleDeepLink()).catch(error => {
      showWelcome(`无法打开工程文件夹：${error?.message || "未知错误"}`, [{ label: "重新选择文件夹", primary: true, onClick: openFolderFlow }])
      setStatusLeft("打开文件夹失败")
      handleDeepLink()
    })
  } else if (deepTarget) {
    handleDeepLink()
  } else if (state.mode === "global") {
    showWelcome("全局编程窗口已打开。请选择要编辑的工程文件夹开始使用。", [{ label: "选择工程文件夹", primary: true, onClick: openFolderFlow }])
    setStatusLeft("请选择工程文件夹")
  } else {
    showWelcome("未能自动获取当前会话的工程文件夹，请手动选择。", [{ label: "选择工程文件夹", primary: true, onClick: openFolderFlow }])
    setStatusLeft("请选择工程文件夹")
  }
}

// ---------- 事件绑定 ----------
window.addEventListener("message", receive)
window.addEventListener("pagehide", onPageHide)
window.addEventListener("focus", onWindowFocus)
document.addEventListener("keydown", onGlobalKey)

ui.toggleExplorer.addEventListener("click", () => {
  const hidden = !ui.explorer.hidden
  ui.explorer.hidden = hidden
  ui.toggleExplorer.setAttribute("aria-pressed", String(!hidden))
})
ui.changeFolder.addEventListener("click", openFolderFlow)
ui.refreshAll.addEventListener("click", () => void refreshAll())
ui.refreshTreeBtn.addEventListener("click", () => void refreshTreeAndClean())
ui.newFileBtn.addEventListener("click", newFileFlow)
ui.fileTree.addEventListener("contextmenu", event => {
  const row = event.target?.closest ? event.target.closest(".tree-row") : null
  if (row && row.dataset.kind && row.dataset.rel !== undefined) {
    openTreeMenu(event, { type: row.dataset.kind === "directory" ? "directory" : "file", rel: row.dataset.rel })
    return
  }
  openTreeMenu(event, { type: "root", rel: "" })
})
ui.projectRoot.addEventListener("contextmenu", event => openTreeMenu(event, { type: "root", rel: "" }))
ui.treeMenu.addEventListener("contextmenu", event => event.preventDefault())
document.addEventListener("pointerdown", event => {
  if (!treeMenuOpen) return
  if (!ui.treeMenu.contains(event.target)) closeTreeMenu()
  else if (!event.target.closest?.("button")) closeTreeMenu()
}, true)
window.addEventListener("blur", closeTreeMenu)
window.addEventListener("resize", closeTreeMenu)
ui.fileTree.addEventListener("scroll", closeTreeMenu, true)
document.addEventListener("keydown", event => {
  if (treeMenuOpen && event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeTreeMenu() }
}, true)
ui.undoBtn.addEventListener("click", undoEdit)
ui.saveBtn.addEventListener("click", () => void saveActive())
ui.reloadBtn.addEventListener("click", () => { if (state.activePath) void reloadTab(state.activePath) })
ui.openIndependent.addEventListener("click", () => void openIndependentWindow())

ui.chatToggle.addEventListener("click", () => {
  const collapsed = ui.chatPanel.classList.toggle("collapsed")
  ui.chatToggle.setAttribute("aria-expanded", String(!collapsed))
  if (!collapsed) scrollChatToBottom(true)
})
ui.chatNewBtn.addEventListener("click", chatNewConversation)
ui.chatHistoryBtn.addEventListener("click", () => void openChatHistory())
ui.chatSettingsBtn.addEventListener("click", openChatSettings)
ui.chatSend.addEventListener("click", () => void chatSend())
ui.chatStop.addEventListener("click", () => void chatStopGeneration())
ui.chatModelSelect.addEventListener("change", () => void onChatModelChange())
ui.chatInput.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey && !event.isComposing && event.keyCode !== 229) {
    event.preventDefault()
    void chatSend()
  }
})
ui.chatSettingsForm.addEventListener("submit", onChatSettingsSubmit)
ui.chatSettingsCancel.addEventListener("click", closeChatSettings)
ui.chatSettingsBackdrop.addEventListener("click", event => { if (event.target === ui.chatSettingsBackdrop) closeChatSettings() })
ui.chatClearKey.addEventListener("click", () => void onChatClearKey())
ui.chatHistoryClose.addEventListener("click", () => { ui.chatHistoryBackdrop.hidden = true })
ui.chatHistoryBackdrop.addEventListener("click", event => { if (event.target === ui.chatHistoryBackdrop) ui.chatHistoryBackdrop.hidden = true })

let chatResizing = false, chatResizeStartX = 0, chatResizeStartWidth = 0
ui.chatResizer.addEventListener("pointerdown", event => {
  if (ui.chatPanel.classList.contains("collapsed")) return
  chatResizing = true
  chatResizeStartX = event.clientX
  chatResizeStartWidth = ui.chatPanel.getBoundingClientRect().width
  ui.chatResizer.classList.add("dragging")
  try { ui.chatResizer.setPointerCapture(event.pointerId) } catch { /* 忽略 */ }
  event.preventDefault()
})
window.addEventListener("pointermove", event => {
  if (!chatResizing) return
  const maxWidth = Math.max(200, Math.min(window.innerWidth * 0.65, window.innerWidth - 280))
  const next = Math.max(200, Math.min(maxWidth, chatResizeStartWidth + (chatResizeStartX - event.clientX)))
  ui.chatPanel.style.setProperty("--chat-width", `${Math.round(next)}px`)
})
window.addEventListener("pointerup", () => { if (chatResizing) { chatResizing = false; ui.chatResizer.classList.remove("dragging") } })
window.addEventListener("pointercancel", () => { if (chatResizing) { chatResizing = false; ui.chatResizer.classList.remove("dragging") } })

ui.promptForm.addEventListener("submit", onPromptSubmit)
ui.promptCancel.addEventListener("click", () => closePrompt(null))
ui.folderForm.addEventListener("submit", event => { event.preventDefault(); void browseFoldersForDialog(ui.folderPathInput.value.trim() || null) })
ui.folderChoose.addEventListener("click", () => void chooseFolder())
ui.folderNative.addEventListener("click", () => void pickFolderNative())
ui.folderCancel.addEventListener("click", closeFolderDialog)
ui.folderBackdrop.addEventListener("click", event => { if (event.target === ui.folderBackdrop) closeFolderDialog() })

ui.codeInput.addEventListener("beforeinput", () => {
  const tab = activeTab()
  if (!tab || tab.loading || tab.error) return
  tab.pendingSnap = { ...currentEditSnapshot(tab.content), at: Date.now() }
})
ui.codeInput.addEventListener("input", onCodeInput)
ui.codeInput.addEventListener("scroll", syncScroll)
ui.codeInput.addEventListener("keydown", onCodeKeyDown)
for (const type of ["keyup", "mouseup", "select", "click"]) {
  ui.codeInput.addEventListener(type, () => {
    if (state.closed) return
    updateStatusPos()
    updateComposerContext()
  })
}

ui.findInput.addEventListener("input", () => {
  const tab = activeTab()
  if (!tab) return
  if (!ui.findInput.value) { updateFindCount(); return }
  findNext(1)
})
ui.findInput.addEventListener("keydown", event => {
  if (event.key === "Enter") { event.preventDefault(); findNext(event.shiftKey ? -1 : 1) }
  else if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeFindBar() }
})
ui.replaceInput.addEventListener("keydown", event => {
  if (event.key === "Enter") { event.preventDefault(); replaceCurrentMatch() }
  else if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeFindBar() }
})
ui.findPrev.addEventListener("click", () => findNext(-1))
ui.findNext.addEventListener("click", () => findNext(1))
ui.findToggleReplace.addEventListener("click", () => {
  const show = ui.replaceRow.hidden
  ui.replaceRow.hidden = !show
  ui.findToggleReplace.setAttribute("aria-pressed", String(show))
  if (show) ui.replaceInput.focus(); else ui.findInput.focus()
})
ui.findClose.addEventListener("click", closeFindBar)
ui.replaceOne.addEventListener("click", replaceCurrentMatch)
ui.replaceAll.addEventListener("click", replaceAllMatches)

ui.menuDropdown.addEventListener("contextmenu", event => event.preventDefault())
document.addEventListener("pointerdown", event => {
  if (!menuBarOpenId) return
  if (!ui.menuBar.contains(event.target) && !ui.menuDropdown.contains(event.target)) closeMenuBar()
  else if (ui.menuDropdown.contains(event.target) && !event.target.closest?.("button")) closeMenuBar()
}, true)
window.addEventListener("blur", closeMenuBar)
window.addEventListener("resize", closeMenuBar)
document.addEventListener("keydown", event => {
  if (menuBarOpenId && event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeMenuBar() }
}, true)

buildMenuBar()
renderProjectHeader()
renderChatLog()
updateComposerContext()
updateChatControls()
showWelcome("正在连接 Qoder…")
void init()
