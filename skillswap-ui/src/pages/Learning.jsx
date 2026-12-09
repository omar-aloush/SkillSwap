import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { SK, CATS } from '../data/seed'
import { Icon, Thumb } from '../components/art'
import { Avatar, Credit, DBox, Empty, RvStars, Status, PageHead } from '../components/ui'

export function ReviewDialog({ sid }) {
  const st = useStore(), { t } = st, r = st.reqs.find((x) => x.id === sid), u = st.user(r.from === st.me.id ? r.to : r.from)
  const [stars, setStars] = useState(0), [txt, setTxt] = useState(''), [err, setErr] = useState('')
  const publish = async () => { if (txt.length > 1000) return setErr(t('err_review')); const res = await st.review(sid, stars, txt.trim() || st.L({ en: 'Great session.', ar: 'جلسة رائعة.' })); if (!res.ok) return setErr(res.msg); st.openDialog(null) }
  return <>
    <div className="center"><div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}><Avatar u={u} size={64} /></div><h2>{t('review_t', { name: st.L(u.name).split(' ')[0] })}</h2>
      <div className="spick" role="radiogroup">{[1, 2, 3, 4, 5].map((i) => <button key={i} role="radio" aria-checked={stars === i} aria-label={`${i}`} className={i <= stars ? 'on' : ''} onClick={() => setStars(i)}><Icon n="star" /></button>)}</div></div>
    <div className="field"><textarea className="inp" maxLength={1000} placeholder={t('review_ph')} value={txt} onChange={(e) => setTxt(e.target.value)} aria-label={t('review_ph')} />{err && <div className="err">{err}</div>}</div>
    <div className="d-act"><button className="btn text" onClick={() => st.openDialog(null)}>{t('cancel')}</button><button className="btn filled" disabled={!stars} onClick={publish}>{t('publish')}</button></div>
  </>
}

export function SessionItem({ r, role, children }) {
  const st = useStore(), o = st.offer(r.offer), sk = SK[o.skill], u = st.user(role === 'learn' ? r.to : r.from)
  return (
    <div className="sitem"><DBox d={r.start} /><Thumb skill={sk} lg />
      <div className="sbody"><div className="eyebrow">{st.L(CATS[sk.cat])}</div><h3>{st.L(sk.name)}</h3>
        <div className="who"><Avatar u={u} size={24} /><span>{st.t('with')} <Link to={`/teacher/${u.id}`}>{st.L(u.name)}</Link></span></div>
        <div className="sinfo"><Icon n="clock" />{st.tm(r.start)} – {st.tm(r.end)} · {st.pl((r.end - r.start) / 36e5, 'hours')} · <Credit n={r.credits} /></div></div>
      <div className="sact">{children}</div></div>
  )
}

export default function Learning() {
  const st = useStore(), { t, nf } = st, [params, setParams] = useSearchParams(), tab = params.get('tab') || 'upcoming'
  const ses = st.sessionsOf('learn')
  const up = ses.filter((x) => x.s.status === 'Scheduled').sort((a, b) => a.r.start - b.r.start)
  const past = ses.filter((x) => x.s.status === 'Completed').sort((a, b) => b.r.start - a.r.start)
  const rq = st.reqs.filter((r) => r.from === st.me.id && ['Pending', 'Declined', 'Cancelled'].includes(r.status)).sort((a, b) => b.created - a.created)
  const rated = (sid, to) => st.reviews.find((v) => v.session === sid && v.from === st.me.id && v.to === to)
  const copy = (link) => { navigator.clipboard?.writeText(link).catch(() => {}); st.toast(t('link_copied')) }
  return (
    <div className="wrap page">
      <PageHead title={t('nav_learning')} sub={t('learning_sub')} />
      <div className="tabs" role="tablist">{[['upcoming', up.length], ['requests', rq.length], ['past', past.length]].map(([k, n]) =>
        <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setParams({ tab: k })}>{t(k)}<span className="n">{nf(n)}</span></button>)}</div>
      <div className="slist">
        {tab === 'upcoming' && (up.length ? up.map(({ s, r }) => <SessionItem key={s.id} r={r} role="learn">
          <Status s="Accepted" /><button className="btn text sm" onClick={() => copy(s.link)}><Icon n="link" />{t('copy_link')}</button>
          <button className="btn sm" onClick={() => st.complete(s.id)}><Icon n="check" />{t('mark_complete')}</button>
          <button className="btn danger sm" onClick={() => st.cancelRequest(r.id)}>{t('cancel')}</button>
          <a className="btn filled sm" href={s.link} target="_blank" rel="noreferrer"><Icon n="video" />{t('join')}</a></SessionItem>)
          : <Empty title={t('empty_up')} text={t('empty_up_d')}><Link className="btn filled" to="/explore">{t('find_teacher')}</Link></Empty>)}
        {tab === 'requests' && (rq.length ? rq.map((r) => <SessionItem key={r.id} r={r} role="learn"><Status s={r.status} />
          {r.status === 'Pending' ? <button className="btn danger sm" onClick={() => st.cancelRequest(r.id)}>{t('cancel_req')}</button> : <Link className="btn sm" to={`/teacher/${r.to}`}>{t('book_again')}</Link>}</SessionItem>)
          : <Empty icon="swap" title={t('empty_req')} text={t('empty_req_d')} />)}
        {tab === 'past' && (past.length ? past.map(({ s, r }) => { const v = rated(s.id, r.to); return <SessionItem key={s.id} r={r} role="learn">
          {v ? <><span className="muted small">{t('you_rated')}</span><RvStars n={v.stars} /></> : <button className="btn tonal sm" onClick={() => st.openDialog(<ReviewDialog sid={s.id} />)}><Icon n="star" />{t('rate')}</button>}
          <Link className="btn sm" to={`/teacher/${r.to}?o=${r.offer}`}>{t('book_again')}</Link></SessionItem> })
          : <Empty title={t('empty_past')} text={t('empty_up_d')} />)}
      </div>
    </div>
  )
}
