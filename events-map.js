/* Events & map page: the society events calendar and the campus walking map. */

/* ---------- Calendar ---------- */
let calY = new Date().getFullYear(), calM = new Date().getMonth(), selDay = null;
function renderCal(){
  const first = new Date(calY, calM, 1), off = (first.getDay() + 6) % 7, days = new Date(calY, calM + 1, 0).getDate(), today = todayStr();
  $('calTitle').textContent = first.toLocaleDateString('en-GB', {month:'long', year:'numeric'});
  let h = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => `<div class="dow">${d}</div>`).join('');
  for (let i = 0; i < off; i++) h += '<div class="day out"></div>';
  for (let n = 1; n <= days; n++) {
    const d = ymd(new Date(calY, calM, n)), evs = allEvents().filter(e => evOn(e, d) && !disputed(e));
    h += `<button type="button" class="day${d === today ? ' today' : ''}${d === selDay ? ' sel' : ''}" data-day="${d}" aria-label="${n} ${MON[calM]}${evs.length ? ', ' + evs.length + ' event' + (evs.length > 1 ? 's' : '') : ''}"><b>${n}</b>${evs.slice(0, 2).map(e => `<i class="${e.src === 'student' ? 'u' : ''}">${esc(e.title)}</i>`).join('')}${evs.length > 2 ? `<small>+${evs.length - 2}</small>` : ''}</button>`;
  }
  $('calGrid').innerHTML = h;
  const list = allEvents().filter(e => selDay ? evOn(e, selDay) : evInMonth(e, calY, calM)).sort((a, b) => (a.start || a.month).localeCompare(b.start || b.month));
  $('evTitle').textContent = selDay ? parse(selDay).toLocaleDateString('en-GB', {weekday:'long', day:'numeric', month:'long'}) : 'Events in ' + first.toLocaleDateString('en-GB', {month:'long'});
  $('evAll').hidden = !selDay;
  $('evList').innerHTML = list.length ? list.map(evCard).join('') : `<p class="empty">No events listed${selDay ? ' on this day' : ' this month'} yet. Know of one? Add it below.</p>`;
}
const moveCal = n => { calM += n; if (calM < 0) { calM = 11; calY--; } if (calM > 11) { calM = 0; calY++; } selDay = null; renderCal(); };
$('calPrev').addEventListener('click', () => moveCal(-1));
$('calNext').addEventListener('click', () => moveCal(1));
$('calToday').addEventListener('click', () => { calY = new Date().getFullYear(); calM = new Date().getMonth(); selDay = null; renderCal(); });
$('evAll').addEventListener('click', () => { selDay = null; renderCal(); });
$('calGrid').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (!b) return; selDay = selDay === b.dataset.day ? null : b.dataset.day; renderCal(); });

function submitEvent(form){
  const v = i => $(i).value.trim();
  addedEvents.unshift({id:'ue-' + Date.now(), src:'student', mine:true, title:v('eTitle'), org:v('eOrg'), start:v('eDate'), time:v('eTime'), place:v('ePlace'), price:v('ePrice'), agree:0, dispute:0, lastConfirmedAt:Date.now(), by:'You'});
  if (!persist()) { addedEvents.shift(); return; }
  const d = parse(v('eDate')); calY = d.getFullYear(); calM = d.getMonth(); selDay = null;
  form.reset(); renderCal(); hot.snap(); toast('Event added as Unverified. Classmates can confirm it.');
}
$('evForm').addEventListener('submit', e => { e.preventDefault(); requireVerified(() => submitEvent(e.target)); });

/* ---------- Map ---------- */
function directions(path){
  const pts = path.map(n => NODES[n]), steps = [];
  const heading = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1]; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'); };
  let segStart = 0;
  for (let i = 1; i < pts.length; i++) {
    const last = i === pts.length - 1, turnHere = !last && heading(pts[i-1], pts[i]) !== heading(pts[i], pts[i+1]);
    if (turnHere || last) {
      let len = 0; for (let k = segStart; k < i; k++) len += Math.hypot(pts[k+1][0] - pts[k][0], pts[k+1][1] - pts[k][1]);
      steps.push({h: heading(pts[segStart], pts[i]), m: Math.round(len * M_PER_UNIT / 5) * 5 || 5});
      segStart = i;
    }
  }
  const turn = (a, b) => { const o = ['north', 'east', 'south', 'west']; return (o.indexOf(b) - o.indexOf(a) + 4) % 4 === 1 ? 'right' : 'left'; };
  return steps.map((s, i) => i === 0 ? `Leave ${esc(NODES_LABEL(path[0]))} heading ${s.h} for about ${s.m} m` : `Turn ${turn(steps[i-1].h, s.h)} and walk ${s.h} for about ${s.m} m`)
    .concat(`Arrive at ${esc(ROOMS[path.at(-1)]?.name || NODES_LABEL(path.at(-1)))}`);
}

const fromSel = $('from'), toSel = $('to');
const opt = b => `<option value="${b.id}">${esc(b.name)}${b.sub && !b.off ? ' (' + esc(b.sub) + ')' : ''}</option>`;
fromSel.innerHTML = BUILDINGS.filter(b => !b.off && !b.green).map(opt).join('');
toSel.innerHTML = `<option value="nearest">Nearest prayer space</option>` + BUILDINGS.filter(b => !b.off).map(opt).join('');
{ const s = mapState(); fromSel.value = s.from; toSel.value = s.to; if (!fromSel.value) fromSel.value = 'north'; }

