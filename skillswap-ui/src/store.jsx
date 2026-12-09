import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { buildSeed, SK, CATS, LV, TZ } from './data/seed'
import { TR, PL } from './i18n'
import { REMOTE, api as http, token, toClient, codeMsg } from './api'
import { COUNTRIES } from './data/seed'
import { memberReport, adminReport, memberFromApi, adminFromApi } from './reports'

const KEY = 'skillswap-v3'
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
const H = 36e5, DAY = 864e5
// Demo-only password hashing (FNV-1a). A real backend must use bcrypt or argon2.
export const hashPw = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return (h >>> 0).toString(16) }
const prefs = () => ({ lang: localStorage.ss_lang || 'en', theme: localStorage.ss_theme || 'light' })
const fresh = () => ({ ...buildSeed(), me: null, ...prefs(), pw: {} })
// API mode starts empty and loads everything from GET /api/bootstrap after sign-in
const blank = () => ({ users: [], offers: [], avail: [], wanted: [], reqs: [], sessions: [], reviews: [], ledger: [], notifs: [], saved: JSON.parse(localStorage.ss_saved || '[]'), me: null, ...prefs(), pw: {}, loading: !!token.get() })
const nextId = (a) => a.reduce((m, x) => Math.max(m, x.id), 0) + 1
const overlap = (a, b, c, d) => a < d && b > c
const TZ_OF = (f) => f.tz || TZ[+f.country]

