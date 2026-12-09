import { useState } from 'react'
import { useStore } from '../store'
import { COUNTRIES, TZ, buildSeed } from '../data/seed'
const SEED_USERS = buildSeed().users
import { Icon, Brand, Img, useAssets, Orb, Coin3D } from '../components/art'
import { Avatar, Field } from '../components/ui'

const NAME = /^[A-Za-z\u0600-\u06FF' -]{2,50}$/, EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export default function Auth() {
  const st = useStore(), { t, L } = st, has = useAssets()
  const [mode, setMode] = useState('in'), [e, setE] = useState({})
  const [f, setF] = useState({ email: '', password: '', first: '', last: '', country: 0, tz: TZ[0], bio: '' })
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value })
  const signIn = async (ev) => { ev.preventDefault(); const r = await st.login(f.email, f.password); setE(r.ok ? {} : { login: r.msg }) }
  const register = async (ev) => { ev.preventDefault(); const x = {}
    if (!NAME.test(f.first.trim())) x.first = t('err_name'); if (!NAME.test(f.last.trim())) x.last = t('err_name')
    if (!EMAIL.test(f.email.trim())) x.email = t('err_email'); else if (st.users.some((u) => u.email === f.email.trim().toLowerCase())) x.email = t('err_email_taken')
    if (f.password.length < 8 || !/\d/.test(f.password) || !/[A-Za-z]/.test(f.password)) x.password = t('err_pw'); if (f.bio.length > 200) x.bio = t('err_bio')
    if (Object.keys(x).length) return setE(x); const r = await st.register({ ...f, first: f.first.trim(), last: f.last.trim() }); setE(r && !r.ok ? r.e || { email: r.msg } : {}) }
  const demo = [0, 1, 4, 9].map((i) => SEED_USERS[i])
  return (
    <div className="auth">
      <div className="auth-art hero">
        <div className="auth-top"><span className="brand"><Brand /></span><button className="lang" onClick={() => st.setLang(st.lang === 'ar' ? 'en' : 'ar')}><Icon n="globe" /><span>{st.lang === 'ar' ? 'English' : 'العربية'}</span></button></div>
        <h1>{t('hero_t1')} <span className="hl">{t('hero_t2')}</span></h1><p className="lead">{t('tagline')}</p>
        <div className="auth-img">{has.has('hero-3d.png') ? <Img n="hero-3d.png" /> : <><Orb size={260} /><Coin3D size={90} /></>}</div>
      </div>
      <div className="auth-form"><div className="auth-card">
        <h2>{mode === 'in' ? t('auth_t') : t('register')}</h2><p className="muted" style={{ marginBottom: 8 }}>{mode === 'in' ? t('auth_d') : t('join_bonus')}</p>
        {mode === 'in' ? <form onSubmit={signIn} noValidate>
          <Field label={t('email')} htmlFor="le"><input id="le" className={`inp ${e.login ? 'bad' : ''}`} type="email" autoComplete="email" value={f.email} onChange={set('email')} /></Field>
          <Field label={t('password')} error={e.login} htmlFor="lp"><input id="lp" className={`inp ${e.login ? 'bad' : ''}`} type="password" autoComplete="current-password" value={f.password} onChange={set('password')} /></Field>
          <button className="btn filled lg block" style={{ marginTop: 20 }}>{t('signin')}</button>
          <div className="msep" style={{ margin: '24px 0 12px' }} /><div className="eyebrow">{t('demo_accounts')}</div><p className="muted small" style={{ margin: '4px 0 10px' }}>{t('demo_pw')}</p>
          <div className="demo">{demo.map((u) => <button type="button" key={u.id} className="orow" onClick={async () => { const r = await st.login(u.email, 'demo1234'); if (!r.ok) setE({ login: r.msg }) }}><Avatar u={u} size={36} /><span className="ot"><b>{L(u.name)}</b><span className="muted small">{u.role === 'Admin' ? u.role : L(COUNTRIES[u.c])}</span></span></button>)}</div>
        </form> : <form onSubmit={register} noValidate>
          <div className="frow"><Field label={t('first_name')} error={e.first} htmlFor="rf"><input id="rf" className={`inp ${e.first ? 'bad' : ''}`} autoComplete="given-name" value={f.first} onChange={set('first')} /></Field>
            <Field label={t('last_name')} error={e.last} htmlFor="rl"><input id="rl" className={`inp ${e.last ? 'bad' : ''}`} autoComplete="family-name" value={f.last} onChange={set('last')} /></Field></div>
          <Field label={t('email')} error={e.email} htmlFor="re"><input id="re" className={`inp ${e.email ? 'bad' : ''}`} type="email" autoComplete="email" value={f.email} onChange={set('email')} /></Field>
          <Field label={t('password')} error={e.password} htmlFor="rp"><input id="rp" className={`inp ${e.password ? 'bad' : ''}`} type="password" autoComplete="new-password" value={f.password} onChange={set('password')} /></Field>
          <div className="frow"><Field label={t('country')} htmlFor="rc"><select id="rc" className="inp" value={f.country} onChange={(ev) => setF({ ...f, country: +ev.target.value, tz: TZ[+ev.target.value] })}>{COUNTRIES.map((c, i) => <option key={i} value={i}>{L(c)}</option>)}</select></Field>
            <Field label={t('timezone')} htmlFor="rt"><select id="rt" className="inp" value={f.tz} onChange={set('tz')}>{TZ.map((z) => <option key={z}>{z}</option>)}</select></Field></div>
          <Field label={`${t('bio')} (${f.bio.length}/200)`} error={e.bio} htmlFor="rb"><input id="rb" className={`inp ${e.bio ? 'bad' : ''}`} value={f.bio} onChange={set('bio')} /></Field>
          <button className="btn filled lg block" style={{ marginTop: 20 }}>{t('join_bonus')}</button>
        </form>}
        <p className="muted center" style={{ marginTop: 20 }}>{mode === 'in' ? t('no_account') : t('have_account')} <button className="btn text sm" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setE({}) }}>{mode === 'in' ? t('register') : t('signin')}</button></p>
      </div></div>
    </div>
  )
}