function renderMap(){
  const from = NODES[fromSel.value] ? fromSel.value : (fromSel.value = 'north');
  const to = toSel.value === 'nearest' ? nearestPrayer(from).id : (NODES[toSel.value] ? toSel.value : 'univ');
  const r = from === to ? {path:[from], m:0, min:0} : route(from, to);
  const line = (p, q) => `<line class="walk" x1="${NODES[p][0]}" y1="${NODES[p][1]}" x2="${NODES[q][0]}" y2="${NODES[q][1]}"/>`;
  $('map').innerHTML = `
    <path class="road" d="M0 13 H760"/><text x="250" y="18" class="s" style="fill:var(--ink)">Jalan Lagoon Selatan</text>
    <path class="road" d="M744 0 V880"/><text x="738" y="330" class="s" style="fill:var(--ink)" transform="rotate(90 738 330)">Jalan PJS 11/15</text>
    ${EDGES.map(([p, q]) => line(p, q)).join('')}
    <rect class="closed" x="40" y="532" width="160" height="30" rx="6"/><text class="s" x="48" y="552" style="fill:var(--bad)">Closed for renovation</text>
    <text class="s" x="132" y="300">Taxi stand</text>
    ${GATES.map(g => `<text class="s" x="${J[g][0] + 6}" y="${J[g][1] - 8}">Gate</text>`).join('')}
    ${BUILDINGS.map(b => `<g data-b="${b.id}"><rect class="b${b.green ? ' green' : ''}${b.pray ? ' pray' : ''}${b.id === from ? ' start' : ''}${b.id === to ? ' dest' : ''}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10"><title>${esc(b.name)}</title></rect>
      <text x="${b.x + 10}" y="${b.y + 24}">${esc(b.name)}</text>${b.sub ? `<text class="s" x="${b.x + 10}" y="${b.y + 42}">${esc(b.sub)}</text>` : ''}</g>`).join('')}
    ${r.path.length > 1 ? `<polyline class="route" points="${r.path.map(n => NODES[n].join(',')).join(' ')}"/>` : ''}
    <circle cx="${NODES[from][0]}" cy="${NODES[from][1]}" r="11" fill="var(--blue)" stroke="#fff" stroke-width="4"/>
    <text x="${NODES[from][0] + 14}" y="${NODES[from][1] + 20}" style="fill:var(--blue);font-weight:700">You</text>
    <path d="M${NODES[to][0]} ${NODES[to][1]} l-11 -20 a12 12 0 1 1 22 0 z" fill="var(--sun)" stroke="#fff" stroke-width="2"/>
    <line x1="30" y1="866" x2="141" y2="866" stroke="var(--mute)" stroke-width="2"/><text x="148" y="871" class="s">≈ 50 m</text>`;
  $('rsum').innerHTML = from === to ? '<span>You are already here.</span>'
    : `<b>${r.min} min walk</b><span>About ${r.m} m to ${esc(ROOMS[to]?.name || NODES_LABEL(to))}</span>`;
  $('dirs').innerHTML = from === to ? '' : directions(r.path).map(s => `<li>${s}</li>`).join('');
  const list = Object.keys(ROOMS).map(id => ({id, ...route(from, id)}));
  $('plist').innerHTML = list.map(x => { const k = byId(ROOMS[x.id].kb);
    return `<div class="pitem${x.id === to ? ' on' : ''}"><div><b>${esc(ROOMS[x.id].name)}</b><small>${esc(ROOMS[x.id].note)} · ${x.min} min, ${x.m} m</small></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${k ? badge(k) : ''}<button class="vote" type="button" data-route="${x.id}">Route</button></div></div>`; }).join('')
    + OFFSITE.map(o => `<div class="pitem"><div><b>${esc(o.name)}</b><small>${esc(o.note)} · listed by Sunway University</small></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="badge official">Official</span><a class="vote" style="text-decoration:none;display:inline-grid;place-items:center" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q)}" target="_blank" rel="noopener">Open in Maps</a></div></div>`).join('');
}
const keepMap = () => saveMap(fromSel.value, toSel.value);
fromSel.addEventListener('change', () => { renderMap(); keepMap(); });
toSel.addEventListener('change', () => { renderMap(); keepMap(); });
$('map').addEventListener('click', e => {
  const g = e.target.closest('[data-b]'); if (!g || !fromSel.querySelector(`option[value="${g.dataset.b}"]`)) return;
  fromSel.value = g.dataset.b; renderMap(); keepMap(); toast('Starting point set to ' + NODES_LABEL(g.dataset.b) + '.');
});
/* app.js calls this for any "Show route" button on this page */
function showRoute(id){
  toSel.value = id; if (!toSel.value) toSel.value = 'nearest';
  renderMap(); keepMap();
  $('map').scrollIntoView({behavior:smooth(), block:'center'});
}

pageRender = () => { renderCal(); renderMap(); };
const hot = hotKeep(['eTitle', 'eOrg', 'eDate', 'eTime', 'ePlace', 'ePrice']);
boot(d => {
  hot.restore(d);
  renderCal(); renderMap();
  let go = null; try { go = sessionStorage.getItem(LS + '.goRoute'); sessionStorage.removeItem(LS + '.goRoute'); } catch(e){}
  if (go) showRoute(go);
  if (location.hash === '#addev') { const det = document.querySelector('details.addev'); det.open = true; det.scrollIntoView({behavior:smooth()}); }
  hot.snap();
});
