import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { COUNTRIES, TZ } from '../data/seed'
import { Icon, Coin } from '../components/art'
import { Avatar, Credit, Field, PageHead } from '../components/ui'

const NAME = /^[A-Za-z\u0600-\u06FF' -]{2,50}$/, EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const weakPw = (p) => p.length < 8 || p.length > 128 || !/\d/.test(p) || !/[A-Za-z]/.test(p)

function PasswordForm() {
  const st = useStore(), { t } = st, empty = { current: '', next: '', confirm: '' }, [f, setF] = useState(empty), [e, setE] = useState({})
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value })
  const save = async (ev) => { ev.preventDefault(); const x = {}
    if (!f.current) x.current = t('err_required'); if (weakPw(f.next)) x.next = t('err_pw'); else if (f.next === f.current) x.next = t('err_pw_same')
    if (!x.next && f.confirm !== f.next) x.confirm = t('err_pw_match')
    if (Object.keys(x).length) return setE(x)
    const r = await st.changePassword(f.current, f.next)
    if (r.ok) { setF(empty); setE({}) } else setE(r.e && Object.keys(r.e).length ? r.e : { current: r.msg }) }
  return <form className="panel pad" onSubmit={save} noValidate>
    <h2>{t('change_pw')}</h2>
    <Field label={t('pw_current')} error={e.current} htmlFor="pwc"><input id="pwc" className={`inp ${e.current ? 'bad' : ''}`} type="password" autoComplete="current-password" value={f.current} onChange={set('current')} /></Field>
    <Field label={t('pw_new')} error={e.next} htmlFor="pwn"><input id="pwn" className={`inp ${e.next ? 'bad' : ''}`} type="password" autoComplete="new-password" value={f.next} onChange={set('next')} /></Field>
    <Field label={t('pw_confirm')} error={e.confirm} htmlFor="pwr"><input id="pwr" className={`inp ${e.confirm ? 'bad' : ''}`} type="password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} /></Field>
    <div className="d-act"><button className="btn filled"><Icon n="lock" />{t('update_pw')}</button></div>
  </form>
}
export function Profile() {
  const st = useStore(), { t, L } = st, u = st.me, [en, ...rest] = u.name.en.split(' ')
  const [f, setF] = useState({ first: en, last: rest.join(' '), country: u.c, tz: u.tz, bio: L(u.head) }), [e, setE] = useState({})
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value })
  const save = (ev) => { ev.preventDefault(); const x = {}
    if (!NAME.test(f.first)) x.first = t('err_name'); if (!NAME.test(f.last)) x.last = t('err_name'); if (f.bio.length > 200) x.bio = t('err_bio')
    setE(x); if (!Object.keys(x).length) st.updateProfile(f) }
  return (
    <div className="wrap page">
      <PageHead title={t('nav_profile')} sub={t('profile_sub')} />
      <div className="two">
        <form className="panel pad" onSubmit={save} noValidate>
          <div className="row" style={{ padding: 0, border: 0, marginBottom: 8 }}><Avatar u={u} size={72} /><div><h2>{L(u.name)}</h2><span className="muted small">{u.email} · {u.role}</span></div></div>
          <div className="frow"><Field label={t('first_name')} error={e.first} htmlFor="pf"><input id="pf" className={`inp ${e.first ? 'bad' : ''}`} value={f.first} onChange={set('first')} /></Field>
            <Field label={t('last_name')} error={e.last} htmlFor="pl"><input id="pl" className={`inp ${e.last ? 'bad' : ''}`} value={f.last} onChange={set('last')} /></Field></div>
          <div className="frow"><Field label={t('country')} htmlFor="pc"><select id="pc" className="inp" value={f.country} onChange={(ev) => setF({ ...f, country: +ev.target.value, tz: TZ[+ev.target.value] })}>{COUNTRIES.map((c, i) => <option key={i} value={i}>{L(c)}</option>)}</select></Field>
            <Field label={t('timezone')} htmlFor="pt"><select id="pt" className="inp" value={f.tz} onChange={set('tz')}>{TZ.map((z) => <option key={z}>{z}</option>)}</select></Field></div>
          <Field label={`${t('bio')} (${f.bio.length}/200)`} error={e.bio} htmlFor="pb"><textarea id="pb" className={`inp ${e.bio ? 'bad' : ''}`} value={f.bio} onChange={set('bio')} /></Field>
          <div className="d-act"><button className="btn filled">{t('save_changes')}</button></div>
        </form>
        <div>
          <div className="panel pad"><h2>{t('appearance')}</h2><div className="tabs" style={{ margin: '12px 0 0' }}>
            <button className={st.theme === 'light' ? 'on' : ''} onClick={() => st.theme !== 'light' && st.toggleTheme()}>{t('theme_light')}</button>
            <button className={st.theme === 'dark' ? 'on' : ''} onClick={() => st.theme !== 'dark' && st.toggleTheme()}>{t('theme_dark')}</button>
            <button className={st.lang === 'en' ? 'on' : ''} onClick={() => st.setLang('en')}>English</button>
            <button className={st.lang === 'ar' ? 'on' : ''} onClick={() => st.setLang('ar')}>العربية</button></div></div>
          <PasswordForm />
          {!st.remote && <div className="panel pad"><h2>{t('reset_demo')}</h2><p className="muted" style={{ margin: '8px 0 16px' }}>{t('reset_d')}</p>
            <button className="btn danger" onClick={() => confirm(t('confirm_reset')) && st.reset()}>{t('reset_demo')}</button></div>}
          {st.remote && <div className="panel pad"><h2>{t('api_mode')}</h2><p className="muted" style={{ marginTop: 8 }}>{import.meta.env.VITE_API_URL}</p></div>}
        </div>
      </div>
    </div>
  )
}

