import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { SK, CATS, occ } from '../data/seed'
import { Icon, Coin, Coin3D, Orb, Cube, Cat3D, SkillCover, useAssets, Img } from '../components/art'
import { Avatar, OfferCard, Stars, Credit, DBox } from '../components/ui'

const MEMBERS = 1240
export default function Home() {
  const st = useStore(), nav = useNavigate(), has = useAssets(), art = useRef()
  const { t, L, nf, pl } = st
  const next = [...st.sessionsOf('learn'), ...st.sessionsOf('teach')].filter((x) => x.s.status === 'Scheduled').sort((a, b) => a.r.start - b.r.start)[0]
  const others = st.offers.filter((o) => o.user !== st.me.id)
  const top = others.slice().sort((a, b) => st.rating(b.user).avg - st.rating(a.user).avg || st.rating(b.user).n - st.rating(a.user).n).filter((o, i, a) => a.findIndex((x) => x.user === o.user) === i).slice(0, 4)
  const wish = st.wanted.filter((w) => w.user === st.me.id).sort((a, b) => a.priority - b.priority).map((w) => w.skill)
  const rec = wish.map((sk) => others.filter((o) => o.skill === sk).sort((a, b) => st.rating(b.user).avg - st.rating(a.user).avg)[0]).filter(Boolean).slice(0, 4)
  const demoT = st.user(5), demoO = st.offers.find((o) => o.user === 5), d2 = occ(st.avail.find((a) => a.user === 7), 0).start
  const move = (e) => { const el = art.current; if (!el) return; const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2))).toFixed(3))
    el.style.setProperty('--my', Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2))).toFixed(3)) }
  const heroImg = has.has('hero-3d.png')
  return (
    <>
      <section className="hero" onMouseMove={move}><div className="wrap hero-in">
        <div>
          <div className="eyebrow">{t('greet', { name: L(st.me.name).split(' ')[0] })}</div>
          <h1>{t('hero_t1')} <span className="hl">{t('hero_t2')}</span></h1>
          <p className="lead">{t('hero_sub', { n: nf(MEMBERS) })}</p>
          <form className="bigsearch" role="search" onSubmit={(e) => { e.preventDefault(); nav(`/explore?q=${encodeURIComponent(e.target.q.value.trim())}`) }}>
            <Icon n="search" /><input name="q" placeholder={t('search_ph')} aria-label={t('search_ph')} /><button className="btn filled lg">{t('search_btn')}</button>
          </form>
          <div className="popular"><span>{t('popular')}</span>{[0, 8, 12, 24, 18].map((i) => <button key={i} className="chip sm" onClick={() => nav(`/explore?q=${encodeURIComponent(L(SK[i].name))}`)}>{L(SK[i].name)}</button>)}</div>
        </div>
        <div className="hero-art art3d" aria-hidden="true" ref={art}>
          <div className="layer l0">{heroImg ? <Img n="hero-3d.png" className="hero-img" /> : <Orb size={300} />}</div>
          {!heroImg && <>
            <div className="layer l1 cube1"><Cube h={150} size={84} /></div><div className="layer l1 cube2"><Cube h={330} size={58} /></div>
            <div className="layer l2"><div className="art-card"><div className="cover" style={{ '--h': 150 }}><SkillCover skill={SK[8]} /><span className="lvl">{t('lv_Expert')}</span></div>
              <div className="ob"><div className="who"><Avatar u={demoT} size={24} /><span>{L(demoT.name)}</span><Icon n="verified" className="vf" /></div><h3>{L(SK[8].name)}</h3>
                <div className="meta"><Stars {...st.rating(5)} /></div><div className="of"><span className="muted">{t('from')}</span><Credit n={demoO.price} /><span className="muted">{t('per_session')}</span></div></div></div></div>
            <div className="layer l3"><Coin3D size={78} /><Coin3D size={60} /><Coin3D size={46} /></div></>}
          <div className="art-pill a2"><span className="okd"><Icon n="check" /></span><span><b style={{ display: 'block' }}>{t('art_confirmed')}</b><span className="muted small">{st.fD(d2, { weekday: 'short', day: 'numeric', month: 'short' })} · {st.tm(d2)}</span></span></div>
          <div className="art-pill a3"><Coin /><span><b>+{nf(3)}</b> <span className="muted">{t('art_earned')}</span></span></div>
          <div className="art-pill a4"><span className="stack">{[1, 3, 4, 7, 9].map((i) => <Avatar key={i} u={st.user(i)} size={32} />)}<span>+{nf(MEMBERS - 5)}</span></span></div>
        </div>
      </div></section>

      {next && <div className="wrap"><div className="nextbar"><DBox d={next.r.start} />
        <div className="grow"><div className="eyebrow">{t('next_session')}</div><b style={{ fontSize: 17 }}>{L(SK[st.offer(next.r.offer).skill].name)}</b> <span className="muted">{t('with')} {L(st.user(next.r.from === st.me.id ? next.r.to : next.r.from).name)}</span>
          <div className="muted small">{st.dLong(next.r.start)} · {st.tm(next.r.start)} – {st.tm(next.r.end)}</div></div>
        <button className="btn filled" onClick={() => { navigator.clipboard?.writeText(next.s.link).catch(() => {}); st.toast(t('link_copied')) }}><Icon n="video" />{t('join')}</button></div></div>}

      <section className="wrap sec"><div className="sec-h"><h2>{t('browse_cat')}</h2></div>
        <div className="cgrid">{CATS.map((c) => <button key={c.id} className="ctile" style={{ '--h': c.h }} onClick={() => nav(`/explore?cat=${c.id}`)}>
          <Cat3D cat={c} /><span><b>{L(c)}</b><small>{pl(others.filter((o) => SK[o.skill].cat === c.id).length, 'teachers')}</small></span></button>)}</div></section>
      <section className="wrap sec"><div className="sec-h"><h2>{t('top_teachers')}</h2><Link className="btn text" to="/explore">{t('see_all')}<Icon n="chev" className="flip" /></Link></div>
        <div className="ogrid">{top.map((o) => <OfferCard key={o.id} o={o} />)}</div></section>
      {rec.length > 0 && <section className="wrap sec"><div className="sec-h"><div><h2>{t('rec')}</h2><p className="muted">{t('rec_sub')}</p></div><Link className="btn text" to="/wishlist">{t('nav_wishlist')}<Icon n="chev" className="flip" /></Link></div>
        <div className="ogrid">{rec.map((o) => <OfferCard key={o.id} o={o} />)}</div></section>}
      <section className="how"><div className="wrap"><h2>{t('how')}</h2><p className="muted" style={{ marginTop: 4 }}>{t('how_sub')}</p>
        <div className="steps">{[1, 2, 3].map((n) => <div className="step" key={n}><div className="num">{nf(n)}</div>
          <div className="step-art" style={{ '--h': [220, 45, 150][n - 1] }}>{has.has(`step-${n}.png`) ? <Img n={`step-${n}.png`} /> : n === 2 ? <><Coin3D size={110} /><Coin3D size={64} /></> : <span className="ic3 xl" style={{ '--h': [220, 45, 150][n - 1] }}><Icon n={n === 1 ? 'school' : 'star'} /></span>}</div>
          <h3>{t(`how${n}t`)}</h3><p>{t(`how${n}d`)}</p></div>)}</div></div></section>
      <section className="wrap sec"><div className="stats">{[[nf(MEMBERS), 'stat_members'], [nf(SK.length), 'stat_skills'], [nf(3860), 'stat_sessions'], [nf(4.8), 'stat_rating']].map(([v, k]) => <div key={k}><b>{v}</b><span className="muted">{t(k)}</span></div>)}</div></section>
      <section className="wrap sec"><div className="cta"><div className="grow"><h2>{t('cta_t')}</h2><p>{t('cta_d')}</p></div>
        <div className="cta-art" aria-hidden="true">{has.has('cta-teach.png') ? <Img n="cta-teach.png" /> : <><span style={{ position: 'absolute', insetInlineStart: 0, top: 6 }}><Cube h={45} size={70} /></span><span style={{ position: 'absolute', insetInlineStart: 70, top: 30 }}><Coin3D size={84} /></span></>}</div>
        <Link className="btn white lg" to="/teaching">{t('cta_b')}</Link></div></section>
    </>
  )
}
