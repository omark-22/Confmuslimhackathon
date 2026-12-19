/* SunLoop shared code: page shell (header, drawer, footer), theme, saved state,
   trust rules, voting, answer and event cards, the details modal, campus walking
   graph, and prayer times with reminders. Every page loads data.js, then this file,
   then its own page script. */

/* ---------- Small helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = id => document.getElementById(id);
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = () => reduceMotion() ? 'auto' : 'smooth';
const PAGE = document.body.dataset.page || 'home';
/* Student email domain for the demo verification (see verifyStudentEmail below) */
const STUDENT_EMAIL_DOMAIN = "imail.sunway.edu.my";
/* localStorage key prefix. Pages used campusloop.v1* before the SunLoop rename; the inline script in
   each page's <head> copies those keys to sunloop.v1* once, before this file runs. */
const LS = 'sunloop.v1';
const VERIFY_KEY = LS + '.verified';
let tt;
function toast(m){ const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }

/* ---------- Page shell: the same header, drawer and footer on every page ---------- */
const NAV = [
  {id:'home', href:'index.html', label:'Ask'},
  {id:'reports', href:'reports.html', label:'Reports'},
  {id:'events', href:'events-map.html', label:'Events & map'},
  {id:'lostfound', href:'lostfound.html', label:'Lost & Found'},
  {id:'duas', href:'duas.html', label:'Duas & Sunnahs'}
];
/* SunLoop mark (also the favicon): an aqua loop around a warm sun. Used inside the app, e.g. the chat header. */
/* SunLoop mark ("Orbit"): the sun with a tilted orbit and one dot travelling round it.
   The orbit uses the theme accent, so it reads on dark and light; the back half of the
   orbit is drawn before the sun and the front half after it. */
const ORBIT = `<g transform="rotate(-24 32 32)"><path d="M5 32A27 10.5 0 0 1 59 32" fill="none" stroke="var(--accent,#66FCF1)" stroke-width="3.6" stroke-linecap="round"/></g>
  <circle cx="32" cy="32" r="12.5" fill="#FFB547"/>
  <circle cx="32" cy="32" r="16.5" fill="none" stroke="#FFB547" stroke-width="1.6" stroke-dasharray="3 4" opacity=".7"/>
  <g transform="rotate(-24 32 32)"><path d="M59 32A27 10.5 0 0 1 5 32" fill="none" stroke="var(--accent,#66FCF1)" stroke-width="3.6" stroke-linecap="round"/><circle cx="59" cy="32" r="4.4" fill="var(--accent,#66FCF1)"/></g>`;
const MARK = (size = 32) => `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${ORBIT}</svg>`;
/* Header lockup: the SunLoop mark plus the wordmark. */
const WORDMARK = `<span class="wm"><span class="s">Sun</span><span class="l">Loop</span></span>`;
const LOGO = `${MARK(38)}${WORDMARK}`;
const navLinks = () => NAV.map((n, i) => `<a href="${n.href}" style="--i:${i}"${n.id === PAGE ? ' aria-current="page"' : ''}>${n.label}</a>`).join('');

function buildShell(){
  const h = $('site-header');
  h.innerHTML = `<div class="wrap">
    <a class="logo" href="index.html" aria-label="SunLoop home">${LOGO}</a>
    <nav class="topnav" aria-label="Main">${navLinks()}</nav>
    <div class="pray" id="pray">
      <button class="hbtn" id="prayBtn" type="button" aria-expanded="false" aria-controls="prayPop">
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M13.5 3.2A7.5 7.5 0 1 0 16.8 15 6 6 0 0 1 13.5 3.2z" fill="#FFB547"/></svg>
        <span id="prayNext">Prayer times</span>
      </button>
      <div class="pop" id="prayPop">
        <div class="pop-in">
          <h3>Prayer times today</h3>
          <ul class="times" id="times"></ul>
          <label class="row"><input type="checkbox" id="rOn"> Notify me before each prayer</label>
          <label class="row" style="display:block">How early
            <select id="rMin"><option value="0">At the time of prayer</option><option value="5">5 minutes before</option><option value="10" selected>10 minutes before</option><option value="15">15 minutes before</option></select>
          </label>
          <div class="votes"><button class="vote" type="button" id="rTest">Test it</button><button class="vote" type="button" data-route="nearest">Nearest musolla</button></div>
          <p class="hint" id="rNote" style="margin-top:10px">Bandar Sunway, JAKIM-style angles. May differ from e-Solat by a minute or two. Reminders work while a SunLoop page is open.</p>
        </div>
      </div>
    </div>
    <button class="hbtn" id="theme" type="button" aria-label="Switch to dark mode"></button>
    <button class="hbtn menu" id="menuBtn" type="button" aria-expanded="false" aria-controls="drawer" aria-label="Open menu">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg><span>Menu</span>
    </button>
  </div>
  <div class="progress" id="progress" aria-hidden="true"></div>`;
  document.querySelectorAll('[data-mark]').forEach(el => { el.outerHTML = MARK(+el.dataset.mark || 26); });
  $('site-footer').innerHTML = `<div class="wrap">
    <span class="logo">${MARK(34)}${WORDMARK}</span>
    <p class="vstatus" id="vStatus"></p>
    <p>Official answers come from Sunway's public pages, linked in each answer; check them before relying on hours. Student reports, Lost & Found posts and vote counts are demo samples. Everything you add is saved in this browser only; a shared database would make it visible to every student.</p>
    <p class="unofficial">Unofficial student project, not affiliated with Sunway University.</p>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="drawer" id="drawer" hidden>
      <div class="backdrop" data-close></div>
      <div class="dpanel" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="dtop">${WORDMARK}<button class="x" type="button" data-close>Close</button></div>
        <nav aria-label="Main">${navLinks()}</nav>
      </div>
    </div>
    <div class="toast" id="toast" role="status"></div>
    <div class="modal" id="modal" hidden><div class="sheet" role="dialog" aria-modal="true" aria-label="Details"><button class="x" type="button" id="mClose">Close</button><div id="mBody"></div></div></div>
    <div class="ping" id="ping" role="alert" aria-live="assertive"></div>
    <div class="modal" id="verify" hidden><div class="sheet vsheet" role="dialog" aria-modal="true" aria-labelledby="vTitle" aria-describedby="vDemo">
      <button class="x" type="button" data-vclose>Cancel</button>
      <h3 id="vTitle">Verify your student email</h3>
      <p class="demo-tag" id="vDemo">Demo verification, not secure yet. It only checks the address ends in @${STUDENT_EMAIL_DOMAIN}; no email is sent.</p>
      <p class="hint">Only Sunway students can post, so classmates know reports and items come from campus.</p>
      <form id="vForm" novalidate>
        <label>Student email<input id="vEmail" type="email" autocomplete="email" inputmode="email" placeholder="yourid@${STUDENT_EMAIL_DOMAIN}" required></label>
        <p class="formerr" id="vErr" role="alert"></p>
        <button class="btn" type="submit">Verify and continue</button>
      </form>
    </div></div>`);
}
buildShell();

