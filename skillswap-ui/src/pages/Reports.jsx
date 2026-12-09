import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { codeMsg } from '../api'
import { COUNTRIES } from '../data/seed'
import { Icon, Coin } from '../components/art'
import { Avatar, Credit, PageHead, Stars, Status } from '../components/ui'

const BLUE = 'var(--brand)', GOLD = 'var(--gold)'

// Vertical grouped bar chart. rows: [{ month, ...values }], series: [[key, label, colour]]
function Bars({ rows, series }) {
  const st = useStore(), max = Math.max(1, ...rows.flatMap((r) => series.map(([k]) => r[k])))
  const label = (m) => st.fD(Date.parse(`${m}-01T12:00:00Z`), { month: 'short' })
  return <>
    <div className="chart" role="img" aria-label={series.map(([, l]) => l).join(', ')}>
      {rows.map((r) => <div className="col" key={r.month}>
        <div className="bars">{series.map(([k, l, c]) => <span key={k} className="bar" style={{ '--c': c, height: `${(r[k] / max) * 100}%` }} title={`${l}: ${st.nf(r[k])}`} />)}</div>
        <span className="lbl">{label(r.month)}</span></div>)}
    </div>
    <div className="legend">{series.map(([k, l, c]) => <span key={k}><i style={{ '--c': c }} />{l}</span>)}</div>
  </>
}
// Horizontal bars: [{ key, label, value, extra }]
function HBars({ items, color = BLUE }) {
  const st = useStore(), max = Math.max(1, ...items.map((x) => x.value))
  return <div className="hlist">{items.map((x) => <div className="hrow" key={x.key}><span className="hl-l">{x.label}</span>
    <span className="hbar"><span style={{ width: `${(x.value / max) * 100}%`, '--c': color }} /></span><b className="hl-v">{st.nf(x.value)}</b>{x.extra != null && <span className="muted small hl-x">{x.extra}</span>}</div>)}</div>
}
const Kpi = ({ label, value, sub }) => <div className="kpi"><div className="l">{label}</div><b>{value}</b>{sub && <div className="muted small" style={{ marginTop: 4 }}>{sub}</div>}</div>
const Panel = ({ title, sub, children }) => <div className="panel"><div className="panel-h"><div><h2>{title}</h2>{sub && <span className="muted small">{sub}</span>}</div></div>{children}</div>
const Rating = ({ v }) => (v == null ? <span className="muted">–</span> : <Stars avg={Number(v)} />)
const None = () => { const { t } = useStore(); return <div className="pad muted">{t('r_none')}</div> }

function Mine({ r }) {
  const st = useStore(), { t, nf, pl, L, SK } = st, x = r.sum, rate = x.accepted + x.declined ? Math.round((1000 * x.accepted) / (x.accepted + x.declined)) / 10 : null
  const skillTable = (rows, withRating) => rows.length ? <div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('col_skill')}</th><th className="end">{t('col_sessions')}</th><th className="end">{t('col_credits')}</th>{withRating && <th className="end">{t('col_rating')}</th>}</tr></thead>
    <tbody>{rows.map((s) => <tr key={s.skill}><td>{L(SK[s.skill].name)}</td><td className="end">{nf(s.sessions)}</td><td className="end"><Credit n={s.credits} /></td>{withRating && <td className="end"><Rating v={s.avg} /></td>}</tr>)}</tbody></table></div> : <None />
  return <>
    <div className="kpis k4">
      <Kpi label={t('r_learned')} value={nf(x.learned)} sub={pl(x.hoursLearned, 'hours')} />
      <Kpi label={t('r_taught')} value={nf(x.taught)} sub={pl(x.hoursTaught, 'hours')} />
      <Kpi label={t('r_net')} value={<><span className="pos">+{nf(x.earned)}</span><span className="muted" style={{ fontWeight: 400 }}>/</span><bdi>−{nf(x.spent)}</bdi></>} />
      <Kpi label={t('r_rating')} value={x.avg == null ? '–' : nf(Number(x.avg))} sub={pl(x.reviews, 'reviews')} />
    </div>
    <div className="rgrid">
      <Panel title={t('r_sessions_month')} sub={t('r_6m')}><Bars rows={r.months} series={[['learned', t('r_s_learned'), BLUE], ['taught', t('r_s_taught'), GOLD]]} /></Panel>
      <Panel title={t('r_credits_month')} sub={t('r_6m')}><Bars rows={r.months} series={[['earned', t('r_s_earned'), 'var(--ok)'], ['spent', t('r_s_spent'), GOLD]]} /></Panel>
    </div>
    <div className="rgrid">
      <Panel title={t('r_requests')}>
        <HBars items={[{ key: 'r', label: t('r_received'), value: x.received }, { key: 'a', label: t('st_Accepted'), value: x.accepted }, { key: 'd', label: t('st_Declined'), value: x.declined }, { key: 'u', label: t('r_upcoming'), value: x.upcoming }]} />
        <div className="pad" style={{ paddingTop: 0 }}><span className="muted">{t('r_accept_rate')}: </span><b>{rate == null ? '–' : `${nf(rate)}%`}</b></div>
      </Panel>
      <Panel title={t('r_dist')}>{r.ratings.length ? <HBars color={GOLD} items={[5, 4, 3, 2, 1].map((n) => ({ key: n, label: '★'.repeat(n), value: r.ratings.find((g) => g.rating === n)?.total || 0 }))} /> : <None />}</Panel>
    </div>
    <div className="rgrid">
      <Panel title={t('r_teach_tbl')}>{skillTable(r.teaching, true)}</Panel>
      <Panel title={t('r_learn_tbl')}>{skillTable(r.learning, false)}</Panel>
    </div>
  </>
}

