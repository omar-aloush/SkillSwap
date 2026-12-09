import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { CATS, SK, COUNTRIES } from '../data/seed'
import { Icon, Coin, SkillCover, useAssets, Img } from './art'

const COLORS = ['#1a73e8', '#188038', '#e37400', '#a142f4', '#d93025', '#12a4af', '#c5221f', '#0b8043', '#9334e6', '#e8710a', '#1967d2', '#b31412', '#137333', '#a50e0e']
export function Avatar({ u, size = 32 }) {
  const has = useAssets(), n = `avatars/${u.id}.png`
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: Math.round(size * 0.38), background: COLORS[u.id % COLORS.length] }} aria-hidden="true">
      {has.has(n) ? <Img n={n} /> : u.name.en.split(' ').map((x) => x[0]).join('').slice(0, 2)}
    </span>
  )
}
export const Credit = ({ n }) => { const { nf } = useStore(); return <span className="cr"><Coin />{nf(n)}</span> }
export const Stars = ({ avg, n }) => { const { nf } = useStore(); return <span className="rt"><Icon n="star" /><b>{avg ? avg.toFixed(1) : '–'}</b>{n != null && <span>({nf(n)})</span>}</span> }
export const RvStars = ({ n }) => <span className="rvs" aria-label={`${n}/5`}>{[1, 2, 3, 4, 5].map((i) => <Icon key={i} n="star" className={i <= n ? '' : 'off'} />)}</span>
export const Status = ({ s }) => { const { t } = useStore(); return <span className={`status s-${s}`}>{t('st_' + s)}</span> }
export function DBox({ d }) {
  const { fD } = useStore()
  return <div className="dbox"><span>{fD(d, { month: 'short' })}</span><b>{fD(d, { day: 'numeric' })}</b><i>{fD(d, { weekday: 'short' })}</i></div>
}
export function Empty({ icon = 'event', title, text, children }) {
  const has = useAssets()
  return (
    <div className="empty">
      {has.has('empty-state.png') ? <div className="ei img"><Img n="empty-state.png" /></div> : <div className="ei"><Icon n={icon} /></div>}
      <h3>{title}</h3><p>{text}</p>{children}
    </div>
  )
}
export function Crumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map(([label, to], i) => i < items.length - 1
        ? <span key={i} style={{ display: 'contents' }}><Link to={to}>{label}</Link><Icon n="chev" className="flip" /></span>
        : <span key={i} aria-current="page">{label}</span>)}
    </nav>
  )
}
export function PageHead({ title, sub, children }) {
  return <div className="sec-h" style={{ margin: 0 }}><div><h1 style={{ fontSize: 34 }}>{title}</h1>{sub && <p className="muted">{sub}</p>}</div>{children}</div>
}
export function Field({ label, error, children, htmlFor }) {
  return <div className="field"><label htmlFor={htmlFor}>{label}</label>{children}{error && <div className="err" role="alert">{error}</div>}</div>
}
export function Dialog({ children, onClose, label }) {
  const ref = useRef()
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k); ref.current?.querySelector('input,select,textarea,button:not([data-close])')?.focus()
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return <><div className="scrim" onClick={onClose} /><div className="dialog" role="dialog" aria-modal="true" aria-label={label} ref={ref}>{children}</div></>
}
export function OfferCard({ o }) {
  const st = useStore(), nav = useNavigate(), u = st.user(o.user), sk = SK[o.skill], c = CATS[sk.cat], r = st.rating(u.id), saved = st.saved.includes(u.id), has = useAssets()
  const open = () => nav(`/teacher/${u.id}?o=${o.id}`)
  return (
    <article className="ocard" tabIndex={0} onClick={open} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())} aria-label={`${st.L(sk.name)}, ${st.L(u.name)}`}>
      <div className={`cover ${has.has(`covers/${sk.slug}.png`) ? 'has-photo' : ''}`} style={{ '--h': c.h }}>
        <SkillCover skill={sk} />
        <span className="lvl">{st.t('lv_' + o.level)}</span>
        <button className={`fav ${saved ? 'on' : ''}`} aria-label={st.t('save_teacher')} aria-pressed={saved} onClick={(e) => { e.stopPropagation(); st.toggleSaved(u.id) }}><Icon n={saved ? 'fav' : 'favo'} /></button>
      </div>
      <div className="ob">
        <div className="who"><Avatar u={u} size={26} /><span>{st.L(u.name)}</span><Icon n="verified" className="vf" /></div>
        <h3>{st.L(sk.name)}</h3>
        <div className="meta"><Stars avg={r.avg} n={r.n} /><span className="dot" /><span>{st.L(COUNTRIES[u.c])}</span></div>
        <div className="of"><span className="muted">{st.t('from')}</span><Credit n={o.price} /><span className="muted">{st.t('per_session')}</span></div>
      </div>
    </article>
  )
}