/* ---------- Student email verification: DEMO PLACEHOLDER, NOT SECURE ----------
   Posting a report, an event or a Lost & Found item asks for a student email first.
   This stub only checks the domain in the browser and remembers the answer in localStorage,
   which anyone can edit. It is a placeholder for the real flow, not a security control. */

/* Returns {ok, email} or {ok:false, reason}. Demo only: a domain check, nothing is sent anywhere. */
function verifyStudentEmail(email){
  const e = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+$/.test(e)) return {ok:false, reason:'Enter an email address, like yourid@' + STUDENT_EMAIL_DOMAIN + '.'};
  if (!e.endsWith('@' + STUDENT_EMAIL_DOMAIN)) return {ok:false, reason:'Use your student email ending in @' + STUDENT_EMAIL_DOMAIN + '.'};
  /* ===================== REAL VERIFICATION PLUGS IN HERE =====================
     Replace the lines below with a server round trip, for example:
       1. POST /api/verify/start   {email}        -> the server emails a one-time code
       2. POST /api/verify/confirm {email, code}  -> the server sets a signed, httpOnly session cookie
     or send the student to the university's SSO (OIDC or SAML) and take the verified email from the
     ID token. Either way the server, not this page, must decide who is verified, and must check the
     session again on every post. Nothing stored in localStorage can be trusted.
     ========================================================================== */
  try { localStorage.setItem(VERIFY_KEY, JSON.stringify({email:e, at:Date.now(), demo:true})); } catch(err){}
  return {ok:true, email:e};
}
function verifiedEmail(){ try { const v = JSON.parse(localStorage.getItem(VERIFY_KEY)); return v?.email && v.email.endsWith('@' + STUDENT_EMAIL_DOMAIN) ? v.email : ''; } catch(e){ return ''; } }
function signOutDemo(){ try { localStorage.removeItem(VERIFY_KEY); } catch(e){} paintVerified(); toast('Signed out of the demo verification.'); }

let vPending = null, vFrom = null;
/* Run action() now if verified, otherwise ask for the student email first and run it after. */
function requireVerified(action){
  if (verifiedEmail()) { action(); return; }
  vPending = action; vFrom = document.activeElement;
  $('vErr').textContent = ''; $('verify').hidden = false; document.body.classList.add('locked');
  setTimeout(() => $('vEmail').focus(), 30);
}
function closeVerify(){ $('verify').hidden = true; document.body.classList.remove('locked'); vPending = null; vFrom?.focus?.(); }
$('verify').addEventListener('click', e => { if (e.target.id === 'verify' || e.target.closest('[data-vclose]')) closeVerify(); });
$('verify').addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeVerify(); return; }
  if (e.key !== 'Tab') return;
  const f = focusables($('verify')); if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
  else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
});
$('vForm').addEventListener('submit', e => {
  e.preventDefault();
  const r = verifyStudentEmail($('vEmail').value);
  if (!r.ok) { $('vErr').textContent = r.reason; $('vEmail').focus(); return; }
  const run = vPending; vPending = null;
  closeVerify(); paintVerified();
  toast('Verified as ' + r.email + ' (demo).');
  run?.();
});
function paintVerified(){
  const el = $('vStatus'); if (!el) return;
  const em = verifiedEmail();
  el.innerHTML = em ? `Posting as ${esc(em)} (demo verification, not secure yet) · <button class="link" type="button" id="vOut">Sign out</button>` : 'Posting needs a student email (demo verification, not secure yet).';
}
document.addEventListener('click', e => { if (e.target.id === 'vOut') signOutDemo(); });
paintVerified();

/* ---------- Scroll reveals (IntersectionObserver; skipped under reduced motion) ---------- */
const io = 'IntersectionObserver' in window && !reduceMotion()
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin:'0px 0px -6% 0px'})
  : null;
function rv(el, i = 0){ if (!io || !el || el.classList.contains('rv')) return; el.classList.add('rv'); el.style.setProperty('--i', i); io.observe(el); }
/* stagger a grid's children the first time it renders; later re-renders (votes, filters) show at once */
function stagger(box){
  if (!io || !box || box.dataset.rvDone) return;
  box.dataset.rvDone = '1';
  [...box.children].forEach((c, i) => rv(c, i % 8));
}
function revealPage(){
  document.querySelectorAll('main .pagehead .wrap > *, main section h2, main section .kicker, main .panel, main aside.form, main .legend .stats').forEach((el, i) => rv(el, i % 4));
}

/* ---------- Mobile drawer: backdrop, Esc, link click, focus trap, focus return ---------- */
const drawer = $('drawer'), menuBtn = $('menuBtn');
const focusables = el => [...el.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
function openDrawer(){
  drawer.hidden = false; document.body.classList.add('locked');
  menuBtn.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => { drawer.classList.add('open'); (drawer.querySelector('[aria-current]') || focusables(drawer)[0])?.focus(); });
}
function closeDrawer(){
  if (drawer.hidden) return;
  drawer.classList.remove('open'); document.body.classList.remove('locked');
  menuBtn.setAttribute('aria-expanded', 'false');
  const done = () => { drawer.hidden = true; };
  reduceMotion() ? done() : setTimeout(done, 220);
  menuBtn.focus();
}
menuBtn.addEventListener('click', () => drawer.hidden ? openDrawer() : closeDrawer());
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.closest('a')) closeDrawer(); });
drawer.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.stopPropagation(); closeDrawer(); return; }
  if (e.key !== 'Tab') return;
  const f = focusables(drawer); if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