function AdjustDialog({ uid }) {
  const st = useStore(), { t } = st, u = st.user(uid), [a, setA] = useState(''), [why, setWhy] = useState(''), [err, setErr] = useState('')
  const go = async () => { const r = await st.adjust(uid, a, why); if (r.ok) st.openDialog(null); else setErr(r.msg) }
  return <>
    <h2>{t('adjust_t', { name: st.L(u.name) })}</h2><p className="muted">{t('balance')}: <Credit n={u.bal} /></p>
    <Field label={t('amount_pm')} htmlFor="aa"><input id="aa" className="inp" type="number" inputMode="numeric" value={a} onChange={(e) => setA(e.target.value)} /></Field>
    <Field label={t('reason')} error={err} htmlFor="ar"><input id="ar" className="inp" maxLength={200} value={why} onChange={(e) => setWhy(e.target.value)} /></Field>
    <div className="d-act"><button className="btn text" onClick={() => st.openDialog(null)}>{t('cancel')}</button><button className="btn filled" onClick={go}>{t('adjust')}</button></div>
  </>
}
function AddAdminDialog() {
  const st = useStore(), { t, L } = st, [f, setF] = useState({ first: '', last: '', email: '', password: '', country: 0 }), [e, setE] = useState({})
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value })
  const go = async () => { const x = {}, v = { ...f, first: f.first.trim(), last: f.last.trim(), email: f.email.trim().toLowerCase(), tz: TZ[+f.country] }
    if (!NAME.test(v.first)) x.first = t('err_name'); if (!NAME.test(v.last)) x.last = t('err_name')
    if (!EMAIL.test(v.email)) x.email = t('err_email'); else if (st.users.some((u) => u.email === v.email)) x.email = t('err_email_taken')
    if (weakPw(v.password)) x.password = t('err_pw')
    if (Object.keys(x).length) return setE(x)
    const r = await st.createAdmin(v); if (r.ok) st.openDialog(null); else setE(r.e && Object.keys(r.e).length ? r.e : { email: r.msg }) }
  return <>
    <h2>{t('add_admin')}</h2><p className="muted">{t('add_admin_d')}</p>
    <div className="frow"><Field label={t('first_name')} error={e.first} htmlFor="nf"><input id="nf" className={`inp ${e.first ? 'bad' : ''}`} value={f.first} onChange={set('first')} /></Field>
      <Field label={t('last_name')} error={e.last} htmlFor="nl"><input id="nl" className={`inp ${e.last ? 'bad' : ''}`} value={f.last} onChange={set('last')} /></Field></div>
    <Field label={t('email')} error={e.email} htmlFor="ne"><input id="ne" className={`inp ${e.email ? 'bad' : ''}`} type="email" autoComplete="off" value={f.email} onChange={set('email')} /></Field>
    <Field label={t('password')} error={e.password} htmlFor="np"><input id="np" className={`inp ${e.password ? 'bad' : ''}`} type="password" autoComplete="new-password" value={f.password} onChange={set('password')} /></Field>
    <Field label={t('country')} htmlFor="nc"><select id="nc" className="inp" value={f.country} onChange={set('country')}>{COUNTRIES.map((c, i) => <option key={i} value={i}>{L(c)}</option>)}</select></Field>
    <div className="d-act"><button className="btn text" onClick={() => st.openDialog(null)}>{t('cancel')}</button><button className="btn filled" onClick={go}><Icon n="padd" />{t('create')}</button></div>
  </>
}
export function Admin() {
  const st = useStore(), { t, L, nf } = st
  if (st.me.role !== 'Admin') return <Navigate to="/" />
  const total = st.users.reduce((a, u) => a + u.bal, 0)
  return (
    <div className="wrap page">
      <PageHead title={t('nav_admin')} sub={t('admin_sub')}><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link className="btn" to="/reports?tab=platform"><Icon n="chart" />{t('nav_reports')}</Link>
        <button className="btn filled" onClick={() => st.openDialog(<AddAdminDialog />)}><Icon n="padd" />{t('add_admin')}</button></div></PageHead>
      <div className="kpis"><div className="kpi"><div className="l">{t('members')}</div><b>{nf(st.users.length)}</b></div><div className="kpi"><div className="l">{t('in_circ')}</div><b><Coin />{nf(total)}</b></div>
        <div className="kpi"><div className="l">{t('pending_all')}</div><b>{nf(st.reqs.filter((r) => r.status === 'Pending').length)}</b></div></div>
      <div className="panel" style={{ marginTop: 24 }}><div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('members')}</th><th>{t('email')}</th><th>{t('country')}</th><th>{t('role')}</th><th className="end">{t('balance')}</th><th /></tr></thead>
        <tbody>{st.users.map((u) => <tr key={u.id}><td><span className="who"><Avatar u={u} size={30} />{L(u.name)}</span></td><td className="muted">{u.email}</td><td>{L(COUNTRIES[u.c])}</td><td><span className="status s-Cancelled">{u.role}</span></td>
          <td className="end"><Credit n={u.bal} /></td><td className="end"><button className="btn sm" onClick={() => st.openDialog(<AdjustDialog uid={u.id} />)}><Icon n="edit" />{t('adjust')}</button></td></tr>)}</tbody></table></div></div>
    </div>
  )
}

export function Notifications() {
  const st = useStore(), { t } = st, nav = useNavigate(), list = st.notifs()
  return (
    <div className="wrap page">
      <PageHead title={t('nav_notifs')}>{list.some((n) => !n.read) && <button className="btn" onClick={() => st.markRead()}><Icon n="check" />{t('mark_all')}</button>}</PageHead>
      <div className="panel" style={{ marginTop: 24 }}>{list.length ? list.map((n) => <button key={n.id} className="row mi" style={{ borderRadius: 0 }} onClick={() => { st.markRead(n.id); nav(n.type === 'request' ? '/teaching' : n.type === 'admin' ? '/wallet' : '/learning') }}>
        {n.read ? <Icon n={n.type === 'request' ? 'swap' : n.type === 'review' ? 'star' : 'check'} /> : <span className="ud" />}
        <span className="grow" style={{ textAlign: 'start' }}><span style={{ display: 'block', fontWeight: n.read ? 400 : 600 }}>{st.notifText(n)}</span><span className="muted small">{st.ago(n.date)}</span></span></button>)
        : <div className="pad muted">{t('no_notif')}</div>}</div>
    </div>
  )
}
