// DeepSeek Harness host plugin: starts a local HTTP server that wraps the
// existing code-window MCP server and serves the sandboxed window page.
import http from "node:http"
import { spawn } from "node:child_process"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const name = "code-window-dsh"

const here = path.dirname(fileURLToPath(import.meta.url))
const version = "0.9.1"
const defaultPort = 39173
const portTries = 12
const maxBodyBytes = 64 * 1024 * 1024

class McpBridge {
  constructor() {
    this.child = null
    this.pending = new Map()
    this.sequence = 0
    this.buffer = ""
    this.stderrTail = ""
  }

  ensure() {
    if (this.child && this.child.exitCode === null && !this.child.killed) return
    this.start()
  }

  start() {
    const env = { ...process.env, ELECTRON_RUN_AS_NODE: "1" }
    const child = spawn(process.execPath, [path.join(here, "server.mjs")], {
      cwd: here,
      env,
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    })
    this.child = child
    this.buffer = ""
    child.stdout.setEncoding("utf8")
    child.stdout.on("data", chunk => this.onData(chunk))
    child.stderr.on("data", chunk => { this.stderrTail = (this.stderrTail + chunk).slice(-4000) })
    const failAll = error => {
      if (this.child === child) this.child = null
      for (const task of this.pending.values()) {
        clearTimeout(task.timer)
        task.reject(error)
      }
      this.pending.clear()
    }
    child.on("error", error => failAll(new Error(`无法启动编程窗口服务：${error.message}`)))
    child.on("exit", code => failAll(new Error(`编程窗口服务已退出（${code}）。${this.stderrTail ? " " + this.stderrTail : ""}`)))
    this.request("initialize", {
      protocolVersion: "2025-11-25",
      capabilities: {},
      clientInfo: { name: "code-window-dsh", version },
    }, 15000).catch(() => {})
  }

  onData(chunk) {
    this.buffer += chunk
    let index
    while ((index = this.buffer.indexOf("\n")) !== -1) {
      const line = this.buffer.slice(0, index).trim()
      this.buffer = this.buffer.slice(index + 1)
      if (!line) continue
      let message
      try { message = JSON.parse(line) }
      catch { continue }
      if (message.id !== undefined && this.pending.has(message.id)) {
        const task = this.pending.get(message.id)
        this.pending.delete(message.id)
        clearTimeout(task.timer)
        if (message.error) task.reject(new Error(message.error.message || "编程窗口服务错误。"))
        else task.resolve(message.result)
      }
    }
  }

  request(method, params, timeoutMs = 60000) {
    this.ensure()
    const id = ++this.sequence
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error("编程窗口服务请求超时。"))
      }, timeoutMs)
      this.pending.set(id, { resolve, reject, timer })
      try {
        this.child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n")
      } catch (error) {
        clearTimeout(timer)
        this.pending.delete(id)
        reject(error)
      }
    })
  }

  callTool(toolName, args, timeoutMs = 120000) {
    return this.request("tools/call", { name: toolName, arguments: args ?? {} }, timeoutMs)
  }

  dispose() {
    const child = this.child
    this.child = null
    for (const task of this.pending.values()) {
      clearTimeout(task.timer)
      task.reject(new Error("编程窗口服务已关闭。"))
    }
    this.pending.clear()
    if (!child) return
    try { child.stdin.end() } catch {}
    try { child.kill() } catch {}
  }
}