matchMedia('(min-width:1181px)').addEventListener('change', e => { if (e.matches) closeDrawer(); });

/* ---------- Saved state (this browser only) ---------- */
let saved = {};
try { saved = JSON.parse(localStorage.getItem(LS)) || {}; } catch(e){}
/* Schema 2 stores lastConfirmedAt timestamps instead of "YYYY-MM-DD" day strings.
   Older saves are migrated in place, once, so nothing a student added is lost. */
const SCHEMA = 2;
const dayToTs = d => { if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return null; const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd, 12).getTime(); };
function migrate(sv){
  if ((sv.v || 1) >= SCHEMA) return false;
  for (const k of [...(sv.added || []), ...(sv.events || [])]) {
    if (k.lastConfirmedAt == null) k.lastConfirmedAt = dayToTs(k.last) ?? Date.now();
    delete k.last;
  }
  for (const x of Object.values(sv.extra || {})) { if (x.last) { x.lastConfirmedAt = dayToTs(x.last); delete x.last; } }
  sv.confirmedAt = sv.confirmedAt || {};
  for (const [id, d] of Object.entries(sv.voteDays || {})) { const t = dayToTs(d); if (t) sv.confirmedAt[id] = t; }
  delete sv.voteDays;
  sv.v = SCHEMA;
  return true;
}
const migrated = migrate(saved);
const added = saved.added || [];          // reports submitted in this browser
const myVotes = saved.votes || {};        // id -> 1 (confirm) | -1 (dispute)
const extra = saved.extra || {};          // demo-mode votes: id -> {agree, dispute, lastConfirmedAt}
const addedEvents = saved.events || [];   // events added in this browser
const confirmedAt = saved.confirmedAt || {}; // id -> when this browser last confirmed it
function persist(){
  try { localStorage.setItem(LS, JSON.stringify({v:SCHEMA, added, votes:myVotes, extra, confirmedAt, events:addedEvents})); return true; }
  catch(e){ toast('This browser\'s storage is full, so that change was not saved.'); return false; }
}

const all = () => [...SEED, ...added];
const allEvents = () => [...EVENTS, ...addedEvents];
const byId = id => [...all(), ...allEvents()].find(k => k.id === id);

/* counts include this browser's vote and any demo votes */
function counts(k){
  const v = myVotes[k.id] || 0, x = extra[k.id] || {};
  return {
    agree: k.agree + (v === 1 ? 1 : 0) + (x.agree || 0),
    dispute: k.dispute + (v === -1 ? 1 : 0) + (x.dispute || 0),
    lastConfirmedAt: Math.max(k.lastConfirmedAt || 0, x.lastConfirmedAt || 0, v === 1 ? confirmedAt[k.id] || 0 : 0) || null
  };
}
if (migrated) persist();

/* ---------- "Is this still true?" ---------- */
/* After this many days with no confirmation, an answer is flagged "May be outdated". */
const STALE_DAYS = 30;
const daysSince = ts => ts ? Math.max(0, Math.floor((Date.now() - ts) / 864e5)) : Infinity;
const isStale = k => daysSince(counts(k).lastConfirmedAt) >= STALE_DAYS;
function ago(ts){
  const n = daysSince(ts);
  return n === Infinity ? 'never' : n === 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago';
}
function confirmedLine(k){
  const c = counts(k), n = c.agree + c.dispute;
  return `Last confirmed ${ago(c.lastConfirmedAt)} · ${n} vote${n === 1 ? '' : 's'}`;
}
const staleBadge = k => isStale(k) ? ` <span class="badge stale">May be outdated</span>` : '';

/* ---------- Trust rules ---------- */
function tier(k){
  if (k.src === 'official') return 'official';
  const c = counts(k), n = c.agree + c.dispute;
  return c.agree >= 5 && c.agree / n >= 0.8 ? 'verified' : 'unverified';
}
function disputed(k){
  if (k.src === 'official') return false;
  const c = counts(k), n = c.agree + c.dispute;
  return c.dispute >= 3 && c.dispute / n >= 0.6;
}
/* a verified student report that contradicts this official answer */
const challengers = k => all().filter(s => s.conflict === k.id && tier(s) === 'verified');
function confidence(k){
  const t = tier(k), c = counts(k);
  if (t === 'official') return challengers(k).length ? 'Medium' : 'High';
  if (t === 'verified') return c.agree >= 10 ? 'High' : 'Medium';
  return 'Low';
}
const LABEL = {official:'Official', verified:'Community verified', unverified:'Unverified'};

/* ---------- Rendering helpers ---------- */
const badge = k => {
  const t = tier(k);
  let b = `<span class="badge ${t}">${LABEL[t]}</span>`;
  if (disputed(k)) b += ` <span class="badge disputed">Disputed</span>`;
  else if (k.conflict) b += ` <span class="badge conflict">Contradicts official</span>`;
  return b + staleBadge(k);
};
const meter = c => `<span class="conf"><span class="meter ${c}" aria-hidden="true"><i></i><i></i><i></i></span>${c}</span>`;

/* Pitch demo mode: every vote click counts as a new student. Kept for this tab across pages. */
const demoOn = () => { try { return sessionStorage.getItem(LS + '.demo') === '1'; } catch(e){ return false; } };

function voteRow(k){
  if (k.mine && !demoOn()) return `<div class="votes"><small>Your report. Classmates will confirm it.</small></div>`;
  const v = demoOn() ? 0 : (myVotes[k.id] || 0), c = counts(k), stale = isStale(k);
  return `${stale ? `<p class="recheck">Nobody has confirmed this for ${STALE_DAYS}+ days. Is this still true? If you have been there recently, tell us.</p>` : ''}<div class="votes">
    <button class="vote up" type="button" data-vote="1" data-id="${esc(k.id)}" aria-pressed="${v === 1}">${stale ? 'Still true' : 'Confirm'} · ${c.agree}</button>
    <button class="vote down" type="button" data-vote="-1" data-id="${esc(k.id)}" aria-pressed="${v === -1}">${stale ? 'It changed' : 'Dispute'} · ${c.dispute}</button>
    <small>${stale ? '' : k.src === 'official' ? 'Is this still true?' : 'Been there?'}</small>
  </div>`;
}