function Platform({ r }) {
  const st = useStore(), { t, nf, pl, L, SK, CATS } = st, x = r.sum
  const month = (m) => st.fD(Date.parse(`${m}-01T12:00:00Z`), { month: 'long', year: 'numeric' })
  return <>
    <div className="kpis k4">
      <Kpi label={t('members')} value={nf(x.members)} sub={t('r_admins', { n: nf(x.admins) })} />
      <Kpi label={t('r_active')} value={nf(x.active)} sub={t('r_active_d')} />
      <Kpi label={t('r_requests_all')} value={nf(x.requests)} sub={x.acceptRate == null ? null : `${t('r_accept_rate')}: ${nf(Number(x.acceptRate))}%`} />
      <Kpi label={t('r_completed')} value={nf(x.completed)} />
      <Kpi label={t('r_transferred')} value={<><Coin />{nf(x.transferred)}</>} />
      <Kpi label={t('in_circ')} value={<><Coin />{nf(x.circulation)}</>} />
      <Kpi label={t('r_avg_all')} value={x.avg == null ? '–' : nf(Number(x.avg))} sub={pl(x.reviews, 'reviews')} />
      <Kpi label={t('pending_all')} value={nf(r.statuses.find((s) => s.status === 'Pending')?.total || 0)} />
    </div>
    <div className="rgrid one"><Panel title={t('r_activity')} sub={t('r_12m')}><Bars rows={r.months} series={[['requests', t('col_requests'), BLUE], ['completed', t('col_completed'), GOLD]]} /></Panel></div>
    <div className="rgrid">
      <Panel title={t('r_monthly')} sub={t('r_12m')}><div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('col_month')}</th><th className="end">{t('col_joined')}</th><th className="end">{t('col_requests')}</th><th className="end">{t('col_completed')}</th><th className="end">{t('r_transferred')}</th></tr></thead>
        <tbody>{[...r.months].reverse().map((m) => <tr key={m.month}><td>{month(m.month)}</td><td className="end">{nf(m.joined)}</td><td className="end">{nf(m.requests)}</td><td className="end">{nf(m.completed)}</td><td className="end"><Credit n={m.credits} /></td></tr>)}</tbody></table></div></Panel>
      <div>
        <Panel title={t('r_status')}><HBars items={r.statuses.map((s) => ({ key: s.status, label: <Status s={s.status} />, value: s.total }))} /></Panel>
        <Panel title={t('r_flow')}><div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('type')}</th><th className="end">{t('col_rows')}</th><th className="end">{t('col_credits')}</th></tr></thead>
          <tbody>{r.flow.map((f) => <tr key={f.type}><td>{t('tx_' + f.type)}</td><td className="end">{nf(f.rows)}</td><td className="end"><Credit n={f.credits} /></td></tr>)}</tbody></table></div></Panel>
      </div>
    </div>
    <div className="rgrid one"><Panel title={t('r_cats')}><div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('col_cat')}</th><th className="end">{t('col_teachers')}</th><th className="end">{t('col_offers')}</th><th className="end">{t('col_price')}</th><th>{t('col_sessions')}</th><th className="end">{t('col_credits')}</th><th className="end">{t('col_rating')}</th></tr></thead>
      <tbody>{r.cats.map((c) => { const max = Math.max(1, ...r.cats.map((y) => y.sessions)); return <tr key={c.cat}><td>{L(CATS[c.cat])}</td><td className="end">{nf(c.teachers)}</td><td className="end">{nf(c.offers)}</td>
        <td className="end">{c.price == null ? '–' : nf(Number(c.price))}</td><td><span className="cellbar"><span className="hbar"><span style={{ width: `${(c.sessions / max) * 100}%` }} /></span><b>{nf(c.sessions)}</b></span></td><td className="end"><Credit n={c.credits} /></td><td className="end"><Rating v={c.avg} /></td></tr> })}</tbody></table></div></Panel></div>
    <div className="rgrid">
      <Panel title={t('r_top_skills')}><div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('col_skill')}</th><th className="end">{t('col_sessions')}</th><th className="end">{t('col_teachers')}</th><th className="end">{t('col_wanted')}</th><th className="end">{t('col_rating')}</th></tr></thead>
        <tbody>{r.skills.map((s) => <tr key={s.skill}><td>{L(SK[s.skill].name)}<div className="muted small">{L(CATS[SK[s.skill].cat])}</div></td><td className="end">{nf(s.sessions)}</td><td className="end">{nf(s.teachers)}</td><td className="end">{nf(s.wanted)}</td><td className="end"><Rating v={s.avg} /></td></tr>)}</tbody></table></div></Panel>
      <Panel title={t('r_top_teachers')}><div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('col_teacher')}</th><th className="end">{t('col_sessions')}</th><th className="end">{t('r_s_earned')}</th><th className="end">{t('col_rating')}</th></tr></thead>
        <tbody>{r.teachers.map((x) => { const u = st.user(x.user); return <tr key={x.user}><td><span className="who">{u && <Avatar u={u} size={28} />}{u ? L(u.name) : '—'}</span></td><td className="end">{nf(x.sessions)}</td><td className="end"><Credit n={x.credits} /></td><td className="end"><Rating v={x.avg} /></td></tr> })}</tbody></table></div></Panel>
    </div>
    <div className="rgrid">
      <Panel title={t('r_countries')}><HBars items={r.countries.map((c) => ({ key: c.name, label: c.c >= 0 ? L(COUNTRIES[c.c]) : c.name, value: c.members }))} /></Panel>
      <Panel title={t('r_gaps')} sub={t('r_gaps_d')}>{r.gaps.length ? <div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('col_skill')}</th><th className="end">{t('col_wanted')}</th><th className="end">{t('col_teachers')}</th><th className="end">{t('col_gap')}</th></tr></thead>
        <tbody>{r.gaps.map((g) => <tr key={g.skill}><td>{L(SK[g.skill].name)}</td><td className="end">{nf(g.wanted)}</td><td className="end">{nf(g.teachers)}</td><td className="end neg">{nf(g.wanted - g.teachers)}</td></tr>)}</tbody></table></div> : <None />}</Panel>
    </div>
  </>
}

