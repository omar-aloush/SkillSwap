import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { TR } from '../i18n'
import { SK, CATS, COUNTRIES, LANGS } from '../data/seed'
import { Icon, SkillCover, Thumb, useAssets, Img } from '../components/art'
import { Avatar, Stars, Credit, RvStars, Crumbs, DBox, Empty } from '../components/ui'

export function SentDialog({ id }) {
  const st = useStore(), nav = useNavigate(), r = st.reqs.find((x) => x.id === id), { t } = st
  if (!r) return <div className="center"><div className="okbig"><Icon n="check" /></div><h2>{t('sent_t')}</h2></div>
  const u = st.user(r.to)
  return <div className="center">
    <div className="okbig"><Icon n="check" /></div><h2>{t('sent_t')}</h2><p className="muted">{t('sent_d', { name: st.L(u.name).split(' ')[0] })}</p>
    <div className="sumbox"><DBox d={r.start} /><div className="grow"><b>{st.L(SK[st.offer(r.offer).skill].name)}</b><div className="muted small">{t('with')} {st.L(u.name)}</div><div className="muted small">{st.tm(r.start)} – {st.tm(r.end)}</div></div><Credit n={r.credits} /></div>
    <div className="d-act"><button className="btn text" onClick={() => st.openDialog(null)}>{t('done')}</button><button className="btn filled" onClick={() => { st.openDialog(null); nav('/learning?tab=requests') }}>{t('go_learning')}</button></div>
  </div>
}

function Booking({ u, o }) {
  const st = useStore(), { t } = st, has = useAssets(), r = st.rating(u.id), sk = SK[o.skill], c = CATS[sk.cat]
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); const sl = st.freeSlots(u.id, d); return { d, sl, open: sl.some((s) => !s.busy) } }), [st, u.id])
  const [day, setDay] = useState(() => Math.max(0, days.findIndex((x) => x.open)))
  const [key, setKey] = useState(null)
  useEffect(() => setKey(null), [o.id])
  const cur = days[day], pick = cur.sl.find((s) => s.key === key && !s.busy), short = st.me.bal < o.price
  const [busy, setBusy] = useState(false)
  const book = async () => { setBusy(true); const res = await st.sendRequest(o.id, pick.key); setBusy(false); if (res.ok) { setKey(null); st.openDialog(<SentDialog id={res.id} />) } else if (!st.remote) st.toast(res.msg) }
  return (
    <div className="bcard">
      {has.has(`covers/${sk.slug}.png`) && <div className="b-cover"><Img n={`covers/${sk.slug}.png`} className="photo" /></div>}
      <div className="b-top"><div><Credit n={o.price} /> <span className="muted">{t('per_session')}</span></div><Stars {...r} /></div>
      <div className="b-skill"><span className="cic sm" style={{ '--h': c.h }}><Icon n={c.icon} /></span><div><b>{st.L(sk.name)}</b><div className="muted small">{t('lv_' + o.level)} · {st.L(u.name)}</div></div></div>
      <div className="b-lbl">{t('choose_date')}<span className="muted small">{st.fD(cur.d, { month: 'long', year: 'numeric' })}</span></div>
      <div className="dstrip">{days.map((x, i) => <button key={i} className={`dpill ${i === day ? 'on' : ''}`} disabled={!x.sl.length} aria-label={st.dLong(x.d)} aria-pressed={i === day} onClick={() => { setDay(i); setKey(null) }}>
        <span>{st.fD(x.d, { weekday: 'short' })}</span><b>{st.fD(x.d, { day: 'numeric' })}</b><i>{st.fD(x.d, { month: 'short' })}</i></button>)}</div>
      <div className="b-lbl">{t('choose_time')}<span className="muted small">{t('tz')}</span></div>
      <div className="tgrid">{cur.sl.length ? cur.sl.map((s) => <button key={s.key} className={`tchip ${pick?.key === s.key ? 'on' : ''}`} disabled={s.busy} aria-pressed={pick?.key === s.key} onClick={() => setKey(s.key)}>
        {st.tm(s.start)} – {st.tm(s.end)}{s.busy && <small>{t(s.mine ? 'requested' : 'booked')}</small>}</button>) : <span className="muted small">{t('no_slots')}</span>}</div>
      <div className="b-sum"><div><span>{t('duration')}</span><span>{st.pl(pick ? (pick.end - pick.start) / 36e5 : 2, 'hours')}</span></div><div><span>{t('price')}</span><Credit n={o.price} /></div>
        <div className="tot"><span>{t('balance_after')}</span><Credit n={st.me.bal - o.price} /></div></div>
      {short && <div className="warnbox">{t('not_enough', { n: st.pl(o.price - st.me.bal, 'credits') })}</div>}
      <button className="btn filled lg block" disabled={!pick || short || busy} onClick={book}>{pick ? t('request_btn') : t('pick_time_first')}</button>
      <p className="b-note"><Icon n="shield" />{t('not_charged')}</p>
    </div>
  )
}