function answerCard(k, primary){
  const t = tier(k), c = counts(k), conf = confidence(k);
  let warn = '';
  if (t === 'official' && challengers(k).length) warn = `<div class="warn">Students have verified a report that contradicts this: “${esc(challengers(k)[0].claim)}” It may be out of date.</div>`;
  else if (disputed(k)) warn = `<div class="warn">Most students who checked say this is wrong. Do not rely on it.</div>`;
  else if (k.conflict && t !== 'verified') warn = `<div class="warn">This contradicts the official answer. It will not replace it unless enough students confirm it.</div>`;
  else if (t === 'unverified') warn = `<div class="warn">Only reported by one student so far. Check before you rely on it.</div>`;
  return `<div class="ans ${primary ? 'primary ' : ''}${disputed(k) ? 'disputed' : t}"><span class="ln"></span>
    <div>${badge(k)}</div>
    <dl class="facts">
      <dt>When</dt><dd>${esc(k.when || 'Not listed')}</dd>
      <dt>Where</dt><dd>${esc(k.place || 'Not given')}</dd>
      <dt>Answer</dt><dd class="claim">${esc(k.claim)}</dd>
      <dt>Source</dt><dd>${k.src === 'official' ? (k.url ? `<a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(k.doc)}</a>` : esc(k.doc)) : 'Student report' + (k.by ? ' by ' + esc(k.by) : '') + (k.sample ? ' (demo sample)' : '')}</dd>
      <dt>Confirmation</dt><dd>${c.agree} student${c.agree === 1 ? '' : 's'} agree${c.agree === 1 ? 's' : ''}${c.dispute ? ', ' + c.dispute + ' dispute' : ''}</dd>
      <dt>Freshness</dt><dd>${confirmedLine(k)}</dd>
      <dt>Confidence</dt><dd>${meter(conf)}</dd>
    </dl>${warn}${k.room ? `<button class="link" type="button" data-route="${esc(k.room)}">Show walking route on the map</button>` : ''}${voteRow(k)}
  </div>`;
}

/* ---------- The four trust tiers: short summary plus a "How it works" expander ---------- */
function trustSummary(){
  return `<div class="tiers" role="list">
    <div class="tier official" role="listitem"><span class="ln"></span><b>Official</b><span>From Sunway's own pages, linked in each answer.</span></div>
    <div class="tier verified" role="listitem"><span class="ln"></span><b>Community verified</b><span>Confirmed by 5+ students with 80% agreement.</span></div>
    <div class="tier unverified" role="listitem"><span class="ln"></span><b>Unverified</b><span>One student's report, shown with a warning.</span></div>
    <div class="tier disputed" role="listitem"><span class="ln"></span><b>Disputed</b><span>3+ disputes and 60% say it is wrong; hidden from answers.</span></div>
  </div>
  <details class="how">
    <summary>How it works</summary>
    <ol class="flow">
      <li class="step" style="--c:var(--unv)"><b>Submitted</b><p>A student adds the place, the claim, and whether it contradicts the official answer. It starts as Unverified.</p></li>
      <li class="step" style="--c:var(--unv)"><b>Checked by peers</b><p>Classmates who have been there tap Confirm or Dispute. Each confirmation resets "Last confirmed".</p></li>
      <li class="step" style="--c:var(--ver)"><b>Community verified</b><p>At 5+ confirmations and 80% agreement it is promoted. At 3+ disputes and 60% disagreement it is marked Disputed and hidden from answers.</p></li>
      <li class="step" style="--c:var(--off)"><b>Official stays official</b><p>Votes never overwrite the university's own answer. A verified report that contradicts it is shown beside it and drops it to Medium confidence.</p></li>
    </ol>
    <div class="rule">
      <div><h3>Confidence</h3><p>High: official and unchallenged, or verified by 10+ students. Medium: verified by 5 to 9, or official but contradicted. Low: unverified.</p></div>
      <div><h3>Is this still true?</h3><p>Every answer shows when it was last confirmed and how many votes it has. After ${STALE_DAYS} days with no confirmation it is marked "May be outdated" and students are asked to re-check it.</p></div>
    </div>
  </details>`;
}

