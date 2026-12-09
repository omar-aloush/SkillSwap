// Client for the C# Web API (backend/). Enabled when VITE_API_URL is set, e.g. VITE_API_URL=http://localhost:5080
import { buildSeed, COUNTRIES, DAYS, RT } from './data/seed'
import { TR } from './i18n'

export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const REMOTE = !!API_URL
const TOKEN = 'ss_token'
export const token = { get: () => localStorage.getItem(TOKEN), set: (v) => localStorage.setItem(TOKEN, v), clear: () => localStorage.removeItem(TOKEN) }

export async function api(method, path, body) {
  let res
  try {
    res = await fetch(API_URL + path, { method, headers: { 'Content-Type': 'application/json', ...(token.get() ? { Authorization: `Bearer ${token.get()}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch { throw Object.assign(new Error('network_error'), { code: 'network_error' }) }
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) throw Object.assign(new Error(data?.code || 'server_error'), { code: data?.code || (res.status === 401 ? 'unauthorized' : 'server_error'), field: data?.field, status: res.status })
  return data
}

// Translates an error code from the API into the current language.
export const codeMsg = (code, t) => (TR[code] ? t(code) : t('server_error'))

// The database uses 1-based identity keys; the app's bilingual catalog (skills, categories) is 0-based.
// Seed rows keep their English/Arabic text by matching on e-mail and English text.
const seed = buildSeed()
const seedUser = new Map(seed.users.map((u) => [u.email, u]))
const headAr = new Map(seed.users.map((u) => [u.head.en, u.head.ar]))
const rtAr = new Map([...RT.map((r) => [r.en, r.ar]), ['Motivated and punctual learner. A pleasure to teach.', 'متعلّم متحمّس وملتزم بالوقت. كان تدريسه متعة.']])
const ms = (d) => Date.parse(d)
const hours = (ts) => { const [h, m] = ts.split(':').map(Number); return h + (m >= 59 ? 1 : 0) }

export function toClient(b) {
  const users = b.users.map((u) => {
    const s = u.email ? seedUser.get(u.email) : seed.users.find((x) => x.name.en === `${u.first_name} ${u.last_name}`)
    const en = `${u.first_name} ${u.last_name}`
    return { id: u.userID - 1, name: { en, ar: s && s.name.en === en ? s.name.ar : en }, email: u.email || '', c: Math.max(0, COUNTRIES.findIndex((c) => c.en === u.country)),
      tz: u.timeZone || 'Asia/Amman', langs: s?.langs || [0, 1], since: s?.since || new Date().getFullYear(), role: u.role,
      head: { en: u.bio || '', ar: headAr.get(u.bio) || u.bio || '' }, bal: u.creditBalance }
  })
  return {
    me: b.me - 1, users,
    offers: b.offers.map((o) => ({ id: o.userSkillID - 1, user: o.userID - 1, skill: o.skillID - 1, price: o.requiredCredits, level: o.proficiencyLevel, years: parseInt(o.experience, 10) || 0, evidence: o.evidence || '' })),
    avail: b.slots.map((a) => ({ id: a.availabilityID - 1, user: a.userID - 1, day: DAYS.indexOf(a.dayOfWeek), start: hours(a.startTime), len: hours(a.endTime) - hours(a.startTime) })),
    wanted: b.wanted.map((w) => ({ user: w.userID - 1, skill: w.skillID - 1, priority: w.priority })),
    reqs: b.requests.map((r) => ({ id: r.requestID, from: r.requesterID == null ? -1 : r.requesterID - 1, to: r.receiverID - 1, offer: r.userSkillID - 1, slot: r.availabilityID - 1, credits: r.credits, status: r.status,
      created: ms(r.createdAt), start: ms(r.selectedStartDateTime), end: ms(r.selectedEndDateTime) })),
    sessions: b.sessions.map((x) => ({ id: x.requestID, req: x.requestID, status: x.sessionStatus, link: x.meetingLink })),
    reviews: b.reviews.map((v) => ({ id: v.reviewID, session: v.requestID, from: v.reviewerID - 1, to: v.revieweeID - 1, stars: v.rating, txt: { en: v.reviewText || '', ar: rtAr.get(v.reviewText) || v.reviewText || '' }, date: ms(v.createdAt) })),
    ledger: b.ledger.map((x) => ({ id: x.transactionID, user: x.userID - 1, type: x.transactionType, amt: x.amount, dir: x.direction, note: x.note, session: x.requestID, date: ms(x.transactionDate) })),
    notifs: b.notifications.map((n) => ({ id: n.notificationID, user: b.me - 1, type: n.notificationType, read: n.isRead, date: ms(n.createdAt), req: n.requestID, review: n.reviewID })),
  }
}
