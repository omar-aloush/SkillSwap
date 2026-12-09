import { createContext, useContext, useEffect, useId, useState } from 'react'
import { P } from '../icons'
import { CATS, SK } from '../data/seed'

/* Generated 3D images live in /public/assets. Each one is preloaded; if a file is missing the
   built-in SVG art is shown instead, so the app never shows a broken image. */
const LIST = ['logo-wordmark.png', 'logo-3d.png', 'hero-3d.png', 'coin-3d.png', 'cta-teach.png', 'step-1.png', 'step-2.png', 'step-3.png', 'empty-state.png',
  ...CATS.map((c) => `cat-${c.slug}.png`), ...SK.map((s) => `covers/${s.slug}.png`), ...Array.from({ length: 36 }, (_, i) => `avatars/${i}.png`)]
const AssetCtx = createContext(new Set())
export function AssetsProvider({ children }) {
  const [has, setHas] = useState(new Set())
  useEffect(() => {
    let found = new Set(), t
    LIST.forEach((n) => { const im = new Image(); im.onload = () => { found.add(n); clearTimeout(t); t = setTimeout(() => setHas(new Set(found)), 40) }; im.src = `${import.meta.env.BASE_URL}assets/${n}` })
    return () => clearTimeout(t)
  }, [])
  return <AssetCtx.Provider value={has}>{children}</AssetCtx.Provider>
}
export const useAssets = () => useContext(AssetCtx)
export const src = (n) => `${import.meta.env.BASE_URL}assets/${n}`
export const Img = ({ n, className, style, alt = '' }) => <img className={className} style={style} src={src(n)} alt={alt} draggable="false" />

export const Icon = ({ n, className = '', size }) => (
  <svg className={`i ${className}`} viewBox="0 0 24 24" aria-hidden="true" style={size ? { width: size, height: size } : undefined}><path d={P[n] || P.star} /></svg>
)
export const Coin = () => (
  <svg className="i coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f6b400" /><circle cx="12" cy="12" r="6.5" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.8" /></svg>
)
export function Mark({ size, className = '' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`mark ${className}`} viewBox="0 0 40 40" aria-hidden="true" style={size ? { width: size, height: size } : undefined}>
      <defs><linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b9bff" /><stop offset=".55" stopColor="#1f6bf0" /><stop offset="1" stopColor="#0a3fb0" /></linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      <rect x="1" y="3" width="38" height="36" rx="11" fill="#062e6f" opacity=".45" /><rect x="1" y="1" width="38" height="36" rx="11" fill={`url(#g${id})`} /><rect x="4" y="3" width="32" height="13" rx="7" fill={`url(#h${id})`} />
      <path d="M10 16h17l-4.2-4.2M30 23H13l4.2 4.2" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="33" cy="7" r="5" fill="#f6b400" stroke="#fff" strokeWidth="1.8" />
    </svg>
  )
}
export function Brand() {
  const has = useAssets()
  return has.has('logo-wordmark.png') ? <Img n="logo-wordmark.png" className="wordmark" alt="SkillSwap" /> : <><Mark /><span>SkillSwap</span></>
}
export function Coin3D({ size = 64 }) {
  const has = useAssets(), id = useId().replace(/:/g, '')
  if (has.has('coin-3d.png')) return <Img n="coin-3d.png" className="coin3d" style={{ width: size, height: size, objectFit: 'contain' }} />
  return (
    <svg className="coin3d" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs><linearGradient id={`a${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9a0" /><stop offset=".45" stopColor="#f6b400" /><stop offset="1" stopColor="#c47a00" /></linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d48a00" /><stop offset="1" stopColor="#8f5400" /></linearGradient></defs>
      <ellipse cx="32" cy="39" rx="27" ry="19" fill={`url(#b${id})`} /><ellipse cx="32" cy="32" rx="27" ry="19" fill={`url(#a${id})`} />
      <ellipse cx="32" cy="32" rx="19" ry="13" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
      <path d="M24 29.5h13l-3-3M40 34.5H27l3 3" fill="none" stroke="#8f5400" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /><ellipse cx="22" cy="24" rx="8" ry="3" fill="#fff" opacity=".5" />
    </svg>
  )
}
export function Orb({ a = '#c4dbff', b = '#4c8df6', size = 100 }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="orb" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs><radialGradient id={`o${id}`} cx=".32" cy=".28" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".22" stopColor={a} /><stop offset=".85" stopColor={b} /><stop offset="1" stopColor={b} /></radialGradient></defs>
      <circle cx="50" cy="48" r="44" fill={`url(#o${id})`} /><ellipse cx="36" cy="28" rx="13" ry="7" fill="#fff" opacity=".35" transform="rotate(-30 36 28)" />
    </svg>
  )
}
export const Cube = ({ h, size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8 90 30 50 52 10 30z" fill={`hsl(${h} 95% 80%)`} /><path d="M10 30 50 52v40L10 70z" fill={`hsl(${h} 72% 58%)`} /><path d="M90 30 50 52v40l40-22z" fill={`hsl(${h} 75% 44%)`} /></svg>
)
export function Cat3D({ cat, className = '' }) {
  const has = useAssets(), n = `cat-${cat.slug}.png`
  return has.has(n)
    ? <span className={`ic3 img ${className}`} style={{ '--h': cat.h }}><Img n={n} /></span>
    : <span className={`ic3 ${className}`} style={{ '--h': cat.h }}><Icon n={cat.icon} /></span>
}
/* Cover for a skill: generated photo, else category 3D art */
export function SkillCover({ skill }) {
  const has = useAssets(), n = `covers/${skill.slug}.png`, c = CATS[skill.cat]
  return has.has(n) ? <Img n={n} className="photo" /> : <><Icon n={c.icon} className="big" /><Cat3D cat={c} className="lg" /></>
}
export function Thumb({ skill, lg }) {
  const has = useAssets(), n = `covers/${skill.slug}.png`, c = CATS[skill.cat]
  return has.has(n) ? <span className={`thumb ${lg ? 'lg' : ''}`}><Img n={n} className="photo" /></span> : <span className="cic sm" style={{ '--h': c.h }}><Icon n={c.icon} /></span>
}