/* ---------- Events helpers ---------- */
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const parse = d => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd || 1); };
const todayStr = () => ymd(new Date());
const evEnd = e => e.end || e.start;
const evOn = (e, d) => e.start && e.start <= d && d <= evEnd(e);
const evInMonth = (e, y, m) => { const k = y + '-' + String(m + 1).padStart(2, '0'); return e.month === k || (e.start && e.start.slice(0, 7) <= k && evEnd(e).slice(0, 7) >= k); };
function whenText(e){
  if (e.month) { const d = parse(e.month + '-01'); return d.toLocaleDateString('en-GB', {month:'long', year:'numeric'}) + ' (day not listed)'; }
  const o = {weekday:'short', day:'numeric', month:'short', year:'numeric'}, a = parse(e.start).toLocaleDateString('en-GB', o);
  return e.end && e.end !== e.start ? a + ' to ' + parse(e.end).toLocaleDateString('en-GB', o) : a;
}
function shortWhen(e){
  if (e.month) return parse(e.month + '-01').toLocaleDateString('en-GB', {month:'long', year:'numeric'});
  const o = {day:'numeric', month:'short'}, a = parse(e.start).toLocaleDateString('en-GB', o);
  return (e.end && e.end !== e.start ? a + '–' + parse(e.end).toLocaleDateString('en-GB', o) : a) + (e.time ? ', ' + e.time : '');
}
function evCard(e){
  const past = (e.month ? e.month + '-31' : evEnd(e)) < todayStr(), d = e.start ? parse(e.start) : null;
  const na = t => `<span class="na">${t}</span>`;
  return `<article class="ev${past ? ' past' : ''}">
    <div class="date">${d ? `<b>${d.getDate()}</b><span>${MON[d.getMonth()]}</span>` : `<b>?</b><span>${MON[parse(e.month + '-01').getMonth()]}</span>`}</div>
    <div>
      <div>${e.src === 'official' ? '<span class="badge official">Public listing</span>' : badge(e)}${past ? ' <span class="badge conflict">Past</span>' : ''}</div>
      <h3>${esc(e.title)}</h3><div class="org">${esc(e.org)}</div>
      <dl class="facts">
        <dt>When</dt><dd>${esc(whenText(e))}${e.time ? ', ' + esc(e.time) : ''}${!e.time ? ' · ' + na('time not listed') : ''}</dd>
        <dt>Where</dt><dd>${e.place ? esc(e.place) : na('Not listed')}</dd>
        <dt>Price</dt><dd>${e.price ? esc(e.price) : na('Not listed in the public listing')}</dd>
        ${e.note ? `<dt>Note</dt><dd>${esc(e.note)}</dd>` : ''}
      </dl>
      ${e.url ? `<a class="src" href="${esc(e.url)}" target="_blank" rel="noopener">Source: ${esc(e.url.replace(/^https?:\/\//, '').split('/')[0])}</a>` : ''}
      ${e.src === 'student' ? voteRow(e) : ''}
    </div>
  </article>`;
}

/* compact card: a status line on top, then When and Where; the details open in the modal */
function mini(k){
  const ev = !!k.title, t = disputed(k) ? 'disputed' : (ev && k.src === 'official' ? 'official' : tier(k));
  const when = ev ? shortWhen(k) : (k.when || 'Not listed'), where = k.place || 'Not listed';
  const what = (ev ? k.title : k.claim) + ' (' + (t === 'disputed' ? 'Disputed' : LABEL[t]) + (!ev && isStale(k) ? ', may be outdated' : '') + ')';
  return `<button type="button" class="mini ${t}" data-open="${esc(k.id)}" aria-label="${esc(what)}. When: ${esc(when)}. Where: ${esc(where)}." title="${esc(what)}">
    <span class="ln"></span><small>When</small><b>${esc(when)}</b><small>Where</small><b>${esc(where)}</b>${!ev && isStale(k) ? '<small class="old">May be outdated</small>' : ''}</button>`;
}

/* ---------- Details modal ---------- */
let modalId = null, modalFrom = null;
function renderModal(){
  const m = $('modal'), k = modalId && byId(modalId);
  if (!k) { m.hidden = true; return; }
  $('mBody').innerHTML = k.title ? evCard(k) : answerCard(k, true);
  m.hidden = false;
}
function openModal(id){ modalFrom = document.activeElement; modalId = id; renderModal(); $('mClose').focus(); }
function closeModal(){ modalId = null; $('modal').hidden = true; modalFrom?.focus?.(); }
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openModal(o.dataset.open); return; }
  if (e.target.id === 'modal' || e.target.id === 'mClose' || (e.target.closest('#modal') && e.target.closest('[data-route],[data-add],[data-go]'))) closeModal();
});
$('modal').addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); return; }
  if (e.key !== 'Tab') return;
  const f = focusables($('modal')); if (!f.length) return;
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
  else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
});

/* The page script sets this; it redraws whatever the page shows after a vote. */
let pageRender = () => {};
function refresh(){ pageRender(); if (modalId) renderModal(); }

/* ---------- Voting (works on every page) ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-vote]'); if (!b) return;
  const id = b.dataset.id, v = +b.dataset.vote, k = byId(id); if (!k) return;
  const before = tier(k) + disputed(k);
  if (demoOn()) {
    const x = extra[id] = extra[id] || {agree:0, dispute:0};
    v === 1 ? x.agree++ : x.dispute++;
    if (v === 1) x.lastConfirmedAt = Date.now();
  } else {
    myVotes[id] = myVotes[id] === v ? 0 : v;
    if (myVotes[id] === 1) confirmedAt[id] = Date.now();
    if (!myVotes[id]) delete myVotes[id];
  }
  persist();
  const after = tier(k) + disputed(k);
  const log = $('log'), keep = log?.scrollTop;
  refresh(); if (log) log.scrollTop = keep;
  document.querySelector(`[data-vote="${v}"][data-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
  if (after !== before) toast(disputed(k) ? 'Now marked as disputed and hidden from answers.' : tier(k) === 'verified' ? 'Promoted to Community verified.' : 'Moved back to Unverified.');
  else toast(v === 1 ? 'Thanks for confirming.' : 'Thanks, your dispute was counted.');
});

/* ---------- Links that cross pages ---------- */
/* "Show route": the map lives on events-map.html, so other pages pass the destination along. */
function goRoute(id){
  if (typeof showRoute === 'function') { showRoute(id); return; }
  try { sessionStorage.setItem(LS + '.goRoute', id); } catch(e){}
  location.href = 'events-map.html#mapsec';
}
document.addEventListener('click', e => {
  const r = e.target.closest('[data-route]');
  if (r) { closePray(); goRoute(r.dataset.route); return; }
  const g = e.target.closest('[data-go]');
  if (g) {
    const el = $(g.dataset.go);
    if (el) el.scrollIntoView({behavior:smooth()});
    else location.href = (g.dataset.page || 'index.html') + '#' + g.dataset.go;
  }
  if (e.target.closest('[data-pray]')) { $('pray').classList.add('open'); $('prayBtn').setAttribute('aria-expanded', 'true'); window.scrollTo({top:0, behavior:smooth()}); }
});

/* ---------- Campus walking graph ----------
   Traced from the campus sign map beside Admissions & Enquiries (north up). Positions are
   written in the sign photo's own pixel coordinates and scaled by SP() into the SVG, so the
   map can be re-checked against the photo. Distances are approximate. */
const SP = (x, y) => [Math.round((x - 255) * 1.3), y - 215];
const M_PER_UNIT = 0.6, WALK_M_PER_MIN = 75;
/* parts: building outlines [x, y, w, h] in sign pixels; lines: label lines; door + link: where it joins the paths */
const BUILDINGS = [
  {id:'sunuapt', name:'SUN-U Apartment', parts:[[393,258,204,114]], lines:['SUN-U','Apartment'], door:[495,372], link:'g3'},
  {id:'sisapt',  name:'SIS Apartment', parts:[[612,275,60,77]], lines:['SIS','Apt.'], small:true, door:[642,352], link:'g4'},
  {id:'sis',     name:'Sunway International School', sub:'Off limits to university students', parts:[[694,258,56,112]], lines:['Sunway','Int\u2019l','School'], small:true, door:[722,370], link:'t2'},
  {id:'lcb',     name:'Le Cordon Bleu Malaysia-Sunway', parts:[[362,528,36,30]], lines:[], label:{x:356, y:520, anchor:'end', lines:['Le Cordon Bleu','Malaysia-Sunway']}, small:true, door:[380,545], link:'l2'},
  {id:'north',   name:'Sunway College', sub:'The Galley · Madeleine Café · The Boulevard', parts:[[400,500,130,125]], lines:['Sunway','College'], door:[505,625], link:'d1'},
  {id:'admin',   name:'Admissions & Enquiries', parts:[[532,545,68,80]], lines:['Admissions','& Enquiries'], small:true, door:[560,625], link:'d1'},
  {id:'grad',    name:'Graduate Centre', sub:'Closed for renovation', parts:[[627,560,63,42]], lines:['Graduate','Centre'], small:true, door:[658,560], link:'r1'},
  {id:'univ',    name:'Sunway University', sub:'Library · Surau (Mezzanine) · Student Hub (B1) · Foyer', parts:[[410,680,35,145],[540,680,40,145],[445,760,95,62]], lines:['Sunway','University'], lab:[492,780], door:[492,680], link:'d1', pray:true},
  {id:'field',   name:'Sun-U Football Field', parts:[[375,860,250,285]], lines:['Sun-U','Football','Field'], lab:[500,990], green:true, door:[470,860], link:'u2'},
  {id:'park',    name:'Car park', sub:'By the football field', parts:[[516,850,40,30]], lines:['P'], pk:true, door:[536,850], link:'u4'},
  {id:'sunu',    name:'SunGym', sub:'Sun-U Residence', parts:[[657,975,68,75]], lines:['SunGym'], small:true, door:[657,1010], link:'c1'}
];
const ROOMS = { univ:{name:'Surau, Mezzanine level, Sunway University', kb:'o-prayer', note:'On campus'} };
const OFFSITE = [
  {name:'Masjid Al-Husna', note:'Near Sunway Pyramid, off campus', q:'Masjid Al-Husna Bandar Sunway'},
  {name:'Masjid Al-Amin', note:'Bandar Sunway, off campus', q:'Masjid Al-Amin Bandar Sunway'}
];
/* path junctions, in sign pixels: Jalan PJS 11/9 on the west (x 345), the Gate 2 and Gate 4 roads,
   the east ring road, and the covered canopy walk (x 632) from Monash up to Sunway Pyramid */
const JS = {a1:[345,240], a2:[345,390], a3:[345,607], a4:[345,663], a5:[345,835], a6:[345,1125], a7:[345,1165],
  t1:[690,240], t2:[690,390], g1:[380,390], g3:[495,390], g2:[605,390], g4:[642,390], e5:[735,390],
  l2:[380,545], l3:[380,663], d1:[500,663], m1:[605,663], k1:[605,518], r1:[660,518], rb:[716,518],
  u2:[470,835], u4:[536,835], rb2:[632,838], e1:[650,822], e2:[662,700], e3:[765,600], e3b:[765,518], e4:[765,450],
  c0:[632,1165], c1:[632,1010], c2:[632,940], c4:[630,650], c5:[700,615], c6:[750,430], s1:[790,1128]};
const J = Object.fromEntries(Object.entries(JS).map(([k, [x, y]]) => [k, SP(x, y)]));
const EDGES = [['a1','a2'],['a2','a3'],['a3','a4'],['a4','a5'],['a5','a6'],['a6','a7'],['a1','t1'],['t1','t2'],
  ['a2','g1'],['g1','g3'],['g3','g2'],['g2','g4'],['g4','t2'],['t2','e5'],['g1','l2'],['l2','l3'],['a4','l3'],['l3','d1'],['d1','m1'],
  ['g2','k1'],['k1','m1'],['k1','r1'],['r1','rb'],['rb','e3b'],['m1','rb2'],['a5','u2'],['u2','u4'],['u4','rb2'],
  ['rb2','e1'],['e1','e2'],['e2','e3'],['e3','e3b'],['e3b','e4'],['e4','e5'],
  ['a7','c0'],['c0','c1'],['c1','c2'],['c2','rb2'],['rb2','c4'],['c4','m1'],['c4','c5'],['c5','c6'],['c6','e5'],['c0','s1']];
const CANOPY = ['c0','c1','c2','rb2','c4','c5','c6'];
const GATES = {a2:'Gate 2', a4:'Gate 4'};
const NODES = {...J};
for (const b of BUILDINGS) { NODES[b.id] = SP(...b.door); EDGES.push([b.id, b.link]); }
const dist = (p, q) => Math.hypot(NODES[p][0] - NODES[q][0], NODES[p][1] - NODES[q][1]);
const ADJ = {};
for (const [p, q] of EDGES) { (ADJ[p] = ADJ[p] || []).push(q); (ADJ[q] = ADJ[q] || []).push(p); }
const isB = id => BUILDINGS.some(b => b.id === id);
function route(from, to){                      // Dijkstra on the walkway graph
  const D = {[from]:0}, prev = {}, todo = new Set(Object.keys(NODES));
  while (todo.size) {
    let u = null; for (const n of todo) if (D[n] != null && (u == null || D[n] < D[u])) u = n;
    if (u == null || u === to) break;
    todo.delete(u);
    for (const v of ADJ[u] || []) { if (isB(v) && v !== to) continue;   // never walk through a building
      const nd = D[u] + dist(u, v); if (D[v] == null || nd < D[v]) { D[v] = nd; prev[v] = u; } }
  }
  const path = [to]; while (path[0] !== from && prev[path[0]]) path.unshift(prev[path[0]]);
  const m = Math.round((D[to] || 0) * M_PER_UNIT);
  return {path, m, min: Math.max(1, Math.round(m / WALK_M_PER_MIN))};
}
const NODES_LABEL = id => BUILDINGS.find(b => b.id === id)?.name || id;
/* the saved "you are at" from the map page */
function mapState(){
  let s = {from:'north', to:'nearest'};
  try { const mp = JSON.parse(localStorage.getItem(LS + '.map')); if (mp) { if (NODES[mp.from]) s.from = mp.from; s.to = mp.to === 'nearest' || NODES[mp.to] ? mp.to : 'nearest'; } } catch(e){}
  return s;
}
const saveMap = (from, to) => { try { localStorage.setItem(LS + '.map', JSON.stringify({from, to})); } catch(e){} };
const nearestPrayer = (from = mapState().from) => Object.keys(ROOMS).map(id => ({id, ...route(from, id)})).sort((a, b) => a.m - b.m)[0];

/* ---------- Prayer times (calculated locally, no internet needed) ---------- */
const CAMPUS = {lat:3.0670, lng:101.6040, tz:8};
const PRAYERS = [{id:'fajr',name:'Fajr'},{id:'sunrise',name:'Sunrise',info:true},{id:'duhr',name:'Duhr'},{id:'asr',name:'Asr'},{id:'maghrib',name:'Maghrib'},{id:'isha',name:'Isha'}];
function prayerTimes(y, m, d, {lat, lng, tz}){
  const R = Math.PI / 180, sin = x => Math.sin(x*R), cos = x => Math.cos(x*R), tan = x => Math.tan(x*R);
  const asin = x => Math.asin(x)/R, acos = x => Math.acos(x)/R, atan2 = (a, b) => Math.atan2(a, b)/R;
  const fix = (a, b) => ((a % b) + b) % b;
  if (m <= 2) { y--; m += 12; }
  const A = Math.floor(y/100), B = 2 - A + Math.floor(A/4);
  const jd = Math.floor(365.25*(y+4716)) + Math.floor(30.6001*(m+1)) + d + B - 1524.5 - lng/360;
  const sun = t => { const D = jd + t - 2451545, g = fix(357.529 + 0.98560028*D, 360), q = fix(280.459 + 0.98564736*D, 360);
    const L = fix(q + 1.915*sin(g) + 0.02*sin(2*g), 360), e = 23.439 - 0.00000036*D, ra = fix(atan2(cos(e)*sin(L), cos(L))/15, 24);
    return {decl: asin(sin(e)*sin(L)), eqt: q/15 - ra}; };
  const arc = (alt, t) => { const dc = sun(t).decl; return acos((sin(alt) - sin(dc)*sin(lat)) / (cos(dc)*cos(lat))) / 15; };
  const asrAlt = t => Math.atan(1 / (1 + tan(Math.abs(lat - sun(t).decl)))) / R;   // Shafi'i: shadow = 1x object
  const noon = fix(12 - sun(0.5).eqt, 24), base = tz - lng/15, ih = 1/60;          // 1 minute ihtiyat (safety margin)
  const raw = {fajr: noon - arc(-18, 0.2) + ih, sunrise: noon - arc(-0.833, 0.25) - ih, duhr: noon + ih,
               asr: noon + arc(asrAlt(0.6), 0.6) + ih, maghrib: noon + arc(-0.833, 0.75) + ih, isha: noon + arc(-18, 0.8) + ih};
  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Math.round((v + base) * 60)])); // minutes after midnight
}
/* campus clock (Malaysia time, whatever the viewer's own time zone) */
const campusNow = () => { const d = new Date(Date.now() + CAMPUS.tz * 36e5); return {y:d.getUTCFullYear(), m:d.getUTCMonth()+1, d:d.getUTCDate(), mins:d.getUTCHours()*60 + d.getUTCMinutes() + d.getUTCSeconds()/60}; };
const todayTimes = () => { const n = campusNow(); return prayerTimes(n.y, n.m, n.d, CAMPUS); };
const fmt = m => { const h = Math.floor(m/60) % 24, mm = String(Math.round(m % 60)).padStart(2, '0'); return (h % 12 || 12) + ':' + mm + (h < 12 ? ' AM' : ' PM'); };
const countdown = m => { m = Math.max(0, Math.ceil(m)); const h = Math.floor(m/60); return (h ? h + ' h ' : '') + (m % 60) + ' min'; };
function nextPrayer(){
  const t = todayTimes(), now = campusNow().mins;
  for (const p of PRAYERS) if (!p.info && t[p.id] > now) return {...p, at:t[p.id], mins:t[p.id] - now};
  const n = new Date(Date.now() + CAMPUS.tz*36e5 + 864e5), tm = prayerTimes(n.getUTCFullYear(), n.getUTCMonth()+1, n.getUTCDate(), CAMPUS);
  return {...PRAYERS[0], at:tm.fajr, mins:tm.fajr + 1440 - now, tomorrow:true};
}
function renderPrayer(){
  const t = todayTimes(), now = campusNow().mins, nx = nextPrayer();
  $('prayNext').innerHTML = `${nx.name} ${fmt(nx.at)} <small>in ${countdown(nx.mins)}</small>`;
  $('times').innerHTML = PRAYERS.map(p => `<li class="${!nx.tomorrow && p.id === nx.id ? 'now' : t[p.id] <= now ? 'past' : ''}"><span>${p.name}</span><span>${fmt(t[p.id])}</span></li>`).join('');
}

