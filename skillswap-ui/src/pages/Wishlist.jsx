import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { SK, CATS } from '../data/seed'
import { Icon, Cat3D, Thumb } from '../components/art'
import { Credit, Empty, PageHead, OfferCard } from '../components/ui'

function AddDialog() {
  const st = useStore(), { t, L } = st, taken = st.wanted.filter((w) => w.user === st.me.id).map((w) => w.skill), [q, setQ] = useState('')
  const list = SK.filter((s) => !taken.includes(s.id) && (s.name.en + s.name.ar).toLowerCase().includes(q.toLowerCase()))
  return <>
    <h2>{t('pick_skill')}</h2>
    <div className="field"><input className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search_ph')} aria-label={t('search_ph')} /></div>
    <div className="olist" style={{ marginTop: 12, maxHeight: 380, overflow: 'auto' }}>{list.map((s) => <button key={s.id} className="orow" onClick={() => { st.addWanted(s.id); st.openDialog(null) }}>
      <Thumb skill={s} /><span className="ot"><b>{L(s.name)}</b><span className="muted small">{L(CATS[s.cat])}</span></span><Icon n="add" /></button>)}</div>
    <div className="d-act"><button className="btn text" onClick={() => st.openDialog(null)}>{t('cancel')}</button></div>
  </>
}

export default function Wishlist() {
  const st = useStore(), { t, L, nf, pl } = st
  const mine = st.wanted.filter((w) => w.user === st.me.id).sort((a, b) => a.priority - b.priority)
  const saved = st.saved.map((id) => st.offers.find((o) => o.user === id)).filter(Boolean)
  return (
    <div className="wrap page">
      <PageHead title={t('nav_wishlist')} sub={t('wish_sub')}><button className="btn filled" onClick={() => st.openDialog(<AddDialog />)}><Icon n="add" />{t('wish_add')}</button></PageHead>
      <div className="slist" style={{ marginTop: 24 }}>
        {mine.length ? mine.map((w, i) => { const s = SK[w.skill], offers = st.offers.filter((o) => o.skill === s.id && o.user !== st.me.id)
          return <div className="sitem" key={w.skill}><span className="num" style={{ margin: 0 }}>{nf(i + 1)}</span><Cat3D cat={CATS[s.cat]} />
            <div className="sbody"><div className="eyebrow">{L(CATS[s.cat])}</div><h3>{L(s.name)}</h3><div className="muted small">{pl(offers.length, 'teachers')}{offers.length > 0 && <> · {t('from')} <Credit n={Math.min(...offers.map((o) => o.price))} /></>}</div></div>
            <div className="sact"><Link className="btn filled sm" to={`/explore?q=${encodeURIComponent(L(s.name))}`}>{t('find')}</Link>
              <button className="ibtn" disabled={i === 0} aria-label={t('move_up')} onClick={() => st.moveWanted(w.skill, -1)}><Icon n="chev" className="rot-up" /></button>
              <button className="ibtn" disabled={i === mine.length - 1} aria-label={t('move_down')} onClick={() => st.moveWanted(w.skill, 1)}><Icon n="chev" className="rot-down" /></button>
              <button className="ibtn" aria-label={t('remove')} onClick={() => st.removeWanted(w.skill)}><Icon n="del" /></button></div></div> })
          : <Empty icon="favo" title={t('wish_empty')} text={t('wish_empty_d')} />}
      </div>
      {saved.length > 0 && <section className="sec"><div className="sec-h"><h2>{t('saved_teachers')}</h2></div><div className="ogrid">{saved.map((o) => <OfferCard key={o.id} o={o} />)}</div></section>}
    </div>
  )
}
