import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { SK, CATS, LV } from '../data/seed'
import { Icon } from '../components/art'
import { OfferCard, Empty, Crumbs } from '../components/ui'

export default function Explore() {
  const st = useStore(), { t, L, nf, pl } = st, [params, setParams] = useSearchParams()
  const q = params.get('q') || '', cat = params.get('cat') != null ? +params.get('cat') : null
  const [f, setF] = useState({ price: 0, rating: 0, level: '', week: false, sort: 'rec' })
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }))
  const weekFree = (id) => { for (let i = 0; i < 7; i++) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); if (st.freeSlots(id, d).some((s) => !s.busy)) return true } return false }
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    let a = st.offers.filter((o) => o.user !== st.me.id)
    if (needle) a = a.filter((o) => { const s = SK[o.skill], u = st.user(o.user), c = CATS[s.cat]; return [s.name.en, s.name.ar, u.name.en, u.name.ar, c.en, c.ar, s.desc.en, s.desc.ar].join(' ').toLowerCase().includes(needle) })
    if (cat !== null) a = a.filter((o) => SK[o.skill].cat === cat)
    if (f.price) a = a.filter((o) => o.price <= f.price)
    if (f.rating) a = a.filter((o) => st.rating(o.user).avg >= f.rating)
    if (f.level) a = a.filter((o) => o.level === f.level)
    if (f.week) a = a.filter((o) => weekFree(o.user))
    const score = (o) => { const r = st.rating(o.user); return r.avg * 10 + r.n / 4 - o.price }
    return a.sort((x, y) => (f.sort === 'rating' ? st.rating(y.user).avg - st.rating(x.user).avg : f.sort === 'price' ? x.price - y.price : score(y) - score(x)))
  }, [st, q, cat, f])
  const filtered = q || cat !== null || f.price || f.rating || f.level || f.week
  const clear = () => { setF({ price: 0, rating: 0, level: '', week: false, sort: f.sort }); setParams({}) }
  const setCat = (c) => { const p = {}; if (q) p.q = q; if (c !== null) p.cat = c; setParams(p) }
  const Sel = ({ k, opts }) => (
    <select className={`fsel ${f[k] && k !== 'sort' ? 'on' : ''}`} value={f[k]} aria-label={k} onChange={(e) => set(k, k === 'level' || k === 'sort' ? e.target.value : Number(e.target.value))}>
      {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  )
  return (
    <div className="wrap page">
      <Crumbs items={[[t('nav_home'), '/'], [t('nav_explore')]]} />
      <h1 style={{ fontSize: 34 }}>{q ? `${t('results_for')} “${q}”` : cat !== null ? L(CATS[cat]) : t('explore_all')}</h1>
      <p className="muted">{pl(list.length, 'teachers')}</p>
      <div className="catbar">
        <button className={`chip ${cat === null ? 'on' : ''}`} onClick={() => setCat(null)}>{t('all')}</button>
        {CATS.map((c) => <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}><Icon n={c.icon} />{L(c)}</button>)}
      </div>
      <div className="toolbar">
        <Sel k="price" opts={[[0, t('any_price')], ...[2, 3, 4].map((n) => [n, t('up_to', { n: pl(n, 'credits') })])]} />
        <Sel k="rating" opts={[[0, t('any_rating')], [4.5, t('rating_up', { n: nf(4.5) })], [4.8, t('rating_up', { n: nf(4.8) })]]} />
        <Sel k="level" opts={[['', t('any_level')], ...LV.map((l) => [l, t('lv_' + l)])]} />
        <button className={`chip ${f.week ? 'on' : ''}`} aria-pressed={f.week} onClick={() => set('week', !f.week)}><Icon n={f.week ? 'check' : 'event'} />{t('avail_week')}</button>
        {filtered ? <button className="btn text sm" onClick={clear}>{t('clear_filters')}</button> : null}
        <span className="spacer" /><span className="muted small">{t('sort_by')}</span>
        <Sel k="sort" opts={[['rec', t('sort_rec')], ['rating', t('sort_rating')], ['price', t('sort_price')]]} />
      </div>
      {list.length ? <div className="ogrid">{list.map((o) => <OfferCard key={o.id} o={o} />)}</div>
        : <Empty icon="search" title={t('no_results')} text={t('no_results_d')}><button className="btn filled" onClick={clear}>{t('clear_filters')}</button></Empty>}
    </div>
  )
}
