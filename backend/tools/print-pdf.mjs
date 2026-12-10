// Prints an HTML file to PDF with headless Chromium (Brave or Chrome):  node print-pdf.mjs in.html out.pdf
import { spawn } from 'node:child_process'; import fs from 'node:fs'
const [, , src, out] = process.argv
const p = spawn(process.env.BROWSER || '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser', ['--headless=new', '--disable-gpu', '--remote-debugging-port=9780', '--user-data-dir=/tmp/bq' + Date.now(), 'about:blank'], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 2500))
const tabs = await (await fetch('http://localhost:9780/json')).json()
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
let id = 0; const pend = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) pend[m.id](m.result) }
const send = (method, params = {}) => new Promise((r) => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })) })
await send('Page.enable'); await send('Page.navigate', { url: 'file://' + fs.realpathSync(src) }); await new Promise((r) => setTimeout(r, 6000))
const r = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false })
fs.writeFileSync(out, Buffer.from(r.data, 'base64')); p.kill(); process.exit(0)