/* ---------- Prayer reminders ---------- */
const rOn = $('rOn'), rMin = $('rMin');
let audio, fired = {};
try { const r = JSON.parse(localStorage.getItem(LS + '.remind')) || {}; rOn.checked = !!r.on; if (r.min != null) rMin.value = r.min; fired = r.fired || {}; } catch(e){}
const saveRemind = () => { try { localStorage.setItem(LS + '.remind', JSON.stringify({on:rOn.checked, min:rMin.value, fired})); } catch(e){} };
function chime(){
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + i*0.35;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6);
      o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + 0.65); });
  } catch(e){}
}
function ping(p, mins){
  const from = mapState().from, near = nearestPrayer(from), when = mins > 0.5 ? `in ${countdown(mins)}` : 'now';
  const el = $('ping');
  el.innerHTML = `<b>${p.name} is ${when === 'now' ? 'starting now' : when} · ${fmt(p.at)}</b>
    <span>Nearest prayer space: ${esc(ROOMS[near.id].name)}, about ${near.min} min walk from ${esc(NODES_LABEL(from))}.</span>
    <div class="votes"><button class="vote" type="button" data-route="nearest">Show route</button><button class="vote" type="button" id="pingX">Dismiss</button></div>`;
  el.classList.add('on'); chime();
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 20000);
  try { if (window.Notification?.permission === 'granted') new Notification(`${p.name} ${when === 'now' ? 'now' : when}`, {body:`Nearest: ${ROOMS[near.id].name}, ${near.min} min walk`}); } catch(e){}
}
$('ping').addEventListener('click', e => { if (e.target.id === 'pingX' || e.target.closest('[data-route]')) $('ping').classList.remove('on'); });
rOn.addEventListener('change', async () => {
  chime(); saveRemind();
  if (rOn.checked) {
    let note = 'Reminders on. You will get a banner and a chime while a SunLoop page is open.';
    try { if (window.Notification && Notification.permission === 'default') await Notification.requestPermission(); if (window.Notification?.permission === 'granted') note = 'Reminders on, including system notifications.'; } catch(e){}
    $('rNote').textContent = note; toast('Prayer reminders on.');
  } else $('rNote').textContent = 'Reminders are off.';
});
rMin.addEventListener('change', saveRemind);
$('rTest').addEventListener('click', () => { const nx = nextPrayer(); ping(nx, nx.mins); });
function checkReminders(){
  renderPrayer();
  if (!rOn.checked) return;
  const n = campusNow(), t = todayTimes(), before = +rMin.value, key = n.y + '-' + n.m + '-' + n.d;
  for (const p of PRAYERS) {
    if (p.info) continue;
    const left = t[p.id] - n.mins, id = key + p.id;
    if (left <= before && left > -2 && !fired[id]) { fired = {[id]:1, ...Object.fromEntries(Object.entries(fired).filter(([k]) => k.startsWith(key)))}; saveRemind(); ping({...p, at:t[p.id]}, left); }
  }
}
setInterval(checkReminders, 15000);

