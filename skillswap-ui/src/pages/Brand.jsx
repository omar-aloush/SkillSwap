import { useStore } from '../store'
import { CATS } from '../data/seed'
import { Icon, Mark, Coin3D, Orb, Cube, Cat3D, useAssets, Img } from '../components/art'
import { Crumbs } from '../components/ui'

const SWATCH = [['Swap Blue', 'الأزرق الأساسي', '#0B57D0'], ['Deep Blue', 'الأزرق الداكن', '#0842A0'], ['Sky', 'السماوي', '#D3E3FD'], ['Coin Gold', 'الذهبي', '#F6B400'],
  ['Mint', 'النعناعي', '#1EA672'], ['Coral', 'المرجاني', '#FF6B57'], ['Ink', 'الحبر', '#1F1F1F'], ['Paper', 'الورقي', '#F8FAFD']]
export default function Brand() {
  const st = useStore(), { t } = st, has = useAssets(), ar = st.lang === 'ar'
  const wm = has.has('logo-wordmark.png') ? <Img n="logo-wordmark.png" alt="SkillSwap" style={{ height: 52, width: 'auto' }} /> : <span className="wm"><Mark />SkillSwap</span>
  const icon = (s) => (has.has('logo-3d.png') ? <Img n="logo-3d.png" style={{ width: s, height: s, objectFit: 'contain' }} /> : <Mark size={s} />)
  return (
    <div className="wrap page">
      <Crumbs items={[[t('nav_home'), '/'], [t('brand')]]} />
      <div className="bhero">{icon(140)}<div className="grow"><h1>SkillSwap</h1><p>{t('tagline')}</p><p style={{ fontSize: 15, marginTop: 14 }}>{t('brand_sub')}</p></div>
        <div style={{ position: 'relative', width: 180, height: 160 }} aria-hidden="true"><span style={{ position: 'absolute', top: 0, insetInlineStart: 30 }}><Orb a="#ffe27a" b="#c47a00" size={90} /></span>
          <span style={{ position: 'absolute', bottom: 0, insetInlineStart: 0 }}><Coin3D size={96} /></span><span style={{ position: 'absolute', bottom: 20, insetInlineEnd: 0 }}><Cube h={200} size={70} /></span></div></div>
      <section className="bsec"><h2>{t('b_logo')}</h2><p>{t('b_logo_d')}</p><div className="bgrid">
        <div className="btile">{wm}<span className="muted small">{t('b_on_light')}</span></div><div className="btile dark">{wm}<span className="small" style={{ opacity: 0.7 }}>{t('b_on_dark')}</span></div>
        <div className="btile blue">{wm}<span className="small" style={{ opacity: 0.8 }}>{t('b_on_brand')}</span></div><div className="btile">{icon(96)}<span className="muted small">{t('b_app')}</span></div></div></section>
      <section className="bsec"><h2>{t('b_color')}</h2><p>{t('b_color_d')}</p><div className="bgrid">{SWATCH.map(([e, a, h]) =>
        <button key={h} className="sw" onClick={() => { navigator.clipboard?.writeText(h).catch(() => {}); st.toast(t('copied', { c: h })) }}><i style={{ background: h }} /><div><b>{ar ? a : e}</b><span>{h}</span></div></button>)}</div></section>
      <section className="bsec"><h2>{t('b_type')}</h2><p>{t('b_type_d')}</p><div className="tyrow">
        <div className="ty" dir="ltr" style={{ fontFamily: "'DM Sans',sans-serif" }}><div className="big">Aa</div><h3 style={{ marginTop: 12 }}>DM Sans</h3><div className="w">{['Regular', 'Medium', 'Semibold', 'Bold'].map((w, i) => <span key={w} style={{ fontWeight: 400 + i * 100 }}>{w}</span>)}</div></div>
        <div className="ty" dir="rtl" style={{ fontFamily: "'IBM Plex Sans Arabic',sans-serif" }}><div className="big">أب</div><h3 style={{ marginTop: 12 }}>IBM Plex Sans Arabic</h3><div className="w">{['عادي', 'متوسط', 'شبه عريض', 'عريض'].map((w, i) => <span key={w} style={{ fontWeight: 400 + i * 100 }}>{w}</span>)}</div></div></div></section>
      <section className="bsec"><h2>{t('b_3d')}</h2><p>{t('b_3d_d')}</p><div className="s3d">{CATS.map((c) => <Cat3D key={c.id} cat={c} />)}<Coin3D size={80} /><Orb size={80} /><Cube h={150} size={70} /></div>
        <div className="rules"><div className="rule"><b><Icon n="check" />{t('r1')}</b></div><div className="rule"><b><Icon n="check" />{t('r2')}</b></div><div className="rule no"><b><Icon n="close" />{t('r3')}</b></div></div></section>
    </div>
  )
}