function bridgeHtml() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>编程窗口</title>
<style>
  html, body { margin: 0; height: 100%; background: #1e1e1e; overflow: hidden; }
  iframe { display: block; width: 100vw; height: 100vh; border: 0; }
</style>
</head>
<body>
<iframe id="frame" src="/app.html" title="编程窗口"></iframe>
<script>
const frame = document.getElementById("frame")
async function callTool(name, args) {
  const res = await fetch("/api/tool", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, arguments: args || {} }),
  })
  if (!res.ok) throw new Error("本地服务返回 " + res.status)
  return await res.json()
}
window.addEventListener("message", async event => {
  if (event.source !== frame.contentWindow) return
  const msg = event.data
  if (!msg || msg.jsonrpc !== "2.0") return
  const reply = result => frame.contentWindow.postMessage({ jsonrpc: "2.0", id: msg.id, result }, "*")
  const replyError = (id, message) => frame.contentWindow.postMessage({ jsonrpc: "2.0", id, error: { code: -32603, message } }, "*")
  if (msg.method === "ui/initialize") {
    reply({
      protocolVersion: "2026-01-26",
      hostCapabilities: { serverTools: true, openLinks: false },
      hostContext: { theme: "dark" },
    })
    return
  }
  if (msg.method === "ui/notifications/initialized") {
    let params
    try {
      params = await callTool("open_code_window_global", {})
    } catch (error) {
      params = { isError: true, content: [{ type: "text", text: "无法连接编程窗口服务：" + ((error && error.message) || "未知错误") }] }
    }
    frame.contentWindow.postMessage({ jsonrpc: "2.0", method: "ui/notifications/tool-result", params }, "*")
    return
  }
  if (msg.method === "tools/call") {
    const p = msg.params || {}
    try {
      reply(await callTool(p.name, p.arguments || {}))
    } catch (error) {
      replyError(msg.id, (error && error.message) || "工具调用失败。")
    }
    return
  }
  if (msg.id !== undefined) reply({})
})
</script>
</body>
</html>`
}

export function createRuntime(config = {}) {
  const configuredPort = Number.isInteger(config.port) && config.port > 0 && config.port < 65536 ? config.port : defaultPort
  const mcp = new McpBridge()
  let server = null
  let actualPort = configuredPort
  let appHtml = ""
  let htmlPromise = null
  let disposed = false

  const loadHtml = () => {
    if (!htmlPromise) {
      htmlPromise = (async () => {
        const script = (await readFile(path.join(here, "app.js"), "utf8")).replaceAll("</script", "<\\/script")
        appHtml = (await readFile(path.join(here, "app.html"), "utf8")).replace("/* APP_SCRIPT */", () => script)
      })()
    }
    return htmlPromise
  }

  const sendJson = (res, status, value) => {
    const body = JSON.stringify(value)
    res.writeHead(status, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
    })
    res.end(body)
  }

  const readBody = req => new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on("data", chunk => {
      total += chunk.length
      if (total > maxBodyBytes) { reject(Object.assign(new Error("请求体过大。"), { status: 413 })); req.destroy(); return }
      chunks.push(chunk)
    })
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")))
    req.on("error", reject)
  })

  const handler = async (req, res) => {
    const url = new URL(req.url || "/", "http://127.0.0.1")
    const pathname = url.pathname
    if (req.method === "GET" && pathname === "/api/ping") {
      sendJson(res, 200, { ok: true, app: "code-window", version, port: actualPort })
      return
    }
    if (req.method === "OPTIONS" && pathname === "/api/ping") {
      res.writeHead(204, {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET, OPTIONS",
        "access-control-allow-headers": "content-type",
      })
      res.end()
      return
    }
    if (req.method === "POST" && pathname === "/api/tool") {
      try {
        const raw = await readBody(req)
        const payload = JSON.parse(raw || "{}")
        if (!payload || typeof payload.name !== "string" || payload.name.length === 0) {
          sendJson(res, 400, { isError: true, content: [{ type: "text", text: "缺少工具名称。" }] })
          return
        }
        const args = payload.arguments && typeof payload.arguments === "object" && !Array.isArray(payload.arguments) ? payload.arguments : {}
        const result = await mcp.callTool(payload.name, args, payload.name === "pick_folder" ? 15 * 60 * 1000 : 120000)
        sendJson(res, 200, result ?? {})
      } catch (error) {
        sendJson(res, error?.status || 500, { isError: true, content: [{ type: "text", text: error?.message || "工具调用失败。" }] })
      }
      return
    }
    if (req.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" })
      res.end(bridgeHtml())
      return
    }
    if (req.method === "GET" && pathname === "/app.html") {
      try {
        await loadHtml()
        res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" })
        res.end(appHtml)
      } catch (error) {
        res.writeHead(500, { "content-type": "text/plain; charset=utf-8" })
        res.end("无法加载编程窗口页面：" + (error?.message || error))
      }
      return
    }
    if (pathname === "/favicon.ico") { res.writeHead(204); res.end(); return }
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" })
    res.end("Not found")
  }

  const listen = port => new Promise((resolve, reject) => {
    const next = http.createServer((req, res) => {
      handler(req, res).catch(error => {
        if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain; charset=utf-8" })
        try { res.end("Internal error: " + (error?.message || error)) } catch {}
      })
    })
    const onError = error => { next.removeListener("listening", onListening); reject(error) }
    const onListening = () => { next.removeListener("error", onError); resolve(next) }
    next.once("error", onError)
    next.once("listening", onListening)
    next.listen(port, "127.0.0.1")
  })

  const start = async () => {
    await loadHtml()
    let lastError = null
    for (let offset = 0; offset < portTries; offset++) {
      const candidate = configuredPort + offset
      if (candidate > 65535) break
      try {
        server = await listen(candidate)
        actualPort = candidate
        if (offset > 0) console.warn(`[code-window-dsh] 端口 ${configuredPort} 被占用，已改用 ${candidate}`)
        console.log(`[code-window-dsh] 编程窗口服务已启动：http://127.0.0.1:${actualPort}/`)
        mcp.ensure()
        return actualPort
      } catch (error) {
        lastError = error
        if (error?.code !== "EADDRINUSE") break
      }
    }
    throw new Error(`无法启动编程窗口本地服务：${lastError?.message || "端口不可用"}`)
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    mcp.dispose()
    if (server) {
      try { server.close() } catch {}
      try { server.closeAllConnections?.() } catch {}
      server = null
    }
  }

  return { start, dispose, get port() { return actualPort } }
}

export function apply(ctx, config = {}) {
  const runtime = createRuntime(config || {})
  runtime.start().catch(error => {
    console.error(`[code-window-dsh] 启动失败：${error?.message || error}`)
  })
  if (ctx && typeof ctx.effect === "function") {
    ctx.effect(() => () => runtime.dispose())
  }
  return runtime
}
