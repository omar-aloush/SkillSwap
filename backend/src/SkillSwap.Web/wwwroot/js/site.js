// Small progressive enhancements. Every action also works as a normal link or form without JavaScript.
(() => {
  // close an open menu when clicking elsewhere or pressing Escape
  document.addEventListener('click', (e) => document.querySelectorAll('details.dd[open]').forEach((d) => { if (!d.contains(e.target)) d.removeAttribute('open') }))
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    document.querySelectorAll('details.dd[open]').forEach((d) => d.removeAttribute('open'))
    const close = document.querySelector('a.scrim'); if (close) location.href = close.href
  })
  // focus the first field of an open dialog
  document.querySelector('.dialog input:not([type=hidden]),.dialog select,.dialog textarea')?.focus()
  // filters submit as soon as they change
  document.querySelectorAll('[data-autosubmit]').forEach((el) => el.addEventListener('change', () => el.form.submit()))
  // copy to clipboard, then show the snackbar text from data-done
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault(); navigator.clipboard?.writeText(b.dataset.copy).catch(() => {}); snack(b.dataset.done || 'Copied')
  }))
  document.querySelectorAll('[data-print]').forEach((b) => b.addEventListener('click', () => print()))
  // star rating picker
  document.querySelectorAll('.spick').forEach((g) => {
    const paint = () => { const v = +(g.querySelector('input:checked')?.value || 0); g.querySelectorAll('label').forEach((l, i) => l.classList.toggle('on', i < v)) }
    g.addEventListener('change', paint); paint()
  })
  // 3D hero follows the mouse
  const art = document.querySelector('.hero .art3d')
  document.querySelector('.hero')?.addEventListener('mousemove', (e) => { if (!art) return; const r = art.getBoundingClientRect()
    art.style.setProperty('--mx', Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2))).toFixed(3))
    art.style.setProperty('--my', Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2))).toFixed(3)) })
  // snackbar
  function snack(msg) { let s = document.querySelector('.snack'); if (!s) { s = document.createElement('div'); s.className = 'snack'; s.setAttribute('role', 'status'); document.body.append(s) }
    s.innerHTML = ''; const t = document.createElement('span'); t.textContent = msg; s.append(t); clearTimeout(snack.t); snack.t = setTimeout(() => s.remove(), 5000) }
  const first = document.querySelector('.snack'); if (first) setTimeout(() => first.remove(), 5000)
  // header border once the page scrolls
  const top = document.querySelector('.top'); const sc = () => top?.classList.toggle('sc', scrollY > 4); addEventListener('scroll', sc, { passive: true }); sc()
})()
