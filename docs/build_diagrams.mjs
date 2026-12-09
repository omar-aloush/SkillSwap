// Builds the ER and schema diagrams (SVG) for the report from the real database schema.
// schema-columns.json is exported from SQL Server (sys.tables / sys.columns / sys.foreign_key_columns).
// Needs Graphviz for WebAssembly:  npm i @viz-js/viz   then   node build_diagrams.mjs
import fs from 'node:fs'
import { instance } from '@viz-js/viz'
import { ENT, REL } from './build_diagrams_data.mjs'

const viz = await instance()
const cols = JSON.parse(fs.readFileSync(new URL('./diagrams/schema-columns.json', import.meta.url)))
const out = (name, dot, engine = 'dot') => fs.writeFileSync(new URL(`./diagrams/${name}.svg`, import.meta.url), viz.renderString(dot, { format: 'svg', engine }))
const FONT = 'fontname="Helvetica"'

// 1. ER overview: entities and relationships only (Chen notation). Positions are planned by hand (inches) so lines barely cross.
{
  const K = 1.3, P = ([x, y]) => `"${(x * K).toFixed(2)},${(y * K).toFixed(2)}!"`
  const POS = { User: [6, 6], Exchange_Request: [11, 6], Exchange_Session: [15, 6], Availability: [9, 8.8], Notification: [8.5, 11.5], Review: [15, 9.5],
    User_Skill: [10.2, 3.4], Skill: [6.5, 2], Wanted_Skill: [3.8, 4], Skill_Category: [6.5, 0.4], Credit_Transaction: [15, 1.2] }
  // diamond position and optional waypoints [parent -> diamond], [diamond -> child]
  const R = {
    contains: { d: [6.5, 1.2] }, offers: { d: [8.1, 4.7] }, offered: { d: [8.4, 2.6] }, wants: { d: [4.9, 5.0] }, wanted: { d: [5.1, 3.0] },
    has: { d: [7.3, 7.6] }, sends: { d: [8.5, 6.75] }, receives: { d: [8.5, 5.3] }, requested: { d: [10.6, 4.7] }, selected: { d: [9.75, 7.75] },
    creates: { d: [13, 6] }, reviewed: { d: [15, 7.75] }, notifies: { d: [7.1, 9.3] }, about_req: { d: [10.7, 9.7] }, about_rev: { d: [12.2, 11] },
    writes: { d: [10.2, 12.6], a: [[5.6, 12.6]], b: [[14.6, 12.6]] }, gets: { d: [10.2, 13.6], a: [[4.9, 13.6]], b: [[15.4, 13.6]] },
    owns: { d: [9, -0.6], a: [[2.6, 6], [2.6, -0.6]], b: [[15, -0.6]] }, generates: { d: [15, 3.6] },
  }
  const lines = [`graph ER { graph [layout=neato, splines=line, outputorder=edgesfirst, pad=0.3, ${FONT}]; node [${FONT}, fontsize=12]; edge [${FONT}, fontsize=12, fontcolor="#0b57d0"];`]
  for (const [t, label] of Object.entries(ENT)) lines.push(`${t} [shape=box, style="filled", fillcolor="#e8f0fe", color="#0b57d0", penwidth=1.6, label="${label}", width=2.1, height=0.55, fontsize=13, pos=${P(POS[t])}];`)
  let w = 0
  const path = (from, pts, to, style, label) => { const ids = [from, ...pts.map((pt) => { const id = `w${w++}`; lines.push(`${id} [shape=point, width=0.01, label="", pos=${P(pt)}];`); return id }), to]
    ids.slice(1).forEach((id, i) => lines.push(`${ids[i]} -- ${id} [${[style, label(i, ids.length - 2)].filter(Boolean).join(', ')}];`)) }
  for (const [id, label, p, pc, c, cc, total] of REL) {
    const r = R[id]
    lines.push(`r_${id} [shape=diamond, style=filled, fillcolor="#fff4d6", color="#b07c00", label="${label}", fontsize=11, margin="0.02,0.02", pos=${P(r.d)}];`)
    // cardinality goes on the segment that touches the entity
    path(p, r.a || [], `r_${id}`, '', (i) => (i === 0 ? `label="${pc}"` : ''))
    path(`r_${id}`, r.b || [], c, total ? 'color="black:invis:black"' : '', (i, n) => (i === n ? `label="${cc}"` : ''))
  }
  lines.push('}')
  out('er-overview', lines.join('\n'))
}

