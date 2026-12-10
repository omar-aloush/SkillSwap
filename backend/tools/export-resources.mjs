// One-off export of the bilingual catalogue, UI strings and icons into JSON for the Razor Pages app.
// Database ids are 1-based; the catalogue order is the same order used to generate database/02_seed_data.sql.
//   node tools/export-resources.mjs   (run from backend/)
import fs from 'node:fs'
const ui = new URL('../../skillswap-ui/src/', import.meta.url)
const { CATS, SK, COUNTRIES, TZ, LANGS, RT, buildSeed } = await import(new URL('data/seed.js', ui))
const { TR, PL } = await import(new URL('i18n.js', ui))
const { P } = await import(new URL('icons.js', ui))
const seed = buildSeed()
const out = new URL('../src/SkillSwap.Web/Resources/', import.meta.url)
const reviews = Object.fromEntries([...RT.map((r) => [r.en, r.ar]), ['Motivated and punctual learner. A pleasure to teach.', 'متعلّم متحمّس وملتزم بالوقت. كان تدريسه متعة.']])
const catalog = {
  cats: CATS.map((c) => ({ id: c.id + 1, en: c.en, ar: c.ar, icon: c.icon, h: c.h, slug: c.slug })),
  skills: SK.map((s) => ({ id: s.id + 1, en: s.name.en, ar: s.name.ar, cat: s.cat + 1, descEn: s.desc.en, descAr: s.desc.ar, slug: s.slug })),
  countries: COUNTRIES.map((c) => ({ en: c.en, ar: c.ar })), tz: TZ, langs: LANGS.map((l) => ({ en: l.en, ar: l.ar })),
  users: seed.users.map((u) => ({ email: u.email, en: u.name.en, ar: u.name.ar, langs: u.langs, since: u.since, c: u.c, role: u.role })),
  heads: Object.fromEntries(seed.users.map((u) => [u.head.en, u.head.ar])), reviews,
}
fs.writeFileSync(new URL('catalog.json', out), JSON.stringify(catalog, null, 1))
fs.writeFileSync(new URL('i18n.json', out), JSON.stringify({ tr: TR, pl: PL }, null, 1))
fs.writeFileSync(new URL('icons.json', out), JSON.stringify(P))
console.log('exported', catalog.skills.length, 'skills,', Object.keys(TR).length, 'strings,', Object.keys(P).length, 'icons')
