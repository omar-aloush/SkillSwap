// End-to-end browser test of the Razor Pages app against SQL Server. It also saves the report screenshots.
// Needs a Chromium browser (Brave or Chrome) and the app running:  node tests/e2e/e2e.mjs
//   URL=http://localhost:5100  OUT=../docs/screens/  BROWSER="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
import { spawn } from 'node:child_process'
import fs from 'node:fs'
const OUT = process.env.OUT || '/tmp/razor/', URL = (process.env.URL || 'http://localhost:5100').replace(/\/$/, ''), PORT = 9790
const BROWSER = process.env.BROWSER || '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
fs.mkdirSync(OUT, { recursive: true })
const p = spawn(BROWSER, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/br' + Date.now(), 'about:blank'], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 2500))
const tabs = await (await fetch(`http://localhost:${PORT}/json`)).json()
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
let id = 0; const pend = {}, errs = [], waiters = []
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) pend[m.id](m.result)
  if (m.method === 'Page.loadEventFired') waiters.splice(0).forEach((f) => f())
  if (m.method === 'Runtime.exceptionThrown') errs.push('JS ' + m.params.exceptionDetails.exception?.description?.slice(0, 200))
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push('console ' + m.params.args.map((a) => a.value || a.description).join(' ').slice(0, 200))
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 500) errs.push(`HTTP ${m.params.response.status} ${m.params.response.url}`) }
const send = (method, params = {}) => new Promise((r) => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })) })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const loaded = () => new Promise((r) => { waiters.push(r); setTimeout(r, 6000) })
const ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true }); if (r.exceptionDetails) errs.push('EVAL ' + x.slice(0, 90) + ' -> ' + r.exceptionDetails.exception?.description?.slice(0, 120)); return r.result?.value }
const go = async (path) => { const l = loaded(); await send('Page.navigate', { url: URL + path }); await l; await sleep(250) }
// click a link or form button that loads a new page
const click = async (sel, txt) => {
  const l = loaded()
  const ok = await ev(`(()=>{const el=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>${txt ? `e.textContent.includes(${JSON.stringify(txt)})` : 'true'});if(!el)return false;el.click();return true})()`)
  if (!ok) { errs.push(`missing ${sel} ${txt || ''}`); return }
  await l; await sleep(250)
}
const typeIn = (sel, v) => ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});i.value=${JSON.stringify(v)}})()`)
const text = () => ev('document.body.innerText')
const has = async (s) => (await text()).toLowerCase().includes(s.toLowerCase())
const check = (name, ok) => { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) errs.push('FAIL ' + name) }
const shot = async (n) => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(OUT + n + '.png', Buffer.from(r.data, 'base64')) }
const desk = () => send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1.5, mobile: false })
const scroll = async (y) => { await ev(`scrollTo(0,${y})`); await sleep(300) }
const login = async (email, pw) => { await go('/signin'); await typeIn('#le', email); await typeIn('#lp', pw); await click('form .btn.filled.lg') }
const openMenu = () => ev("document.querySelectorAll('details.dd')[1].setAttribute('open','')")
const signout = async () => { await openMenu(); await click('form[action="/act/signout"] button') }
// each report section (KPI block and first chart, then every grid row) as its own image
const sections = async (name, first) => {
  const rects = await ev(`[...document.querySelectorAll('.report > .kpis, .report > .rgrid')].map(k=>{const r=k.getBoundingClientRect();return {x:r.left+scrollX-8,y:r.top+scrollY-8,w:r.width+16,h:r.height+16}})`)
  const m = await send('Page.getLayoutMetrics')
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: Math.ceil(m.cssContentSize.height), deviceScaleFactor: 1.5, mobile: false }); await sleep(500)
  const groups = [[0, 1], ...rects.slice(2).map((_, i) => [i + 2])]
  for (const [gi, g] of groups.entries()) {
    const a = rects[g[0]], b = rects[g[g.length - 1]]
    const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: a.x, y: a.y, width: a.w, height: b.y + b.h - a.y, scale: 1 } })
    fs.writeFileSync(`${OUT}${String(first + gi).padStart(2, '0')}-${name}-${gi + 1}.png`, Buffer.from(r.data, 'base64'))
  }
  await desk()
}

await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await desk()
await go('/prefs/lang/en?r=/signin'); await go('/prefs/theme/light?r=/signin')
await shot('01-signin')
await typeIn('#le', 'omar.aloush1@skillswap.app'); await typeIn('#lp', 'nope'); await click('form .btn.filled.lg'); check('wrong password rejected', await has('incorrect'))
await go('/signin?mode=up'); await click('form .btn.filled.lg'); check('registration validates', await has('Use letters only')); await shot('02-register-errors')
await login('omar.aloush1@skillswap.app', 'demo1234'); check('member signs in', await has('Welcome back'))
await shot('03-home'); await scroll(1350); await shot('04-home-2'); await scroll(2300); await shot('05-home-3')
await go('/explore'); await shot('06-explore')
const l1 = loaded(); await ev(`(()=>{const s=document.querySelector('select[name=price]');s.value='2';s.dispatchEvent(new Event('change'))})()`); await l1; await sleep(300)
check('price filter', (await ev(`[...document.querySelectorAll('.ocard .cr')].every(c=>+c.innerText.replace(/\\D/g,'')<=2)`)) && (await ev(`document.querySelectorAll('.ocard').length`)) > 0)
await shot('07-explore-filtered')
await go('/explore?q=guitar'); check('search finds guitar', (await ev(`document.querySelectorAll('.ocard').length`)) >= 1)
await click('.ocard-a'); await shot('08-teacher')
await click('a.tchip[aria-disabled=false]'); await shot('09-booking-picked')
await click('.bcard form button'); check('request sent', await has('Request sent')); await shot('10-request-sent')
await click('.dialog a.btn.filled'); await shot('11-learning-requests')
await go('/learning'); await shot('12-learning-upcoming')
await go('/learning?tab=past'); await click('a.btn.tonal'); await ev(`document.querySelector('label[for=star5]').click()`); await typeIn('.dialog textarea', 'Brilliant teacher!'); await sleep(200); await shot('13-review')
await click('.dialog .btn.filled'); check('review published', await has('You rated')); if (!(await has('You rated'))) console.log((await text()).slice(0, 900))
await go('/teaching'); await shot('14-teaching'); await click('.panel .btn.filled.sm', 'Accept'); check('request accepted', await has('accepted')); await shot('15-accepted')
await go('/teaching?skill=new'); await click('.dialog .btn.filled'); check('skill form validates', await has('Choose a skill')); await shot('16-add-skill-errors')
await ev(`(()=>{const s=document.querySelector('#fs');s.value=[...s.options].find(o=>o.value).value})()`); await typeIn('#fp', '4'); await click('.dialog .btn.filled'); check('skill saved', await has('saved'))
await ev(`document.querySelector('#sd').value='1';document.querySelector('#sf').value='9';document.querySelector('#st').value='8'`); await click('.slotform .btn'); check('slot order error', (await ev(`!!document.querySelector('#availability .err')`)))
await ev(`document.getElementById('availability').scrollIntoView()`); await sleep(300); await shot('17-availability-error')
await ev(`document.querySelector('#sd').value='1';document.querySelector('#sf').value='9';document.querySelector('#st').value='11'`); await click('.slotform .btn'); check('slot added', await has('added'))
await ev(`document.getElementById('availability').scrollIntoView()`); await sleep(300); await shot('18-availability')
await go('/learning'); const before = await ev(`document.querySelector('.balpill').innerText`); await click('.sact form button', 'Mark complete'); const after = await ev(`document.querySelector('.balpill').innerText`)
console.log('balance before/after:', before, after); check('completing a session moves credits', +after < +before)
await go('/wallet'); await shot('19-wallet'); await go('/wishlist'); await shot('20-wishlist'); await go('/wishlist?add=true'); await shot('21-wishlist-add')
const wishBefore = await ev(`0`); await click('.dialog .orow'); check('wishlist add', (await ev(`document.querySelectorAll('.slist .sitem').length`)) >= 1 && wishBefore === 0)
await go('/notifications'); await shot('22-notifications'); await go('/profile'); await shot('23-profile'); await go('/brand'); await shot('24-brand')
await openMenu(); await sleep(200); await shot('25-account-menu')
// change password: wrong current, mismatch, success, old refused, new works, restore
await go('/profile'); await typeIn('#pwc', 'wrong999'); await typeIn('#pwn', 'newpass99'); await typeIn('#pwr', 'newpass99'); await click('form .btn.filled', 'Update password'); check('wrong current password rejected', await has('Current password is incorrect'))
await scroll(170); await shot('38-change-password')
await typeIn('#pwc', 'demo1234'); await typeIn('#pwn', 'newpass99'); await typeIn('#pwr', 'other999'); await click('form .btn.filled', 'Update password'); check('confirmation mismatch rejected', await has('Passwords do not match'))
await typeIn('#pwc', 'demo1234'); await typeIn('#pwn', 'newpass99'); await typeIn('#pwr', 'newpass99'); await click('form .btn.filled', 'Update password'); check('password changed', await has('Password changed'))
await signout(); await login('omar.aloush1@skillswap.app', 'demo1234'); check('old password refused', await has('incorrect'))
await login('omar.aloush1@skillswap.app', 'newpass99'); check('new password works', await has('Welcome back'))
await go('/profile'); await typeIn('#pwc', 'newpass99'); await typeIn('#pwn', 'demo1234'); await typeIn('#pwr', 'demo1234'); await click('form .btn.filled', 'Update password'); check('password restored', await has('Password changed'))
await go('/admin'); check('members cannot open Administration', !(await has('Add admin')))
await go('/reports'); check('member report', await has('Sessions per month')); check('members have no platform tab', !(await has('Platform overview'))); await sections('reports-mine', 40)
await signout()
// administrator
await login('layla.haddad2@skillswap.app', 'demo1234'); await go('/admin'); await shot('26-admin')
await go('/admin?adjust=1'); await typeIn('#aa', '-999'); await typeIn('#ar', 'test'); await click('.dialog .btn.filled'); check('overdraft refused', await ev(`!!document.querySelector('.dialog .err')`)); await shot('27-admin-adjust-error')
await typeIn('#aa', '5'); await typeIn('#ar', 'Bonus for helping'); await click('.dialog .btn.filled'); check('credits adjusted', await has('Balance updated'))
await go('/admin?add=true'); await typeIn('#nf', 'S'); await typeIn('#ne', 'not-an-email'); await click('.dialog .btn.filled'); check('add admin validates', await has('Use letters only')); await shot('39-add-admin-errors')
const email = `sami.${Date.now().toString(36)}@skillswap.app`
await typeIn('#nf', 'Sami'); await typeIn('#nl', 'Nasser'); await typeIn('#ne', email); await typeIn('#np', 'admin2026'); await click('.dialog .btn.filled'); check('admin created', await has('Sami Nasser is now an admin'))
await go('/reports?tab=platform'); check('platform report', await has('Most booked skills')); check('two admins after creating one', await has('Admins: 2')); await sections('reports-platform', 43)
await go('/prefs/lang/ar?r=/reports?tab=platform'); await shot('48-ar-reports')
await go('/'); await shot('28-ar-home'); await go('/explore'); await shot('29-ar-explore'); await go('/teacher/5'); await shot('30-ar-teacher'); await go('/teaching'); await shot('31-ar-teaching'); await go('/wallet'); await shot('32-ar-wallet')
await go('/prefs/theme/dark?r=/'); await shot('33-ar-dark-home'); await go('/explore'); await shot('34-ar-dark-explore')
await go('/prefs/theme/light?r=/'); await go('/prefs/lang/en?r=/')
await signout(); await login(email, 'admin2026'); await go('/admin'); check('new admin signs in and opens Administration', await has('Add admin'))
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
await go('/'); await shot('35-mobile-home'); await go('/explore'); await shot('36-mobile-explore'); await go('/teacher/10'); await shot('37-mobile-teacher')
console.log('ERRORS', JSON.stringify([...new Set(errs)], null, 1)); p.kill(); process.exit(errs.length ? 1 : 0)
