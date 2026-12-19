/* Lost & Found page: a filterable grid of posts and a form with photo upload.
   Photos are resized on a canvas and stored as JPEG data URLs in localStorage. */

const LF_KEY = LS + '.lostfound';
const PHOTO_MAX = 800, PHOTO_QUALITY = 0.7;

/* Inline SVG placeholders, used where a sample has no photo */
const SVG = {
  card: `<svg viewBox="0 0 320 240" role="img" aria-label="Illustration of a student card"><rect width="320" height="240" fill="var(--soft)"/><rect x="60" y="55" width="200" height="130" rx="14" fill="#233369"/><rect x="60" y="55" width="200" height="30" rx="14" fill="#f29100"/><rect x="60" y="72" width="200" height="13" fill="#f29100"/><circle cx="105" cy="125" r="22" fill="#a9b8ff"/><rect x="90" y="150" width="30" height="16" rx="6" fill="#a9b8ff"/><rect x="142" y="108" width="96" height="10" rx="5" fill="#fff"/><rect x="142" y="128" width="70" height="8" rx="4" fill="#a9b8ff"/><rect x="142" y="146" width="84" height="8" rx="4" fill="#a9b8ff"/></svg>`,
  calc: `<svg viewBox="0 0 320 240" role="img" aria-label="Illustration of a scientific calculator"><rect width="320" height="240" fill="var(--soft)"/><rect x="105" y="25" width="110" height="190" rx="14" fill="#2b2f3a"/><rect x="118" y="40" width="84" height="34" rx="5" fill="#c9d8b6"/>${[0,1,2,3,4].map(r => [0,1,2,3].map(c => `<rect x="${120 + c*21}" y="${88 + r*24}" width="16" height="16" rx="4" fill="${r === 4 && c === 3 ? '#f29100' : '#5b6383'}"/>`).join('')).join('')}</svg>`
};

/* Six demo posts. Four use photos supplied for this project (assets/); two use the SVGs above. */
const sampleAt = (d, h = 0) => { const t = new Date(Date.now() - d * 864e5); t.setHours(h, t.getMinutes() < 30 ? 15 : 45, 0, 0); return localDT(t); };
function localDT(t){ return ymd(t) + 'T' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'); }
const LF_SAMPLES = [
  {id:'lf-umbrella', kind:'found', name:'Black folding umbrella', place:'University Building, lecture theatre, back row desk', when:sampleAt(0, 10), desc:'Compact black umbrella with a wrist strap, left on the desk after the morning lecture.', img:'assets/lf-umbrella.jpg', alt:'Black folding umbrella lying on a lecture theatre desk'},
  {id:'lf-card', kind:'lost', name:'Student ID card', place:'Library, Level G near the printers', when:sampleAt(1, 16), desc:'Sunway student card in a clear sleeve with a blue lanyard. Needed for exams this week.', svg:'card'},
  {id:'lf-airpods', kind:'found', name:'Earbuds case in a game-controller cover', place:'Student Hub, Basement 1, by the charging points', when:sampleAt(1, 13), desc:'Dark grey earbuds case in a cover shaped like a game controller. The case was left on the floor by the wall.', img:'assets/lf-airpods.jpg', alt:'Earbuds case in a grey game-controller cover on the floor by a wall'},
  {id:'lf-bottle', kind:'found', name:'Black water bottle', place:'University Building, lecture theatre, row C', when:sampleAt(2, 11), desc:'Matte black insulated bottle with a carry loop on the lid. No name on it.', img:'assets/lf-bottle.jpg', alt:'Black insulated water bottle standing on a lecture theatre desk'},
  {id:'lf-calc', kind:'lost', name:'Scientific calculator', place:'Sunway College South, exam hall', when:sampleAt(3, 15), desc:'Grey scientific calculator, initials scratched on the back. Probably left after the Thursday paper.', svg:'calc'},
  {id:'lf-keys', kind:'found', name:'Keys with a purple tag and a "Study in Malaysia" tag', place:'University Foyer, near Fresco', when:sampleAt(4, 12), desc:'Two keys on a ring with a purple key tag and a black luggage-style tag that says "Study in Malaysia".', img:'assets/lf-keys.jpg', alt:'Two keys with a purple tag and a black Study in Malaysia tag on a wooden table'}
].map(p => ({sample:true, ...p}));

let lfPosts = [];
try { lfPosts = (JSON.parse(localStorage.getItem(LF_KEY)) || {}).posts || []; } catch(e){}
const isQuota = e => e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
/* returns '' on success, or a friendly message */
function saveLF(){
  try { localStorage.setItem(LF_KEY, JSON.stringify({posts:lfPosts})); return ''; }
  catch(e){ return isQuota(e)
    ? 'This browser has run out of space for CampusLoop, so the post was not saved. Try a smaller photo, post without one, or remove one of your older posts.'
    : 'The post could not be saved in this browser (storage may be turned off).'; }
}

/* ---------- Grid ---------- */
let lfKind = 'all';
const fmtWhen = s => { const [d, t] = s.split('T'), [y, m, dd] = d.split('-').map(Number), [hh, mm] = (t || '0:0').split(':').map(Number);
  return new Date(y, m - 1, dd, hh, mm).toLocaleString('en-GB', {weekday:'short', day:'numeric', month:'short', hour:'numeric', minute:'2-digit'}); };
function lfCard(p){
  const pic = p.img ? `<img src="${esc(p.img)}" alt="${esc(p.alt || p.name)}" loading="lazy">` : p.svg ? SVG[p.svg] : `<div class="nophoto">No photo</div>`;
  return `<article class="lfcard" id="${esc(p.id)}">
    <div class="pic">${pic}<span class="kind ${p.kind}">${p.kind === 'lost' ? 'Lost' : 'Found'}</span></div>
    <div class="body">
      <h3>${esc(p.name)}</h3>
      <dl class="facts"><dt>Where</dt><dd>${esc(p.place)}</dd><dt>When</dt><dd>${esc(fmtWhen(p.when))}</dd></dl>
      ${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ''}
      <div class="meta">${p.sample ? 'Demo sample' : 'Posted by you'}${p.mine ? ` · <button class="link" type="button" data-del="${esc(p.id)}">Remove post</button>` : ''}</div>
    </div>
  </article>`;
}
function renderLF(){
  const q = $('lfSearch').value.toLowerCase().trim();
  const rows = [...lfPosts, ...LF_SAMPLES]
    .filter(p => lfKind === 'all' || p.kind === lfKind)
    .filter(p => !q || (p.name + ' ' + p.place + ' ' + (p.desc || '')).toLowerCase().includes(q))
    .sort((a, b) => b.when.localeCompare(a.when));
  $('lfGrid').innerHTML = rows.length ? rows.map(lfCard).join('') : '<p class="empty">Nothing matches. Try another search, or post the item.</p>';
  $('lfCount').textContent = rows.length + (rows.length === 1 ? ' item' : ' items') + (lfKind === 'all' ? '' : ' ' + lfKind);
}
$('lfSearch').addEventListener('input', renderLF);
$('lfFilter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  lfKind = b.dataset.k;
  for (const x of e.currentTarget.children) x.setAttribute('aria-pressed', x === b);
  renderLF();
});
$('lfGrid').addEventListener('click', e => {
  const d = e.target.closest('[data-del]'); if (!d) return;
  lfPosts = lfPosts.filter(p => p.id !== d.dataset.del); saveLF(); renderLF(); toast('Post removed.');
  $('lfSearch').focus();
});