/* Prayer pop-up: hover on desktop, tap on touch */
const prayEl = $('pray'), prayBtn = $('prayBtn');
function closePray(){ prayEl.classList.remove('open'); prayBtn.setAttribute('aria-expanded', 'false'); }
prayBtn.addEventListener('click', () => { const o = prayEl.classList.toggle('open'); prayBtn.setAttribute('aria-expanded', o); });
document.addEventListener('click', e => { if (!e.target.closest('#pray') && !e.target.closest('[data-pray]')) closePray(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && prayEl.classList.contains('open')) { closePray(); prayBtn.focus(); } });

/* ---------- Light / dark mode ---------- */
const themeBtn = $('theme');
function paintTheme(){
  const dark = document.documentElement.dataset.theme === 'dark';
  themeBtn.innerHTML = dark
    ? '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="4" fill="#FFB547"/><g stroke="#FFB547" stroke-width="2" stroke-linecap="round"><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6L16 16M4 16l1.4-1.4M14.6 5.4L16 4"/></g></svg><span>Light</span>'
    : '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M13.5 3.2A7.5 7.5 0 1 0 16.8 15 6 6 0 0 1 13.5 3.2z" fill="#fff"/></svg><span>Dark</span>';
  themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
themeBtn.addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(LS + '.theme', t); } catch(e){}
  paintTheme();
});
paintTheme();