export default function Teacher() {
  const st = useStore(), { t, L, nf } = st, { id } = useParams(), [params] = useSearchParams(), u = st.user(+id)
  const offers = u ? st.offers.filter((o) => o.user === u.id) : []
  const [sel, setSel] = useState(+params.get('o') || offers[0]?.id)
  const [all, setAll] = useState(false)
  useEffect(() => { if (offers.length && !offers.some((o) => o.id === sel)) setSel(offers[0].id) }, [id, offers.length])
  if (!u) return <div className="wrap page"><Empty icon="person" title="404" text="" /></div>
  const o = offers.find((x) => x.id === sel) || offers[0], r = st.rating(u.id), mine = u.id === st.me.id, saved = st.saved.includes(u.id)
  const revs = st.reviews.filter((v) => v.to === u.id).sort((a, b) => b.date - a.date)
  const names = offers.map((x) => L(SK[x.skill].name)), skills = names.length < 2 ? names.join('') : names.slice(0, -1).join(st.lang === 'ar' ? '، ' : ', ') + t('and') + names.at(-1)
  return (
    <div className="wrap page">
      <Crumbs items={[[t('nav_home'), '/'], [t('nav_explore'), '/explore'], [L(u.name)]]} />
      <div className="prof"><div>
        <div className="ph"><Avatar u={u} size={104} /><div className="ph-t"><h1>{L(u.name)}<Icon n="verified" className="vf" /></h1><p className="head">{L(u.head)}</p>
          <div className="facts"><Stars {...r} /><span className="dot" /><span>{st.pl(st.taught(u.id), 'sessions')}</span><span className="dot" /><Icon n="place" /><span>{L(COUNTRIES[u.c])}</span></div>
          <div className="facts"><Icon n="translate" /><span>{t('speaks')}: {u.langs.map((i) => L(LANGS[i])).join(st.lang === 'ar' ? '، ' : ', ')}</span></div></div>
          {!mine && <button className={`btn ${saved ? 'tonal' : ''}`} onClick={() => st.toggleSaved(u.id)}><Icon n={saved ? 'fav' : 'favo'} />{saved ? t('saved_teacher') : t('save_teacher')}</button>}</div>
        <div className="badges"><div className="bdg"><Icon n="verified" /><div><b>{t('verified')}</b><span>{t('verified_d')}</span></div></div>
          <div className="bdg"><Icon n="clock" /><div><b>{t('responds')}</b><span>{t('responds_d')}</span></div></div>
          <div className="bdg"><Icon n="school" /><div><b>{t('member_since', { y: String(u.since) })}</b><span>{t('member_since_d')}</span></div></div></div>
        <section className="psec"><h2>{t('about')}</h2><p>{t('about_tpl', { head: L(u.head), skills })}</p></section>
        <section className="psec"><h2>{t('skills_offered')}</h2><div className="olist">{offers.map((x) => { const sk = SK[x.skill]
          return <button key={x.id} className={`orow ${x.id === o?.id ? 'on' : ''}`} onClick={() => setSel(x.id)} aria-pressed={x.id === o?.id}><Thumb skill={sk} />
            <span className="ot"><b>{L(sk.name)}</b><span className="muted small">{t('lv_' + x.level)} · {st.exp(x.years)}{x.evidence ? ` · ${t('evidence')}: ${TR['ev_' + x.evidence] ? t('ev_' + x.evidence) : x.evidence}` : ''}</span><span className="muted small">{L(sk.desc)}</span></span>
            <Credit n={x.price} />{!mine && <span className="rdot" />}</button> })}</div></section>
        <section className="psec"><div className="rv-h"><h2 style={{ margin: 0 }}>{t('reviews')}</h2><Stars {...r} /></div>
          {revs.length ? <div className="rv-grid"><div className="dist">{[5, 4, 3, 2, 1].map((n) => { const c = revs.filter((v) => v.stars === n).length
            return <div key={n}><span>{nf(n)}</span><Icon n="star" className="vf" /><span className="bar"><i style={{ width: `${(c / revs.length) * 100}%` }} /></span><span>{nf(c)}</span></div> })}</div>
            <div>{revs.slice(0, all ? 99 : 4).map((v) => { const w = st.user(v.from); return <div className="rv" key={v.id}><div className="rv-top"><Avatar u={w} size={40} /><div className="grow"><b>{L(w.name)}</b><div className="muted small">{st.fD(v.date, { month: 'long', year: 'numeric' })}</div></div><RvStars n={v.stars} /></div><p>{L(v.txt)}</p></div> })}
              {revs.length > 4 && !all && <button className="btn" onClick={() => setAll(true)}>{t('show_all_reviews', { n: nf(revs.length) })}</button>}</div></div>
            : <p className="muted">{t('no_notif')}</p>}</section>
      </div>
      <aside className="book">{mine ? <div className="bcard"><p className="muted">{t('own_profile')}</p><Link className="btn filled block" style={{ marginTop: 16 }} to="/teaching">{t('manage_skills')}</Link></div> : o ? <Booking u={u} o={o} /> : null}</aside></div>
    </div>
  )
}