/* ---------- Photo: resize on a canvas, compress to JPEG, preview before posting ---------- */
let photoData = '';
function compressImage(file){
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const s = Math.min(1, PHOTO_MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);   // transparent PNGs get a white background
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', PHOTO_QUALITY));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
    img.src = url;
  });
}
const lErr = $('lErr');
function clearPhoto(){ photoData = ''; $('lPhoto').value = ''; $('lPreview').hidden = true; $('lPrevImg').removeAttribute('src'); }
$('lPhoto').addEventListener('change', async e => {
  const f = e.target.files[0]; lErr.textContent = '';
  if (!f) { clearPhoto(); return; }
  if (!/^image\//.test(f.type)) { lErr.textContent = 'That file is not an image. Choose a JPEG, PNG or similar.'; clearPhoto(); return; }
  if (f.size > 25e6) { lErr.textContent = 'That photo is over 25 MB. Choose a smaller one.'; clearPhoto(); return; }
  try {
    photoData = await compressImage(f);
    $('lPrevImg').src = photoData; $('lPreview').hidden = false;
    $('lPrevImg').alt = 'Preview of your photo, ' + Math.round(photoData.length * 0.75 / 1024) + ' KB after compression';
  } catch(err){ lErr.textContent = 'That photo could not be read. Try a different file.'; clearPhoto(); }
});
$('lClear').addEventListener('click', () => { clearPhoto(); $('lPhoto').focus(); });

/* ---------- Posting ---------- */
function submitLF(form){
  lErr.textContent = '';
  const name = $('lName').value.trim(), place = $('lPlace').value.trim(), when = $('lWhen').value;
  const missing = [!name && 'item name', !place && 'location', !when && 'date and time'].filter(Boolean);
  if (missing.length) { lErr.textContent = 'Please add the ' + missing.join(', ') + '.'; (!name ? $('lName') : !place ? $('lPlace') : $('lWhen')).focus(); return; }
  const kind = form.querySelector('[name=lKind]:checked').value;
  const post = {id:'lf-' + Date.now(), kind, name, place, when, desc:$('lDesc').value.trim(), mine:true, ...(photoData ? {img:photoData, alt:'Photo of ' + name} : {})};
  lfPosts.unshift(post);
  const err = saveLF();
  if (err) { lfPosts.shift(); lErr.textContent = err; return; }
  form.reset(); clearPhoto(); $('lWhen').value = localDT(new Date());
  lfKind = 'all'; for (const x of $('lfFilter').children) x.setAttribute('aria-pressed', x.dataset.k === 'all');
  $('lfSearch').value = ''; renderLF(); hot.snap();
  toast(kind === 'lost' ? 'Posted. Classmates can now look out for it.' : 'Posted. Thanks for handing it in.');
  document.getElementById(post.id)?.scrollIntoView({behavior:smooth(), block:'center'});
}
$('lfForm').addEventListener('submit', e => { e.preventDefault(); requireVerified(() => submitLF(e.target)); });

pageRender = renderLF;
const hot = hotKeep(['lName', 'lPlace', 'lWhen', 'lDesc']);
boot(d => {
  $('lWhen').value = localDT(new Date());
  hot.restore(d);
  renderLF(); hot.snap();
});
