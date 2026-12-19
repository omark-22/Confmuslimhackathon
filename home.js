/* Home page: the campus assistant chat and the trust summary. */

/* ---------- Search: question -> topic -> ranked claims ---------- */
const STOP = new Set('a an the is are was were be to of in on at for from by with and or i me my we you can could do does did how what where when which who why it its there this that any some get go find near nearest best after before am pm about open opens still'.split(' '));
const norm = w => w.replace(/'s$/,'').replace(/(ies)$/,'y').replace(/([^s])s$/,'$1');
const words = s => String(s).toLowerCase().replace(/[^a-z0-9\- ]+/g,' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(norm);
const KW = Object.fromEntries(Object.entries(KEYWORDS).map(([t, s]) => [t, new Set(words(s))]));

function search(q){
  const qw = words(q);
  if (!qw.length) return null;
  const score = {};
  for (const t in KW) score[t] = qw.filter(w => KW[t].has(w)).length * 3;
  const match = k => { const kw = new Set(words(k.claim + ' ' + k.place + ' ' + (k.tags || ''))); return qw.filter(w => kw.has(w)).length; };
  for (const k of all()) score[k.topic] += match(k);
  const topic = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
  if (!score[topic]) return null;

  const items = all().filter(k => k.topic === topic).map(k => ({k, m: match(k)}));
  const rank = {official:0, verified:1, unverified:2};
  const official = items.find(i => i.k.src === 'official')?.k;
  const students = items.filter(i => i.k.src === 'student')
    .sort((a, b) => (b.m - a.m) || (rank[tier(a.k)] - rank[tier(b.k)]) || (counts(b.k).agree - counts(a.k).agree));

  // A strongly matching verified report can lead (e.g. "late night food"), but never a contradicting one.
  let primary = official;
  const lead = students.find(i => tier(i.k) === 'verified' && !i.k.conflict && i.m >= 2);
  if (!primary || (lead && lead.m > (items.find(i => i.k === official)?.m || 0) + 1)) primary = lead?.k || students[0]?.k;

  const others = items.filter(i => i.k !== primary && (i.k.src === 'official' || !disputed(i.k) || i.m > 0))
    .sort((a, b) => (b.m - a.m) || (rank[tier(a.k)] - rank[tier(b.k)]))
    .slice(0, 3).map(i => i.k);
  return {topic, primary, others};
}

function eventsReply(){
  const t = todayStr(), up = allEvents().filter(e => e.start && evEnd(e) >= t && !disputed(e)).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 3);
  const recent = allEvents().filter(e => e.start && evEnd(e) < t).sort((a, b) => b.start.localeCompare(a.start)).slice(0, 2);
  const open = `<a class="link" href="events-map.html#events">Open the events calendar</a>`;
  if (up.length) return `<div class="bubble">Coming up. Tap a card for details.</div><div class="minirow">${up.map(mini).join('')}</div>${open}`;
  return `<div class="bubble">No society events are listed after today in Sunway's public listings yet. The most recent ones were (tap for details):</div><div class="minirow">${recent.map(mini).join('')}</div>
    ${open} · <a class="link" href="events-map.html#addev">Add an event you know about</a>`;
}

function botReply(q){
  const lq = q.toLowerCase();
  if (/(time|waktu|when|what time|next|schedule|jadual)/.test(lq) && /(pray|solat|salah|fajr|subuh|duhr|dhuhr|dhur|zuhr|zohor|asr|asar|maghrib|isha|isyak)/.test(lq)) {
    const t = todayTimes(), nx = nextPrayer();
    return `<div class="bubble">Today's prayer times on campus: ${PRAYERS.map(p => `${p.name} <b>${fmt(t[p.id])}</b>`).join(' · ')}.<br>Next is <b>${nx.name}</b> at ${fmt(nx.at)}, in ${countdown(nx.mins)}.
      <br><button class="link" type="button" data-route="nearest">Directions to the nearest prayer space</button> · <button class="link" type="button" data-pray="1">Turn on notifications</button></div>`;
  }
  if (/(lost|found|missing|left my|dropped)/.test(lq)) return `<div class="bubble">Lost something, or found something? Check the Lost &amp; Found board, or post the item there.<br><a class="link" href="lostfound.html">Open Lost &amp; Found</a></div>`;
  if (/(dua|doa|du'a|sunnah|zikr|dhikr)/.test(lq)) return `<div class="bubble">Duas for salah, exams, daily life, travel and food, with Arabic, transliteration and sources.<br><a class="link" href="duas.html">Open Duas &amp; Sunnahs</a></div>`;
  if (/(event|events|happening|society|societies|club|concert|festival|workshop|activit)/.test(lq) && !/(clubs fair|join a club)/.test(lq)) return eventsReply();
  const r = search(q);
  if (!r) return `<div class="bubble">I don't have anything on that yet. If you know the answer from experience, add it and other students can confirm it.
    <br><button class="link" type="button" data-add="" data-claim="${esc(q)}">Add a report about this</button></div>`;
  const t = tier(r.primary);
  const intro = t === 'official' ? `<b>${esc(TOPICS[r.topic])}</b>: the official answer first, then what students report. Tap a card for details.`
    : `There's no official answer for this, but students have reported it. Tap a card for details.`;
  return `<div class="bubble">${intro}</div><div class="minirow">${[r.primary, ...r.others].map(mini).join('')}</div>
    <button class="link" type="button" data-add="${esc(r.topic)}">Know something different? Add a report</button>`;
}

/* ---------- Chat ---------- */
let chat = [];
const log = $('log');
const SUGGEST = ['Where can I print documents after 8 PM?', 'When is the next prayer?', 'What society events are coming up?', 'Is the library open late?', 'Where is the surau?', 'Is parking free on weekends?', 'Where can I get halal food?', 'I lost my umbrella'];

function renderChat(){
  log.innerHTML = `<div class="msg bot"><div class="bubble">Hi! Ask me anything about campus. I'll tell you what's official, what students have confirmed, and what's still unverified.</div></div>`
    + chat.map(m => m.me ? `<div class="msg me">${esc(m.text)}</div>` : `<div class="msg bot">${m.pending ? '<div class="bubble typing"><i></i><i></i><i></i></div>' : botReply(m.q)}</div>`).join('');
  log.scrollTop = log.scrollHeight;
}
function ask(q){
  q = q.trim(); if (!q) return;
  chat.push({me:true, text:q}, {q, pending:true});
  renderChat(); hot.snap();
  setTimeout(() => { chat[chat.length - 1].pending = false; renderChat(); hot.snap(); }, 550);
}
$('chips').innerHTML = SUGGEST.map(s => `<button class="chip" type="button">${esc(s)}</button>`).join('');
$('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) ask(b.textContent); });
$('askForm').addEventListener('submit', e => { e.preventDefault(); const i = $('q'); ask(i.value); i.value = ''; hot.snap(); });

/* "Add a report" from the chat opens the report form on the reports page, pre-filled */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (!a) return;
  try { sessionStorage.setItem(LS + '.prefill', JSON.stringify({topic:a.dataset.add || '', about:a.dataset.claim || ''})); } catch(err){}
  location.href = 'reports.html#add';
});

function renderStats(){
  const st = all().filter(k => k.src === 'student');
  const votes = all().reduce((a, k) => { const c = counts(k); return a + c.agree + c.dispute; }, 0);
  $('stats').innerHTML =
    `<div><b>${all().filter(k => k.src === 'official').length}</b><span>official answers</span></div>
     <div><b>${st.filter(k => tier(k) === 'verified').length}</b><span>community verified</span></div>
     <div><b>${st.filter(k => tier(k) === 'unverified').length}</b><span>awaiting checks</span></div>
     <div><b>${votes}</b><span>student votes</span></div>`;
}

$('trustBox').innerHTML = trustSummary();
pageRender = () => { const keep = log.scrollTop; renderChat(); log.scrollTop = keep; renderStats(); };
const hot = hotKeep(['q'], () => ({chat: chat.filter(m => !m.pending)}));
boot(d => {
  chat = Array.isArray(d.chat) ? d.chat : [];
  hot.restore(d);
  renderChat(); renderStats(); hot.snap();
});
