// Statistical reports. API mode reads them from sp_ReportMember / sp_ReportAdmin (GET /api/reports/...).
// Offline mode computes the same numbers from the local data with the same rules, so both modes look identical.
import { COUNTRIES } from './data/seed'

const H = 36e5, DAY = 864e5
const r2 = (n) => Math.round(n * 100) / 100
const avg = (xs) => (xs.length ? r2(xs.reduce((a, b) => a + b, 0) / xs.length) : null)
const monthKey = (d) => new Date(d).toISOString().slice(0, 7) // UTC, like the database
const lastMonths = (n, now = new Date()) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (n - 1 - i), 1)).toISOString().slice(0, 7))
const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0)
const countryIndex = (name) => COUNTRIES.findIndex((c) => c.en === name)

// ---- API rows (1-based database ids) -> app shape (0-based ids) ----
export function memberFromApi(b) {
  return { sum: { ...b.summary, avg: b.summary.avgRating }, months: b.months,
    teaching: b.teaching.map((x) => ({ skill: x.skillID - 1, sessions: x.sessions, credits: x.credits, avg: x.avgRating })),
    learning: b.learning.map((x) => ({ skill: x.skillID - 1, sessions: x.sessions, credits: x.credits })),
    ratings: b.ratings.map((x) => ({ rating: x.rating, total: x.total })) }
}
export function adminFromApi(b) {
  return { sum: { ...b.summary, avg: b.summary.avgRating }, months: b.months,
    cats: b.categories.map((x) => ({ cat: x.categoryID - 1, teachers: x.teachers, offers: x.offers, price: x.avgPrice, sessions: x.sessions, credits: x.credits, avg: x.avgRating })),
    skills: b.skills.map((x) => ({ skill: x.skillID - 1, teachers: x.teachers, wanted: x.wanted, sessions: x.sessions, credits: x.credits, price: x.avgPrice, avg: x.avgRating })),
    teachers: b.teachers.map((x) => ({ user: x.userID - 1, sessions: x.sessions, credits: x.credits, avg: x.avgRating, reviews: x.reviews })),
    statuses: b.statuses.map((x) => ({ status: x.status, total: x.total })),
    countries: b.countries.map((x) => ({ c: countryIndex(x.country), name: x.country, members: x.members, credits: x.credits })),
    flow: b.flow.map((x) => ({ type: x.transactionType, rows: x.rows, credits: x.credits })),
    gaps: b.gaps.map((x) => ({ skill: x.skillID - 1, wanted: x.wanted, teachers: x.teachers })) }
}

// ---- offline: same rules as the stored procedures ----
export function memberReport(s, uid, now = Date.now()) {
  const done = s.reqs.filter((r) => r.status === 'Completed'), learned = done.filter((r) => r.from === uid), taught = done.filter((r) => r.to === uid)
  const mine = s.ledger.filter((x) => x.user === uid), recv = s.reqs.filter((r) => r.to === uid), got = s.reviews.filter((v) => v.to === uid)
  const hours = (rs) => Math.round(sum(rs, (r) => (r.end - r.start) / H) * 10) / 10
  const inMonth = (m, d) => monthKey(d) === m
  const skillOf = (r) => s.offers.find((o) => o.id === r.offer)?.skill
  const bySkill = (rs, withRating) => {
    const g = new Map(); for (const r of rs) { const k = skillOf(r); const e = g.get(k) || { skill: k, sessions: 0, credits: 0, stars: [] }; e.sessions++; e.credits += r.credits
      if (withRating) s.reviews.filter((v) => v.session === r.id && v.to === uid).forEach((v) => e.stars.push(v.stars)); g.set(k, e) }
    return [...g.values()].map(({ stars, ...e }) => ({ ...e, ...(withRating ? { avg: avg(stars) } : {}) })).sort((a, b) => b.sessions - a.sessions || b.credits - a.credits || a.skill - b.skill)
  }
  const ratings = [5, 4, 3, 2, 1].map((rating) => ({ rating, total: got.filter((v) => v.stars === rating).length })).filter((x) => x.total)
  return {
    sum: { learned: learned.length, taught: taught.length, earned: sum(mine.filter((x) => x.type === 'Credit'), (x) => x.amt), spent: sum(mine.filter((x) => x.type === 'Debit'), (x) => x.amt),
      hoursLearned: hours(learned), hoursTaught: hours(taught), avg: avg(got.map((v) => v.stars)), reviews: got.length, received: recv.length,
      accepted: recv.filter((r) => ['Accepted', 'Completed'].includes(r.status)).length, declined: recv.filter((r) => r.status === 'Declined').length,
      upcoming: s.reqs.filter((r) => (r.from === uid || r.to === uid) && r.status === 'Accepted' && r.start > now).length },
    months: lastMonths(6, new Date(now)).map((month) => ({ month, learned: learned.filter((r) => inMonth(month, r.start)).length, taught: taught.filter((r) => inMonth(month, r.start)).length,
      earned: sum(mine.filter((x) => x.type === 'Credit' && inMonth(month, x.date)), (x) => x.amt), spent: sum(mine.filter((x) => x.type === 'Debit' && inMonth(month, x.date)), (x) => x.amt) })),
    teaching: bySkill(taught, true), learning: bySkill(learned, false), ratings,
  }
}