/* ---------- Keep a page's chat or unsent drafts across reloads ---------- */
/* fields: ids of inputs to keep; more(): any extra state. */
function hotKeep(fields, more){
  const snap = () => window.claude?.hot?.snapshot?.(() => ({draft: Object.fromEntries(fields.filter($).map(i => [i, $(i).type === 'checkbox' ? $(i).checked : $(i).value])), ...(more ? more() : {})}));
  document.addEventListener('input', snap, true);
  document.addEventListener('change', snap, true);
  return {snap, restore(d){ if (d?.draft) for (const i of fields) if ($(i) && d.draft[i] != null) { if ($(i).type === 'checkbox') $(i).checked = !!d.draft[i]; else $(i).value = d.draft[i]; } }};
}
/* ---------- Header: translucent on scroll, with a reading-progress line ---------- */
{
  const hd = $('site-header'), bar = $('progress');
  let ticking = false;
  const paint = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    hd.classList.toggle('scrolled', scrollY > 8);
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, {passive:true});
  addEventListener('resize', paint);
  paint();
}

/* ---------- Headline: word-by-word reveal on load ---------- */
function splitWords(el){
  if (!el || el.dataset.split) return;
  el.dataset.split = '1';
  let i = 0;
  const wrap = node => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.append(w); return; }
          const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrap(n);
    }
  };
  wrap(el);
  el.setAttribute('aria-label', el.textContent);
}

/* ---------- Numbers count up once, when first scrolled into view ---------- */
function countUp(box){
  if (!box || box.dataset.counted) return;
  if (!('IntersectionObserver' in window) || reduceMotion()) { box.dataset.counted = '1'; return; }
  const ob = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    ob.disconnect(); box.dataset.counted = '1';
    const els = [...box.querySelectorAll('[data-count]')], t0 = performance.now(), dur = 900;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      els.forEach(el => { if (el.isConnected) el.textContent = Math.round(+el.dataset.count * e); });
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, {threshold:.4});
  ob.observe(box);
}

/* Buttons that jump to a field (e.g. "Ask a question") */
document.addEventListener('click', e => {
  const f = e.target.closest('[data-focus]'); if (!f || !$(f.dataset.focus)) return;
  e.preventDefault(); const el = $(f.dataset.focus);
  el.scrollIntoView({behavior:smooth(), block:'center'}); setTimeout(() => el.focus({preventScroll:true}), reduceMotion() ? 0 : 350);
});

function boot(start){
  const go = d => {
    splitWords(document.querySelector('[data-words]'));
    start(d || {}); renderPrayer(); checkReminders();
    revealPage();
    ['cards', 'lfGrid', 'duaGrid', 'evList'].forEach(id => stagger($(id)));
    document.querySelectorAll('main .tiers').forEach(stagger);
  };
  window.claude?.hot?.ready ? window.claude.hot.ready(go) : go(window.claude?.hot?.data ?? {});
}
