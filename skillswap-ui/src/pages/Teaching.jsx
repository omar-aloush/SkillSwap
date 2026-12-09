import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { SK, CATS, LV, DAYS } from '../data/seed'
import { Icon, Coin, Thumb } from '../components/art'
import { Avatar, Credit, DBox, Empty, Field, PageHead } from '../components/ui'
import { ReviewDialog } from './Learning'

function SkillDialog({ id }) {
  const st = useStore(), { t, L } = st, o = id != null ? st.offer(id) : null, used = st.offers.filter((x) => x.user === st.me.id).map((x) => x.skill)
  const [f, setF] = useState({ skill: o ? o.skill : '', level: o ? o.level : 'Intermediate', price: o ? o.price : 2, years: o ? o.years : 1, evidence: o ? o.evidence : '' }), [e, setE] = useState({})
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value })
  const save = async () => { const r = await st.saveOffer(id ?? null, f); if (r.ok) st.openDialog(null); else setE(r.e || {}) }
  return <>
    <h2>{o ? t('edit_skill') : t('add_skill')}</h2>
    <Field label={t('skill')} error={e.skill} htmlFor="fs"><select id="fs" className={`inp ${e.skill ? 'bad' : ''}`} value={f.skill} disabled={!!o} onChange={set('skill')}>
      <option value="">{t('select_skill')}</option>{CATS.map((c) => <optgroup key={c.id} label={L(c)}>{SK.filter((s) => s.cat === c.id && (!used.includes(s.id) || o?.skill === s.id)).map((s) => <option key={s.id} value={s.id}>{L(s.name)}</option>)}</optgroup>)}</select></Field>
    <Field label={t('level')} htmlFor="fl"><select id="fl" className="inp" value={f.level} onChange={set('level')}>{LV.map((l) => <option key={l} value={l}>{t('lv_' + l)}</option>)}</select></Field>
    <div className="frow"><Field label={t('price_field')} error={e.price} htmlFor="fp"><input id="fp" className={`inp ${e.price ? 'bad' : ''}`} type="number" inputMode="numeric" min="1" max="20" value={f.price} onChange={set('price')} /></Field>
      <Field label={t('years')} error={e.years} htmlFor="fy"><input id="fy" className={`inp ${e.years ? 'bad' : ''}`} type="number" inputMode="numeric" min="0" max="60" value={f.years} onChange={set('years')} /></Field></div>
    <Field label={t('evidence')} htmlFor="fe"><input id="fe" className="inp" maxLength={500} value={f.evidence} onChange={set('evidence')} placeholder="portfolio.link/me" /></Field>
    <div className="d-act"><button className="btn text" onClick={() => st.openDialog(null)}>{t('cancel')}</button><button className="btn filled" onClick={save}>{t('save')}</button></div>
  </>
}

function Availability() {
  const st = useStore(), { t } = st, mine = st.avail.filter((a) => a.user === st.me.id)
  const [f, setF] = useState({ day: 1, start: 17, end: 19 }), [err, setErr] = useState('')
  const hours = Array.from({ length: 17 }, (_, i) => i + 7)
  const add = async (e) => { e.preventDefault(); const r = await st.addSlot(+f.day, +f.start, +f.end); setErr(r.ok ? '' : r.msg) }
  const dayName = (d) => { const x = new Date(2024, 0, 7 + d); return st.fD(x, { weekday: 'short' }) }
  const hh = (h) => { const x = new Date(); x.setHours(h, 0, 0, 0); return st.tm(x) }
  return <div className="panel"><div className="panel-h"><div><h2>{t('availability')}</h2><p className="muted small">{t('availability_d')}</p></div></div>
    <div className="week">{DAYS.map((_, d) => <div className="wday" key={d}><h4>{dayName(d)}</h4>
      {mine.filter((a) => a.day === d).sort((a, b) => a.start - b.start).map((a) => <div className="wslot" key={a.id}><span>{hh(a.start)} – {hh(a.start + a.len)}</span><button aria-label={t('remove')} onClick={() => st.removeSlot(a.id)}><Icon n="close" /></button></div>)}</div>)}</div>
    <form className="slotform" onSubmit={add}>
      <Field label={t('day')} htmlFor="sd"><select id="sd" className="inp" value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })}>{DAYS.map((_, d) => <option key={d} value={d}>{dayName(d)}</option>)}</select></Field>
      <Field label={t('from_t')} htmlFor="sf"><select id="sf" className="inp" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })}>{hours.map((h) => <option key={h} value={h}>{hh(h)}</option>)}</select></Field>
      <Field label={t('to_t')} htmlFor="st"><select id="st" className="inp" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })}>{hours.map((h) => <option key={h} value={h}>{hh(h)}</option>)}</select></Field>
      <button className="btn filled"><Icon n="add" />{t('add_slot')}</button>
    </form>{err && <p className="err" style={{ padding: '0 20px 16px' }} role="alert">{err}</p>}</div>
}