export function adminReport(s, SK, CATS, now = Date.now()) {
  const done = s.reqs.filter((r) => r.status === 'Completed'), offer = (id) => s.offers.find((o) => o.id === id)
  const skillOf = (r) => offer(r.offer)?.skill, req = (id) => s.reqs.find((r) => r.id === id)
  const teacherReviews = s.reviews.filter((v) => { const r = req(v.session); return r && v.to === r.to })
  const recent = done.filter((r) => r.start >= now - 90 * DAY), answered = s.reqs.filter((r) => ['Accepted', 'Completed', 'Declined'].includes(r.status)).length
  const rank = (a, b, k) => b.sessions - a.sessions || b.credits - a.credits || a[k] - b[k]
  const inMonth = (m, d) => monthKey(d) === m
  const cats = CATS.map((c) => { const sk = new Set(SK.filter((x) => x.cat === c.id).map((x) => x.id)), offers = s.offers.filter((o) => sk.has(o.skill)), rs = done.filter((r) => sk.has(skillOf(r)))
    return { cat: c.id, teachers: new Set(offers.map((o) => o.user)).size, offers: offers.length, price: avg(offers.map((o) => o.price)), sessions: rs.length, credits: sum(rs, (r) => r.credits),
      avg: avg(teacherReviews.filter((v) => sk.has(skillOf(req(v.session)))).map((v) => v.stars)) } }).sort((a, b) => rank(a, b, 'cat'))
  const skills = SK.map((k) => { const offers = s.offers.filter((o) => o.skill === k.id), rs = done.filter((r) => skillOf(r) === k.id)
    return { skill: k.id, teachers: new Set(offers.map((o) => o.user)).size, wanted: s.wanted.filter((w) => w.skill === k.id).length, sessions: rs.length, credits: sum(rs, (r) => r.credits),
      price: avg(offers.map((o) => o.price)), avg: avg(teacherReviews.filter((v) => skillOf(req(v.session)) === k.id).map((v) => v.stars)) } })
  const byTeacher = new Map(); for (const r of done) { const e = byTeacher.get(r.to) || { user: r.to, sessions: 0, credits: 0 }; e.sessions++; e.credits += r.credits; byTeacher.set(r.to, e) }
  const teachers = [...byTeacher.values()].sort((a, b) => rank(a, b, 'user')).slice(0, 10).map((e) => { const got = s.reviews.filter((v) => v.to === e.user); return { ...e, avg: avg(got.map((v) => v.stars)), reviews: got.length } })
  const group = (xs, key) => { const g = new Map(); for (const x of xs) g.set(key(x), [...(g.get(key(x)) || []), x]); return [...g] }
  return {
    sum: { members: s.users.length, admins: s.users.filter((u) => u.role === 'Admin').length, active: new Set(recent.flatMap((r) => [r.from, r.to])).size, requests: s.reqs.length, completed: done.length,
      transferred: sum(s.ledger.filter((x) => x.type === 'Debit'), (x) => x.amt), circulation: sum(s.users, (u) => u.bal), avg: avg(s.reviews.map((v) => v.stars)), reviews: s.reviews.length,
      acceptRate: answered ? Math.round((1000 * s.reqs.filter((r) => ['Accepted', 'Completed'].includes(r.status)).length) / answered) / 10 : null },
    months: lastMonths(12, new Date(now)).map((month) => ({ month, joined: s.ledger.filter((x) => x.type === 'Bonus' && inMonth(month, x.date)).length, requests: s.reqs.filter((r) => inMonth(month, r.created)).length,
      completed: done.filter((r) => inMonth(month, r.start)).length, credits: sum(s.ledger.filter((x) => x.type === 'Debit' && inMonth(month, x.date)), (x) => x.amt) })),
    cats, skills: [...skills].sort((a, b) => rank(a, b, 'skill')).slice(0, 10), teachers,
    statuses: group(s.reqs, (r) => r.status).map(([status, xs]) => ({ status, total: xs.length })).sort((a, b) => b.total - a.total || a.status.localeCompare(b.status)),
    countries: group(s.users, (u) => u.c).map(([c, xs]) => ({ c, name: COUNTRIES[c]?.en, members: xs.length, credits: sum(xs, (u) => u.bal) })).sort((a, b) => b.members - a.members || a.name.localeCompare(b.name)),
    flow: group(s.ledger, (x) => x.type).map(([type, xs]) => ({ type, rows: xs.length, credits: sum(xs, (x) => x.amt) })).sort((a, b) => b.credits - a.credits || a.type.localeCompare(b.type)),
    gaps: skills.filter((k) => k.wanted > k.teachers).sort((a, b) => b.wanted - b.teachers - (a.wanted - a.teachers) || b.wanted - a.wanted || a.skill - b.skill).slice(0, 8).map(({ skill, wanted, teachers }) => ({ skill, wanted, teachers })),
  }
}
