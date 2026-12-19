/* Student reports page: the board of reports, filters, and the submit form. */
const cards = $('cards');
let tierF = 'all';
const topicSel = $('topicFilter'), fTopic = $('fTopic'), claimEl = $('fClaim');
topicSel.innerHTML = '<option value="">All topics</option>' + Object.entries(TOPICS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
fTopic.innerHTML = Object.entries(TOPICS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');

function boardRows(){
  const s = $('search').value.toLowerCase().trim(), tp = topicSel.value;
  return all().filter(k => k.src === 'student')
    .filter(k => !tp || k.topic === tp)
    .filter(k => !s || (k.claim + ' ' + k.place + ' ' + TOPICS[k.topic]).toLowerCase().includes(s))
    .filter(k => tierF === 'all' || (tierF === 'stale' ? isStale(k) : tierF === 'disputed' ? disputed(k) : tierF === 'unverified' ? tier(k) === 'unverified' && !disputed(k) : tier(k) === tierF))
    .sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || (counts(b).lastConfirmedAt || 0) - (counts(a).lastConfirmedAt || 0) || counts(b).agree - counts(a).agree);
}
function renderBoard(){
  const rows = boardRows();
  cards.innerHTML = rows.length ? rows.map(k => {
    const c = counts(k), n = c.agree + c.dispute, pct = n ? Math.round(c.agree / n * 100) : 0;
    return `<article class="card" id="r-${esc(k.id)}">
      <div class="top">${badge(k)}<span class="topic">${esc(TOPICS[k.topic])}</span></div>
      <p>${esc(k.claim)}</p>
      <div class="where">${esc(k.place || 'Location not given')}</div>
      <div class="bar" title="${pct}% agree"><i style="width:${pct}%"></i></div>
      <div class="meta">${n ? pct + '% agree' : 'No votes yet'} · ${confirmedLine(k)} · ${esc(k.by || 'Anonymous student')}</div>
      ${voteRow(k)}
    </article>`;
  }).join('') : '<p class="empty">No reports match. Try another filter, or add one.</p>';
}

$('search').addEventListener('input', renderBoard);
topicSel.addEventListener('change', renderBoard);
$('tierFilter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  tierF = b.dataset.t;
  for (const x of e.currentTarget.children) x.setAttribute('aria-pressed', x === b);
  renderBoard();
});

/* Pitch demo mode toggle */
const demo = $('demo');
demo.checked = demoOn();
demo.addEventListener('change', () => { try { sessionStorage.setItem(LS + '.demo', demo.checked ? '1' : '0'); } catch(e){} refresh(); });

/* ---------- Submitting a report ---------- */
claimEl.addEventListener('input', () => $('count').textContent = claimEl.value.length + ' / 280');
function submitReport(form){
  const topic = fTopic.value, claim = claimEl.value.trim();
  if (claim.length < 12) { toast('Please add a little more detail.'); return; }
  const off = SEED.find(k => k.topic === topic && k.src === 'official');
  added.unshift({
    id: 'u-' + Date.now(), src:'student', topic, claim, mine:true,
    place: $('fPlace').value.trim(),
    by: $('fName').value.trim() || 'Anonymous student',
    agree:0, dispute:0, lastConfirmedAt:Date.now(),
    conflict: $('fConflict').checked && off ? off.id : undefined
  });
  if (!persist()) { added.shift(); return; }
  form.reset(); claimEl.placeholder = 'e.g. The printing room closes at 9 PM on weekends.';
  $('count').textContent = '0 / 280';
  tierF = 'all'; for (const x of $('tierFilter').children) x.setAttribute('aria-pressed', x.dataset.t === 'all');
  topicSel.value = ''; $('search').value = '';
  refresh(); hot.snap();
  toast('Report added as Unverified. Classmates can now confirm it.');
}
$('tipForm').addEventListener('submit', e => { e.preventDefault(); requireVerified(() => submitReport(e.target)); });

/* Pre-fill from "Add a report" in the chat */
function takePrefill(){
  let p = null;
  try { p = JSON.parse(sessionStorage.getItem(LS + '.prefill')); sessionStorage.removeItem(LS + '.prefill'); } catch(e){}
  if (!p) return;
  if (p.topic) fTopic.value = p.topic;
  if (p.about) { claimEl.value = ''; claimEl.placeholder = 'About: ' + p.about; }
  $('add').scrollIntoView({behavior:smooth()});
  setTimeout(() => claimEl.focus({preventScroll:true}), 300);
}

/* Markdown export of the full board */
addEventListener('claude:export', e => e.detail?.setRows?.('#cards', all().filter(k => k.src === 'student').map(k => {
  const c = counts(k); return {Status: LABEL[tier(k)] + (disputed(k) ? ' (disputed)' : ''), Topic: TOPICS[k.topic], Claim: k.claim, Location: k.place, Agree: c.agree, Dispute: c.dispute, 'Last confirmed': c.lastConfirmedAt ? new Date(c.lastConfirmedAt).toISOString().slice(0, 10) : '', 'May be outdated': isStale(k) ? 'Yes' : '', By: k.by};
})));

$('trustBox').innerHTML = trustSummary();
pageRender = renderBoard;
const hot = hotKeep(['fTopic', 'fPlace', 'fClaim', 'fName', 'fConflict']);
boot(d => {
  hot.restore(d);
  $('count').textContent = claimEl.value.length + ' / 280';
  renderBoard(); takePrefill(); hot.snap();
});