export default function Teaching() {
  const st = useStore(), { t, L, nf } = st
  const inc = st.incoming().sort((a, b) => a.start - b.start)
  const ses = st.sessionsOf('teach'), up = ses.filter((x) => x.s.status === 'Scheduled').sort((a, b) => a.r.start - b.r.start)
  const past = ses.filter((x) => x.s.status === 'Completed').sort((a, b) => b.r.start - a.r.start).slice(0, 4)
  const mine = st.offers.filter((o) => o.user === st.me.id)
  const month = st.ledger.filter((x) => x.user === st.me.id && x.type === 'Credit' && Date.now() - x.date < 30 * 864e5).reduce((a, b) => a + b.amt, 0)
  const learners = new Set(st.reqs.filter((r) => r.to === st.me.id && r.status === 'Completed').map((r) => r.from)).size, me = st.rating(st.me.id)
  return (
    <div className="wrap page">
      <PageHead title={t('nav_teaching')} sub={t('teaching_sub')}><Link className="btn" to={`/teacher/${st.me.id}`}><Icon n="person" />{t('view_profile')}</Link></PageHead>
      <div className="kpis"><div className="kpi"><div className="l">{t('kpi_earned')}</div><b><Coin />{nf(month)}</b></div><div className="kpi"><div className="l">{t('kpi_learners')}</div><b>{nf(learners)}</b></div>
        <div className="kpi"><div className="l">{t('kpi_rating')}</div><b><Icon n="star" className="vf" />{me.avg ? me.avg.toFixed(1) : '–'}<span className="muted small" style={{ fontWeight: 500 }}>{st.pl(me.n, 'reviews')}</span></b></div></div>
      <div className="two"><div>
        <div className="panel"><div className="panel-h"><h2>{t('incoming')}</h2>{inc.length > 0 && <span className="status s-Pending">{nf(inc.length)}</span>}</div>
          {inc.length ? inc.map((r) => { const u = st.user(r.from); return <div className="row" key={r.id}><Avatar u={u} size={44} /><div className="grow"><b>{L(u.name)}</b> <span className="muted">· {L(SK[st.offer(r.offer).skill].name)}</span>
            <div className="muted small">{st.dLong(r.start)} · {st.tm(r.start)} – {st.tm(r.end)}</div></div><button className="btn text sm" onClick={() => st.respond(r.id, false)}>{t('decline')}</button><button className="btn filled sm" onClick={() => st.respond(r.id, true)}>{t('accept')}</button></div> })
            : <div className="pad"><Empty icon="check" title={t('no_incoming')} text={t('no_incoming_d')} /></div>}</div>
        <div className="panel"><div className="panel-h"><h2>{t('teach_upcoming')}</h2></div>
          {up.length ? up.map(({ s, r }) => <div className="row" key={s.id}><DBox d={r.start} /><div className="grow"><b>{L(SK[st.offer(r.offer).skill].name)}</b><div className="muted small">{t('with')} {L(st.user(r.from).name)} · {st.tm(r.start)} – {st.tm(r.end)}</div></div>
            <a className="btn filled sm" href={s.link} target="_blank" rel="noreferrer"><Icon n="video" />{t('join')}</a></div>) : <div className="pad muted">{t('none_sched')}</div>}
          {past.map(({ s, r }) => { const done = st.reviews.some((v) => v.session === s.id && v.from === st.me.id)
            return <div className="row" key={s.id}><DBox d={r.start} /><div className="grow"><b>{L(SK[st.offer(r.offer).skill].name)}</b><div className="muted small">{t('with')} {L(st.user(r.from).name)} · {t('st_Completed')}</div></div>
              {!done && <button className="btn tonal sm" onClick={() => st.openDialog(<ReviewDialog sid={s.id} />)}><Icon n="star" />{t('rate')}</button>}</div> })}</div>
      </div><div>
        <div className="panel"><div className="panel-h"><h2>{t('your_skills')}</h2><button className="btn sm" onClick={() => st.openDialog(<SkillDialog />)}><Icon n="add" />{t('add_skill')}</button></div>
          {mine.map((o) => <div className="row" key={o.id}><Thumb skill={SK[o.skill]} /><div className="grow"><b>{L(SK[o.skill].name)}</b><div className="muted small">{t('lv_' + o.level)} · {st.exp(o.years)}</div></div><Credit n={o.price} />
            <button className="ibtn" aria-label={t('edit')} onClick={() => st.openDialog(<SkillDialog id={o.id} />)}><Icon n="edit" /></button><button className="ibtn" aria-label={t('remove')} onClick={() => st.removeOffer(o.id)}><Icon n="del" /></button></div>)}</div>
      </div></div>
      <div style={{ marginTop: 24 }}><Availability /></div>
    </div>
  )
}
