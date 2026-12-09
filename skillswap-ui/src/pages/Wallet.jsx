import { useStore } from '../store'
import { SK } from '../data/seed'
import { Icon, Coin, Coin3D } from '../components/art'
import { PageHead } from '../components/ui'

export default function Wallet() {
  const st = useStore(), { t, L, nf } = st
  const mine = st.ledger.filter((x) => x.user === st.me.id).sort((a, b) => b.date - a.date)
  const sign = (x) => (x.type === 'Debit' || (x.type === 'AdminAdjustment' && x.dir < 0) ? -1 : 1)
  const earned = mine.filter((x) => sign(x) > 0).reduce((a, b) => a + b.amt, 0), spent = mine.filter((x) => sign(x) < 0).reduce((a, b) => a + b.amt, 0)
  const detail = (x) => {
    if (x.type === 'Bonus') return t('welcome_bonus')
    if (x.type === 'AdminAdjustment') return `${t('admin_adj')}${x.note ? ` · ${x.note}` : ''}`
    const r = st.reqs.find((q) => q.id === x.session); if (!r) return '—'
    return t(x.type === 'Credit' ? 'taught_x' : 'learned_x', { skill: L(SK[st.offer(r.offer).skill].name), name: L(st.user(x.type === 'Credit' ? r.from : r.to).name) })
  }
  return (
    <div className="wrap page">
      <PageHead title={t('nav_wallet')} sub={t('wallet_sub')} />
      <div className="wal">
        <div className="balcard"><div className="bal-art"><Coin3D size={96} /></div><div style={{ opacity: 0.85 }}>{t('balance')}</div><b><Coin />{nf(st.me.bal)}</b><div style={{ opacity: 0.85 }}>{t('avail_credits')}</div></div>
        <div className="kpi"><div className="l">{t('earned')}</div><b className="pos">+{nf(earned)}</b></div>
        <div className="kpi"><div className="l">{t('spent')}</div><b>−{nf(spent)}</b></div>
      </div>
      <div className="two">
        <div className="panel"><div className="panel-h"><h2>{t('history')}</h2></div>
          <div style={{ overflowX: 'auto' }}><table className="table"><thead><tr><th>{t('date')}</th><th>{t('details')}</th><th>{t('type')}</th><th className="end">{t('amount')}</th></tr></thead>
            <tbody>{mine.map((x) => <tr key={x.id}><td className="muted">{st.fD(x.date, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td>{detail(x)}</td><td>{t('tx_' + x.type)}</td>
              <td className={`end ${sign(x) < 0 ? 'neg' : 'pos'}`}><bdi>{sign(x) < 0 ? '−' : '+'}{nf(x.amt)}</bdi></td></tr>)}</tbody></table></div></div>
        <div className="panel"><div className="panel-h"><h2>{t('how_credits')}</h2></div>{['hc1', 'hc2', 'hc3'].map((k) => <div className="hc" key={k}><Icon n="check" /><span>{t(k)}</span></div>)}<div style={{ height: 8 }} /></div>
      </div>
    </div>
  )
}
