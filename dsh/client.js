/* dsh-code-window client bundle: adds a "编程窗口" sidebar panel whose main
   view embeds the local code-window page. */
window.__ModuleLoader__.load({
  id: "dsh-code-window",
  meta() {
    return {
      stylesheets: {
        "code-window.css": {
          text: () => `
.cw-page { display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 0; background: #1e1e1e; color: #d8dadd; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif; }
.cw-page-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 34px; padding: 0 8px 0 12px; background: #25272a; border-bottom: 1px solid #3a3d41; }
.cw-page-title { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600; color: #e6e8ea; white-space: nowrap; }
.cw-page-actions { display: inline-flex; align-items: center; gap: 6px; }
.cw-page-btn { height: 24px; padding: 0 9px; border: 1px solid #4a4d52; border-radius: 6px; background: #303338; color: #d8dadd; font: inherit; font-size: 12px; cursor: pointer; white-space: nowrap; }
.cw-page-btn:hover { background: #3c4046; }
.cw-page-btn:disabled { opacity: .5; cursor: default; }
.cw-page-frame { flex: 1; width: 100%; min-height: 0; border: 0; background: #1e1e1e; }
.cw-page-status { flex: 1; display: flex; align-items: center; justify-content: center; padding: 24px; color: #9aa0a6; font-size: 13px; text-align: center; }
.cw-nav-icon { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; }
`,
        },
      },
    }
  },
  factory(require) {
    const React = require("react")
    const h = React.createElement
    const PANEL_ID = "code-window"
    const PORTS = Array.from({ length: 12 }, (_, index) => 39173 + index)

    async function findUrl() {
      for (const port of PORTS) {
        try {
          const res = await fetch(`http://127.0.0.1:${port}/api/ping`, { cache: "no-store" })
          if (!res.ok) continue
          const data = await res.json()
          if (data && data.app === "code-window") return `http://127.0.0.1:${port}/`
        } catch {}
      }
      return null
    }

    function openInNewWindow(url) {
      const win = window.open("", "_blank")
      if (win && !win.closed) {
        try { win.opener = null } catch {}
        win.location.href = url
        return true
      }
      return Boolean(window.open(url, "_blank", "noopener,noreferrer"))
    }

    function CodeIcon({ size = 15 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" },
        h("path", { d: "M5.5 4 2 8l3.5 4M10.5 4 14 8l-3.5 4", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }))
    }

    function NavIcon({ size = 16 }) {
      return h("span", { className: "cw-nav-icon", style: { width: size, height: size } }, h(CodeIcon, { size }))
    }

    function CodeWindowPage() {
      const [url, setUrl] = React.useState("")
      const [failed, setFailed] = React.useState(false)
      const [reloadKey, setReloadKey] = React.useState(0)
      const connect = React.useCallback(() => {
        let alive = true
        setFailed(false)
        findUrl().then(found => {
          if (!alive) return
          if (found) { setUrl(found); setReloadKey(k => k + 1) }
          else setFailed(true)
        })
        return () => { alive = false }
      }, [])
      React.useEffect(() => connect(), [connect])
      return h("div", { className: "cw-page" },
        h("div", { className: "cw-page-head" },
          h("div", { className: "cw-page-title" }, h(CodeIcon), h("span", null, "编程窗口")),
          h("div", { className: "cw-page-actions" },
            h("button", { type: "button", className: "cw-page-btn", disabled: !url, onClick: () => { if (url) setReloadKey(k => k + 1) } }, "刷新"),
            h("button", {
              type: "button",
              className: "cw-page-btn",
              disabled: !url,
              onClick: () => { if (url) openInNewWindow(url) },
            }, "新窗口打开"))),
        url
          ? h("iframe", { key: reloadKey, className: "cw-page-frame", src: url, title: "编程窗口" })
          : h("div", { className: "cw-page-status" },
            failed
              ? h("div", null,
                h("div", null, "未找到编程窗口本地服务，请确认 dsh-code-window 插件已启用。"),
                h("div", { style: { marginTop: "10px" } },
                  h("button", { type: "button", className: "cw-page-btn", onClick: () => connect() }, "重试")))
              : "正在连接编程窗口服务…"))
    }

    return {
      inject: ["slots"],
      apply(ctx) {
        ctx.slots.inject("main", () => ctx.slots.register({
          name: "main",
          key: PANEL_ID,
        }, CodeWindowPage))

        ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
          name: "sidebar.panellist",
          id: PANEL_ID,
          order: 30,
          label: () => "编程窗口",
        }, NavIcon))
      },
    }
  },
})