export function StoreProvider({ children }) {
  const [s, setS] = useState(() => { if (REMOTE) return blank(); try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.users) return v } catch {} return fresh() })
  const [ui, setUi] = useState({ snack: null, dlg: null })
  const timer = useRef()
  useEffect(() => { if (REMOTE) localStorage.ss_saved = JSON.stringify(s.saved); else localStorage.setItem(KEY, JSON.stringify(s)) }, [s])
  const refresh = useCallback(async () => {
    try { const d = toClient(await http('GET', '/api/bootstrap')); setS((p) => ({ ...p, ...d, loading: false })) }
    catch (e) { if (e.status === 401) token.clear(); setS((p) => ({ ...p, me: e.status === 401 ? null : p.me, loading: false })); throw e }
  }, [])
  useEffect(() => { if (REMOTE && token.get()) refresh().catch(() => {}) }, [refresh])
  useEffect(() => { const h = document.documentElement; h.lang = s.lang; h.dir = s.lang === 'ar' ? 'rtl' : 'ltr'; h.dataset.theme = s.theme; localStorage.ss_lang = s.lang; localStorage.ss_theme = s.theme }, [s.lang, s.theme])

  const snack = useCallback((msg, undo) => { clearTimeout(timer.current); setUi((u) => ({ ...u, snack: { msg, undo, k: Math.random() } })); timer.current = setTimeout(() => setUi((u) => ({ ...u, snack: null })), 5000) }, [])
  const dialog = useCallback((d) => setUi((u) => ({ ...u, dlg: d })), [])

  const api = useMemo(() => {
    const ar = s.lang === 'ar', loc = ar ? 'ar-u-nu-latn' : 'en'
    const t = (k, v = {}) => { let x = (TR[k] || [k, k])[ar ? 1 : 0]; for (const n in v) x = x.split(`{${n}}`).join(v[n]); return x }
    const nf = (n) => new Intl.NumberFormat(loc).format(n)
    const pl = (n, k) => { const [e, a] = PL[k]; if (!ar) return `${nf(n)} ${n === 1 ? e[0] : e[1]}`; if (n === 1) return a[0]; if (n === 2) return a[1]; const m = n % 100; return `${nf(n)} ${m >= 3 && m <= 10 ? a[2] : a[3]}` }
    const L = (o) => (o ? o[s.lang] ?? o.en : '')
    const fD = (d, o) => new Intl.DateTimeFormat(loc, o).format(new Date(d))
    const tm = (d) => fD(d, { hour: 'numeric', minute: '2-digit' })
    const dLong = (d) => fD(d, { weekday: 'long', month: 'long', day: 'numeric' })
    const ago = (d) => new Intl.RelativeTimeFormat(loc, { numeric: 'auto' }).format(Math.round((d - Date.now()) / DAY), 'day')
    const exp = (y) => (ar ? `خبرة ${pl(y, 'years')}` : `${pl(y, 'years')} of experience`)
    const user = (id) => s.users.find((u) => u.id === id)
    const offer = (id) => s.offers.find((o) => o.id === id)
    const me = user(s.me)
    const rating = (uid) => { const r = s.reviews.filter((v) => v.to === uid); return { avg: r.length ? r.reduce((a, b) => a + b.stars, 0) / r.length : 0, n: r.length } }
    const taught = (uid) => s.reqs.filter((r) => r.to === uid && r.status === 'Completed').length
    const busyAt = (tid, a, b, ignore) => s.reqs.some((r) => r.to === tid && r.id !== ignore && ['Accepted', 'Completed'].includes(r.status) && overlap(r.start, r.end, a, b))
    const mineAt = (tid, a) => s.reqs.some((r) => r.from === s.me && r.to === tid && r.status === 'Pending' && r.start === a)
    const freeSlots = (tid, day) => { const now = Date.now()
      return s.avail.filter((a) => a.user === tid && a.day === day.getDay()).map((a) => { const st = new Date(day); st.setHours(a.start, 0, 0, 0); const start = +st, end = start + a.len * H
        if (start <= now) return null; const mine = mineAt(tid, start); return { key: `${a.id}|${start}`, slot: a.id, start, end, busy: mine || busyAt(tid, start, end), mine } }).filter(Boolean) }
    const sessionsOf = (role) => s.sessions.map((x) => ({ s: x, r: s.reqs.find((r) => r.id === x.req) })).filter(({ r }) => r && (role === 'learn' ? r.from === s.me : r.to === s.me))
    const incoming = () => s.reqs.filter((r) => r.to === s.me && r.status === 'Pending')
    const balanceOf = (uid) => s.ledger.filter((x) => x.user === uid).reduce((a, x) => a + (x.type === 'Debit' || (x.type === 'AdminAdjustment' && x.dir < 0) ? -x.amt : x.amt), 0)
    const notifs = () => s.notifs.filter((n) => n.user === s.me)
    const notifText = (n) => { const r = n.req && s.reqs.find((x) => x.id === n.req), v = n.review && s.reviews.find((x) => x.id === n.review)
      if (n.type === 'request') return t('n_req', { name: L(user(r.from).name).split(' ')[0], skill: L(SK[offer(r.offer).skill].name) })
      if (n.type === 'accepted') return t('n_acc', { name: L(user(r.to).name).split(' ')[0], skill: L(SK[offer(r.offer).skill].name) })
      if (n.type === 'declined') return t('n_dec', { name: L(user(r.to).name).split(' ')[0], skill: L(SK[offer(r.offer).skill].name) })
      if (n.type === 'review') return t('n_review', { name: L(user(v.from).name).split(' ')[0], n: nf(v.stars) })
      if (n.type === 'admin') return t('n_admin'); if (n.type === 'password') return t('n_password'); return t('n_done') }

    // ---- mutations: each takes a snapshot so the snackbar can undo it ----
    const commit = (fn, msg, undoable = true) => { const prev = s, next = fn(structuredClone(s)); setS(next); if (msg) snack(msg, undoable ? () => setS(prev) : null) }
    const notify = (d, user, type, extra) => d.notifs.unshift({ id: nextId(d.notifs), user, type, date: Date.now(), read: false, ...extra })
    const ok = (msg) => ({ ok: true, msg }), fail = (msg) => ({ ok: false, msg })
    // API mode: call the C# backend, reload the data, report the translated error code if it fails
    const R = async (call, msg) => {
      try { const out = await call(); await refresh(); if (msg) snack(msg); return { ok: true, id: out?.id } }
      catch (e) { const m = codeMsg(e.code === 'not_enough' ? 'not_enough_api' : e.code, t); if (!e.field) snack(m); return { ok: false, msg: m, e: e.field ? { [e.field]: m } : {} } }
    }
    const remote = REMOTE ? {
      login: async (email, pw) => { try { const r = await http('POST', '/api/auth/login', { email, password: pw }); token.set(r.token); setS((p) => ({ ...p, loading: true })); await refresh(); return ok() } catch (e) { return fail(codeMsg(e.code, t)) } },
      loginAs: (id) => remote.login(s.users.find((u) => u.id === id)?.email || '', 'demo1234'),
      logout: () => { token.clear(); setS(blank()) },
      register: async (f) => { try { const r = await http('POST', '/api/auth/register', { firstName: f.first, lastName: f.last, email: f.email, password: f.password, country: COUNTRIES[+f.country].en, timeZone: f.tz, bio: f.bio }); token.set(r.token); await refresh(); return ok() }
        catch (e) { return { ok: false, msg: codeMsg(e.code, t), e: { [e.field === 'first' || e.field === 'last' ? e.field : e.field || 'email']: codeMsg(e.code, t) } } } },
      updateProfile: (f) => R(() => http('PUT', '/api/profile', { firstName: f.first, lastName: f.last, country: COUNTRIES[+f.country].en, timeZone: f.tz, bio: f.bio }), t('profile_saved')),
      addWanted: (skill) => R(() => http('POST', `/api/wishlist/${skill + 1}`), t('wish_added')),
      removeWanted: (skill) => R(() => http('DELETE', `/api/wishlist/${skill + 1}`), t('wish_removed')),
      moveWanted: (skill, dir) => R(() => http('POST', `/api/wishlist/${skill + 1}/move`, { direction: dir })),
      saveOffer: (id, f) => { const price = Number(f.price), years = Number(f.years), e = {}
        if (id == null && f.skill === '') e.skill = t('err_skill'); if (!Number.isInteger(price) || price < 1 || price > 20) e.price = t('err_price'); if (!Number.isInteger(years) || years < 0 || years > 60) e.years = t('err_years')
        if (Object.keys(e).length) return { ok: false, e }
        const body = { skillId: f.skill === '' ? null : +f.skill + 1, level: f.level, price, years, evidence: f.evidence }
        return R(() => (id == null ? http('POST', '/api/offers', body) : http('PUT', `/api/offers/${id + 1}`, body)), t('skill_saved')) },
      removeOffer: (id) => R(() => http('DELETE', `/api/offers/${id + 1}`), t('removed', { s: L(SK[offer(id).skill].name) })),
      addSlot: (day, start, end) => R(() => http('POST', '/api/availability', { day, start, end }), t('slot_added')),
      removeSlot: (id) => R(() => http('DELETE', `/api/availability/${id + 1}`), t('slot_removed')),
      sendRequest: (offerId, key) => { const [slot, start] = key.split('|').map(Number); return R(() => http('POST', '/api/requests', { offerId: offerId + 1, slotId: slot + 1, start: new Date(start).toISOString() })) },
      respond: (id, accept) => R(() => http('POST', `/api/requests/${id}/respond`, { accept }), accept ? t('accepted_snack') : t('declined_snack')),
      cancelRequest: (id) => R(() => http('POST', `/api/requests/${id}/cancel`), t('req_cancelled')),
      complete: (id) => R(() => http('POST', `/api/requests/${id}/complete`), t('completed_snack', { n: pl(s.reqs.find((x) => x.id === id)?.credits || 0, 'credits') })),
      review: (id, stars, txt) => R(() => http('POST', `/api/requests/${id}/review`, { stars, text: txt }), t('published')),
      markRead: (id) => R(() => http('POST', '/api/notifications/read', { id: id ?? null })),
      adjust: (uid, amount, reason) => { const n = Number(amount); if (!Number.isInteger(n) || n === 0) return fail(t('err_amount')); if (!reason.trim()) return fail(t('err_reason'))
        return R(() => http('POST', `/api/admin/users/${uid + 1}/adjust`, { amount: n, reason }), t('adjusted')) },
      reset: () => refresh().then(() => snack(t('reset_done'))),
      changePassword: (current, next) => R(() => http('PUT', '/api/account/password', { current, next }), t('pw_changed')),
      createAdmin: (f) => R(() => http('POST', '/api/admin/users', { firstName: f.first, lastName: f.last, email: f.email, password: f.password, country: COUNTRIES[+f.country].en, timeZone: TZ_OF(f) }), t('admin_created', { name: `${f.first} ${f.last}` })),
      memberReport: () => http('GET', '/api/reports/me').then(memberFromApi),
      adminReport: () => http('GET', '/api/reports/admin').then(adminFromApi),
    } : {}
    return {
      ...s, ...ui, t, pl, L, nf, fD, tm, dLong, ago, exp, user, offer, me, rating, taught, freeSlots, busyAt, sessionsOf, incoming, notifs, notifText, balanceOf, toast: snack, openDialog: dialog, hideSnack: () => setUi((u) => ({ ...u, snack: null })), SK, CATS, LV,
      setLang: (lang) => setS((p) => ({ ...p, lang })), toggleTheme: () => setS((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' })),
      reset: () => { setS({ ...fresh(), lang: s.lang, theme: s.theme }); snack(t('reset_done')) },
      login(email, pw) { const u = s.users.find((x) => x.email === email.trim().toLowerCase()); if (!u) return fail(t('err_login'))
        const stored = s.pw[u.id]; if (stored ? stored !== hashPw(pw) : pw !== 'demo1234') return fail(t('err_login')); setS((p) => ({ ...p, me: u.id })); return ok() },
      loginAs: (id) => setS((p) => ({ ...p, me: id })), logout: () => setS((p) => ({ ...p, me: null })),
      register(f) { const id = nextId(s.users), c = +f.country
        setS((p) => { const d = structuredClone(p)
          d.users.push({ id, name: { en: `${f.first} ${f.last}`, ar: `${f.first} ${f.last}` }, email: f.email.trim().toLowerCase(), c, tz: f.tz, langs: [0, 1], since: new Date().getFullYear(), role: 'Member', head: { en: f.bio || '', ar: f.bio || '' }, bal: 30 })
          d.ledger.push({ id: nextId(d.ledger), user: id, type: 'Bonus', amt: 30, session: null, date: Date.now() }); d.pw[id] = hashPw(f.password); d.me = id; return d }) },
      updateProfile: (f) => commit((d) => { const u = d.users.find((x) => x.id === d.me); u.name = { en: `${f.first} ${f.last}`, ar: f.nameAr || `${f.first} ${f.last}` }; u.c = +f.country; u.tz = f.tz; u.head = { en: f.bio, ar: f.bio }; return d }, t('profile_saved'), false),
      toggleSaved: (id) => commit((d) => { d.saved = d.saved.includes(id) ? d.saved.filter((x) => x !== id) : [...d.saved, id]; return d }, s.saved.includes(id) ? t('unsaved_snack') : t('saved_snack')),
      addWanted: (skill) => commit((d) => { d.wanted.push({ user: d.me, skill, priority: d.wanted.filter((w) => w.user === d.me).length + 1 }); return d }, t('wish_added')),
      removeWanted: (skill) => commit((d) => { d.wanted = d.wanted.filter((w) => !(w.user === d.me && w.skill === skill)); d.wanted.filter((w) => w.user === d.me).sort((a, b) => a.priority - b.priority).forEach((w, i) => { w.priority = i + 1 }); return d }, t('wish_removed')),
      moveWanted: (skill, dir) => commit((d) => { const mine = d.wanted.filter((w) => w.user === d.me).sort((a, b) => a.priority - b.priority), i = mine.findIndex((w) => w.skill === skill), j = i + dir
        if (j >= 0 && j < mine.length) [mine[i].priority, mine[j].priority] = [mine[j].priority, mine[i].priority]; return d }),
      saveOffer(id, f) { const price = Number(f.price), years = Number(f.years), e = {}
        if (id == null && f.skill === '') e.skill = t('err_skill'); if (!Number.isInteger(price) || price < 1 || price > 20) e.price = t('err_price'); if (!Number.isInteger(years) || years < 0 || years > 60) e.years = t('err_years')
        if (Object.keys(e).length) return { ok: false, e }
        commit((d) => { if (id != null) Object.assign(d.offers.find((o) => o.id === id), { level: f.level, price, years, evidence: f.evidence })
          else d.offers.push({ id: nextId(d.offers), user: d.me, skill: +f.skill, level: f.level, price, years, evidence: f.evidence || '' }); return d }, t('skill_saved'), false); return ok() },
      removeOffer(id) { if (s.reqs.some((r) => r.offer === id)) { snack(t('in_use')); return }
        commit((d) => { d.offers = d.offers.filter((o) => o.id !== id); return d }, t('removed', { s: L(SK[offer(id).skill].name) })) },
      addSlot(day, start, end) { if (end <= start) return fail(t('err_slot_order'))
        if (s.avail.some((a) => a.user === s.me && a.day === day && start < a.start + a.len && end > a.start)) return fail(t('err_slot_overlap'))
        commit((d) => { d.avail.push({ id: nextId(d.avail), user: d.me, day, start, len: end - start }); return d }, t('slot_added')); return ok() },
      removeSlot(id) { if (s.reqs.some((r) => r.slot === id && ['Pending', 'Accepted'].includes(r.status))) { snack(t('slot_in_use')); return }
        commit((d) => { d.avail = d.avail.filter((a) => a.id !== id); return d }, t('slot_removed')) },
      // Booking rules from the report: own offer forbidden, slot must belong to the teacher, enough credits, no overlap, price snapshot
      sendRequest(offerId, key) { const o = offer(offerId), [slot, start] = key.split('|').map(Number), a = s.avail.find((x) => x.id === slot), end = start + a.len * H
        if (o.user === s.me) return fail(t('self_book')); if (a.user !== o.user) return fail('slot'); if (me.bal < o.price) return fail(t('not_enough', { n: pl(o.price - me.bal, 'credits') }))
        if (busyAt(o.user, start, end) || mineAt(o.user, start)) return fail(t('booked'))
        const id = nextId(s.reqs); commit((d) => { d.reqs.push({ id, from: d.me, to: o.user, offer: o.id, slot, credits: o.price, status: 'Pending', created: Date.now(), start, end }); notify(d, o.user, 'request', { req: id }); return d }); return { ok: true, id } },
      respond(id, accept) { const r = s.reqs.find((x) => x.id === id); if (accept && busyAt(r.to, r.start, r.end, id)) { snack(t('conflict')); return }
        commit((d) => { const q = d.reqs.find((x) => x.id === id); q.status = accept ? 'Accepted' : 'Declined'
          if (accept) d.sessions.push({ id, req: id, status: 'Scheduled', link: `https://meet.skillswap.app/${Math.random().toString(36).slice(2, 5)}-${Math.random().toString(36).slice(2, 6)}` })
          notify(d, q.from, accept ? 'accepted' : 'declined', { req: id }); return d }, accept ? t('accepted_snack') : t('declined_snack')) },
      cancelRequest: (id) => commit((d) => { d.reqs.find((x) => x.id === id).status = 'Cancelled'; const ss = d.sessions.find((x) => x.req === id); if (ss) ss.status = 'Cancelled'; return d }, t('req_cancelled')),
      complete(sid) { const r = s.reqs.find((x) => x.id === sid), learner = user(r.from); if (learner.bal < r.credits) { snack(t('not_enough', { n: pl(r.credits - learner.bal, 'credits') })); return }
        commit((d) => { const q = d.reqs.find((x) => x.id === sid); q.status = 'Completed'; d.sessions.find((x) => x.id === sid).status = 'Completed'
          d.users.find((u) => u.id === q.from).bal -= q.credits; d.users.find((u) => u.id === q.to).bal += q.credits
          const base = { amt: q.credits, session: sid, date: Date.now() }; d.ledger.push({ ...base, id: nextId(d.ledger), user: q.from, type: 'Debit' }, { ...base, id: nextId(d.ledger) + 1, user: q.to, type: 'Credit' })
          notify(d, q.to, 'done', { req: sid }); return d }, t('completed_snack', { n: pl(r.credits, 'credits') }), false) },
      review(sid, stars, txt) { const r = s.reqs.find((x) => x.id === sid), to = r.from === s.me ? r.to : r.from
        if (s.reviews.some((v) => v.session === sid && v.from === s.me && v.to === to)) return fail(t('already_rated'))
        commit((d) => { const id = nextId(d.reviews); d.reviews.push({ id, session: sid, from: d.me, to, stars, txt: { en: txt, ar: txt }, date: Date.now() }); notify(d, to, 'review', { review: id }); return d }, t('published'), false); return ok() },
      markRead: (id) => setS((p) => ({ ...p, notifs: p.notifs.map((n) => (n.user === p.me && (id == null || n.id === id) ? { ...n, read: true } : n)) })),
      remote: REMOTE,
      memberReport: async () => memberReport(s, s.me),
      adminReport: async () => adminReport(s, SK, CATS),
      changePassword(current, next) { const stored = s.pw[s.me]; if (stored ? stored !== hashPw(current) : current !== 'demo1234') return fail(t('err_pw_current'))
        commit((d) => { d.pw[d.me] = hashPw(next); notify(d, d.me, 'password', {}); return d }, t('pw_changed'), false); return ok() },
      createAdmin(f) { if (me.role !== 'Admin') return fail(t('admins_only')); const id = nextId(s.users), name = `${f.first} ${f.last}`
        commit((d) => { d.users.push({ id, name: { en: name, ar: name }, email: f.email.trim().toLowerCase(), c: +f.country, tz: TZ_OF(f), langs: [0, 1], since: new Date().getFullYear(), role: 'Admin', head: { en: '', ar: '' }, bal: 30 })
          d.ledger.push({ id: nextId(d.ledger), user: id, type: 'Bonus', amt: 30, session: null, date: Date.now() }); d.pw[id] = hashPw(f.password); return d }, t('admin_created', { name }), false); return ok() },
      adjust(uid, amount, reason) { const n = Number(amount), u = user(uid)
        if (!Number.isInteger(n) || n === 0) return fail(t('err_amount')); if (!reason.trim()) return fail(t('err_reason')); if (u.bal + n < 0) return fail(t('err_overdraft'))
        commit((d) => { d.users.find((x) => x.id === uid).bal += n; d.ledger.push({ id: nextId(d.ledger), user: uid, type: 'AdminAdjustment', dir: Math.sign(n), amt: Math.abs(n), session: null, note: reason.trim(), date: Date.now() }); notify(d, uid, 'admin', {}); return d }, t('adjusted'), false); return ok() },
      ...remote,
    }
  }, [s, ui, snack, dialog, refresh])
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