// 2. one attribute diagram per entity (foreign keys are represented by relationships, so they are not drawn as attributes)
const byTable = Object.groupBy(cols, (c) => c.tbl)
for (const [t, label] of Object.entries(ENT)) {
  const lines = [`graph A { graph [layout=neato, overlap=false, sep="+10", pad=0.2, ${FONT}]; node [${FONT}, fontsize=11]; edge [color="#5f6368"];`,
    `e [shape=box, style=filled, fillcolor="#e8f0fe", color="#0b57d0", penwidth=1.6, label="${label}", fontsize=13, width=1.8, height=0.5];`]
  const attrs = byTable[t].filter((c) => !c.fk)
  const user = t === 'User'
  for (const c of attrs) {
    if (user && (c.col === 'first_name' || c.col === 'last_name')) continue
    const name = c.pk ? `<<U>${c.col}</U>>` : `"${c.col}"`
    lines.push(`a_${c.col} [shape=ellipse, label=${name}${c.pk ? ', style=filled, fillcolor="#fff4d6"' : ''}]; e -- a_${c.col} [len=1.3];`)
  }
  if (user) lines.push('a_Name [shape=ellipse, label="Name"]; e -- a_Name [len=1.3]; a_first [shape=ellipse, label="first_name"]; a_last [shape=ellipse, label="last_name"]; a_Name -- a_first [len=1]; a_Name -- a_last [len=1];')
  lines.push('}')
  out(`er-${t.toLowerCase()}`, lines.join('\n'))
}

// 3. relational schema: tables, primary keys (underlined), foreign keys with arrows to the referenced table
{
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const type = (c) => `${c.type}${c.len ? `(${c.len < 0 ? 'max' : c.len})` : ''}${c.nul ? '' : ' NOT NULL'}`
  const lines = [`digraph S { graph [rankdir=LR, nodesep=0.3, ranksep=1.4, pad=0.3, ${FONT}, splines=true]; node [shape=plain, ${FONT}, fontsize=11]; edge [color="#0b57d0", arrowsize=0.7];`]
  for (const [t, rows] of Object.entries(byTable)) {
    const r = rows.map((c) => `<tr><td port="${c.col}_w" align="left">${c.pk ? `<u><b>${c.col}</b></u>` : c.fk ? `<i>${c.col}</i>` : c.col}${c.pk ? ' (PK)' : ''}${c.fk ? ' (FK)' : ''}${c.uq && !c.fk ? ' (UQ)' : ''}</td><td port="${c.col}_e" align="left"><font color="#5f6368">${esc(type(c))}</font></td></tr>`).join('')
    lines.push(`${t} [label=<<table border="0" cellborder="1" cellspacing="0" cellpadding="4" color="#9aa0a6"><tr><td colspan="2" bgcolor="#0b57d0"><font color="white"><b>${t === 'User' ? '[User]' : t}</b></font></td></tr>${r}</table>>];`)
  }
  // drawn from the referenced key (left) to the foreign key (right); the arrow points at the referenced table
  for (const c of cols.filter((c) => c.fk)) { const [rt, rc] = c.fk.split('.'); lines.push(`${rt}:${rc}_e:e -> ${c.tbl}:${c.col}_w:w [dir=back];`) }
  lines.push('}')
  out('schema', lines.join('\n'))
}
console.log('diagrams written')