export default function Reports() {
  const st = useStore(), { t } = st, [params, setParams] = useSearchParams(), admin = st.me.role === 'Admin'
  const tab = admin && params.get('tab') === 'platform' ? 'platform' : 'mine'
  const [data, setData] = useState({}), [err, setErr] = useState('')
  // reload whenever the underlying data changes (offline) or the tab changes
  useEffect(() => { let live = true; setErr('')
    ;(tab === 'platform' ? st.adminReport() : st.memberReport()).then((r) => live && setData((d) => ({ ...d, [tab]: r }))).catch((e) => live && setErr(codeMsg(e.code, t)))
    return () => { live = false } }, [tab, st.reqs, st.ledger, st.users]) // eslint-disable-line react-hooks/exhaustive-deps
  const r = data[tab]
  return (
    <div className="wrap page report">
      <PageHead title={t('nav_reports')} sub={`${t('reports_sub')} ${t('generated', { date: st.fD(Date.now(), { dateStyle: 'medium', timeStyle: 'short' }) })}`}>
        <button className="btn noprint" onClick={() => print()}><Icon n="print" />{t('print')}</button></PageHead>
      {admin && <div className="tabs noprint" role="tablist" style={{ marginTop: 20 }}>
        {[['mine', 'tab_mine'], ['platform', 'tab_platform']].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setParams(k === 'mine' ? {} : { tab: k })}>{t(l)}</button>)}</div>}
      <h2 className="print-only" style={{ marginTop: 16 }}>{t(tab === 'platform' ? 'tab_platform' : 'tab_mine')}</h2>
      {err ? <div className="panel pad" style={{ marginTop: 24 }}>{err}</div> : !r ? <div className="pad muted">{t('loading')}</div> : tab === 'platform' ? <Platform r={r} /> : <Mine r={r} />}
    </div>
  )
}
