import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store'
import { Icon, Coin, Brand } from './art'
import { Avatar, Dialog } from './ui'

function Header() {
  const st = useStore(), nav = useNavigate(), loc = useLocation(), [params] = useSearchParams(), [menu, setMenu] = useState(null), [sc, setSc] = useState(false)
  const pend = st.incoming().length, unread = st.notifs().filter((n) => !n.read).length, home = loc.pathname === '/'
  useEffect(() => { const f = () => setSc(scrollY > 4); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  useEffect(() => { if (!menu) return; const f = (e) => !e.target.closest('.menu,[data-menu]') && setMenu(null); document.addEventListener('click', f); return () => document.removeEventListener('click', f) }, [menu])
  useEffect(() => setMenu(null), [loc.pathname])
  const search = (e) => { e.preventDefault(); nav(`/explore?q=${encodeURIComponent(e.target.q.value.trim())}`) }
  const lang = () => st.setLang(st.lang === 'ar' ? 'en' : 'ar')
  const links = [['/explore', 'nav_explore'], ['/learning', 'nav_learning'], ['/teaching', 'nav_teaching']]
  return (
    <header className={`top ${sc ? 'sc' : ''}`}><div className="wrap top-in">
      <Link className="brand" to="/" aria-label="SkillSwap"><Brand /></Link>
      <nav className="links" aria-label="Main">{links.map(([to, k]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>{st.t(k)}{to === '/teaching' && pend > 0 && <span className="cnt">{st.nf(pend)}</span>}</NavLink>)}</nav>
      {!home ? <form className="msearch" role="search" onSubmit={search}><Icon n="search" /><input name="q" key={params.get('q')} defaultValue={params.get('q') || ''} placeholder={st.t('search_ph')} aria-label={st.t('search_ph')} /></form> : <span className="spacer" />}
      <button className="lang" onClick={lang} aria-label="Language"><Icon n="globe" /><span>{st.lang === 'ar' ? 'English' : 'العربية'}</span></button>
      <button className="ibtn" data-menu onClick={() => setMenu(menu === 'n' ? null : 'n')} aria-label={st.t('notifications')} aria-expanded={menu === 'n'}><Icon n="bell" />{unread > 0 && <span className="bd">{st.nf(Math.min(unread, 9))}</span>}</button>
      <Link className="balpill" to="/wallet" title={st.t('nav_wallet')}><Coin />{st.nf(st.me.bal)}</Link>
      <button className="avbtn" data-menu onClick={() => setMenu(menu === 'a' ? null : 'a')} aria-label="Account" aria-expanded={menu === 'a'}><Avatar u={st.me} size={34} /></button>
      {menu === 'n' && <div className="menu">
        <div className="mh" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>{st.t('notifications')}{unread > 0 && <button className="btn text sm" onClick={() => st.markRead()}>{st.t('mark_all')}</button>}</div>
        {st.notifs().slice(0, 6).map((n) => <button key={n.id} className="mi" onClick={() => { st.markRead(n.id); nav(n.type === 'request' ? '/teaching' : n.type === 'admin' ? '/wallet' : n.type === 'review' ? '/teacher/' + st.me.id : '/learning') }}>
          {n.read ? <Icon n={n.type === 'request' ? 'swap' : n.type === 'review' ? 'star' : 'check'} /> : <span className="ud" />}
          <span className="grow"><span style={{ display: 'block', fontWeight: n.read ? 400 : 600 }}>{st.notifText(n)}</span><span className="muted small">{st.ago(n.date)}</span></span></button>)}
        {!st.notifs().length && <div className="mi muted">{st.t('no_notif')}</div>}
        <div className="msep" /><Link className="mi" to="/notifications">{st.t('all_notifs')}</Link></div>}
      {menu === 'a' && <div className="menu" style={{ width: 300 }}>
        <div className="mi" style={{ cursor: 'default' }}><Avatar u={st.me} size={40} /><span><b style={{ display: 'block' }}>{st.L(st.me.name)}</b><span className="muted small">{st.me.email}</span></span></div><div className="msep" />
        <Link className="mi" to={`/teacher/${st.me.id}`}><Icon n="person" />{st.t('view_profile')}</Link>
        <Link className="mi" to="/wishlist"><Icon n="favo" />{st.t('nav_wishlist')}</Link>
        <Link className="mi" to="/wallet"><Icon n="wallet" />{st.t('nav_wallet')}</Link>
        <Link className="mi" to="/profile"><Icon n="edit" />{st.t('nav_profile')}</Link>
        <Link className="mi" to="/reports"><Icon n="chart" />{st.t('nav_reports')}</Link>
        {st.me.role === 'Admin' && <Link className="mi" to="/admin"><Icon n="shield" />{st.t('nav_admin')}</Link>}
        <button className="mi" onClick={lang}><Icon n="globe" />{st.lang === 'ar' ? 'English' : 'العربية'}</button>
        <button className="mi" onClick={st.toggleTheme}><Icon n="moon" />{st.theme === 'dark' ? st.t('theme_light') : st.t('theme_dark')}</button>
        <div className="msep" /><button className="mi" onClick={() => { st.logout(); nav('/') }}><Icon n="logout" />{st.t('signout')}</button></div>}
    </div></header>
  )
}
export function Footer() {
  const st = useStore()
  return (
    <footer><div className="wrap"><div className="fgrid">
      <div><Link className="brand" to="/"><Brand /></Link><p className="muted" style={{ marginTop: 12, maxWidth: 320 }}>{st.t('footer_tag')}</p></div>
      <div><h4>{st.t('f_platform')}</h4><Link to="/explore">{st.t('nav_explore')}</Link><Link to="/teaching">{st.t('nav_teaching')}</Link><Link to="/wallet">{st.t('nav_wallet')}</Link><Link to="/reports">{st.t('nav_reports')}</Link></div>
      <div><h4>{st.t('f_project')}</h4><Link to="/brand">{st.t('brand')}</Link><a>{st.t('team')}</a><a>{st.t('database')}</a></div>
      <div><h4>{st.t('f_support')}</h4><a>{st.t('help')}</a><a>{st.t('privacy')}</a><a>{st.t('terms')}</a></div></div>
      <div className="fbot"><span>{st.t('rights')}</span><button className="lang" style={{ height: 'auto', padding: 0 }} onClick={() => st.setLang(st.lang === 'ar' ? 'en' : 'ar')}><Icon n="globe" /><span>{st.lang === 'ar' ? 'English' : 'العربية'}</span></button></div>
    </div></footer>
  )
}
function BottomNav() {
  const st = useStore()
  return <nav className="bnav" aria-label="Main">{[['/', 'home', 'nav_home'], ['/explore', 'explore', 'nav_explore'], ['/learning', 'event', 'nav_learning'], ['/teaching', 'school', 'nav_teaching'], ['/wallet', 'wallet', 'nav_wallet']]
    .map(([to, i, k]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}><Icon n={i} />{st.t(k)}</NavLink>)}</nav>
}
export function Overlays() {
  const st = useStore()
  return <>
    {st.dlg && <Dialog onClose={() => st.openDialog(null)}>{st.dlg}</Dialog>}
    {st.snack && <div className="snack" role="status" key={st.snack.k}><span>{st.snack.msg}</span>{st.snack.undo && <button onClick={() => { st.snack.undo(); st.hideSnack() }}>{st.t('undo')}</button>}</div>}
  </>
}
export default function Layout() {
  const loc = useLocation()
  useEffect(() => { scrollTo(0, 0) }, [loc.pathname])
  return <><Header /><main key={loc.pathname}><Outlet /></main><Footer /><BottomNav /><Overlays /></>
}
