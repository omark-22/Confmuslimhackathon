/* Duas & Sunnahs page.
   ACCURACY RULE: only well-known, authentic texts, copied with their diacritics, never invented or
   paraphrased. Entries marked "// TODO: verify" need a person to check the Arabic and the reference
   number against a printed mushaf or hadith collection before launch. Every entry should be checked. */

const DUA_CATS = [
  {id:'salah', label:'Salah'},
  {id:'study', label:'Exams & Studying'},
  {id:'daily', label:'Daily Life'},
  {id:'travel', label:'Travel'},
  {id:'food', label:'Food'}
];

/* type: 'dua' (something to say) or 'sunnah' (a practice, with the hadith that teaches it) */
const DUAS = [
  /* ---- Salah ---- */
  {cat:'salah', type:'dua', title:'Opening the prayer (istiftah)',
   ar:'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَٰهَ غَيْرُكَ',
   tr:'Subḥānaka Allāhumma wa biḥamdika, wa tabārakasmuka, wa taʿālā jadduka, wa lā ilāha ghayruk.',
   en:'Glory be to You, O Allah, and all praise is Yours. Blessed is Your name, exalted is Your majesty, and there is no god but You.',
   src:'Sunan Abi Dawud 775'},
  {cat:'salah', type:'dua', title:'In rukūʿ (bowing)',
   ar:'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
   tr:'Subḥāna Rabbiyal-ʿAẓīm.',
   en:'Glory be to my Lord, the Most Great.',
   src:'Sahih Muslim 772'},
  {cat:'salah', type:'dua', title:'Rising from rukūʿ',
   ar:'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ، رَبَّنَا وَلَكَ الْحَمْدُ',
   tr:'Samiʿallāhu liman ḥamidah. Rabbanā wa lakal-ḥamd.',
   en:'Allah hears whoever praises Him. Our Lord, and to You belongs all praise.',
   src:'Sahih al-Bukhari 789', verify:true}, // TODO: verify hadith number
  {cat:'salah', type:'dua', title:'In sujūd (prostration)',
   ar:'سُبْحَانَ رَبِّيَ الْأَعْلَىٰ',
   tr:'Subḥāna Rabbiyal-Aʿlā.',
   en:'Glory be to my Lord, the Most High.',
   src:'Sahih Muslim 772'},
  {cat:'salah', type:'dua', title:'Between the two prostrations',
   ar:'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي',
   tr:'Rabbighfir lī, Rabbighfir lī.',
   en:'My Lord, forgive me. My Lord, forgive me.',
   src:'Sunan Ibn Majah 897', verify:true}, // TODO: verify hadith number
  {cat:'salah', type:'dua', title:'After the salām',
   ar:'أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ. اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
   tr:'Astaghfirullāh (three times). Allāhumma antas-salām, wa minkas-salām, tabārakta yā dhal-jalāli wal-ikrām.',
   en:'I seek Allah’s forgiveness (three times). O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honour.',
   src:'Sahih Muslim 591'},
  {cat:'salah', type:'dua', title:'Entering and leaving the masjid',
   ar:'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ ... اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
   tr:'Entering: Allāhummaftaḥ lī abwāba raḥmatik. Leaving: Allāhumma innī asʾaluka min faḍlik.',
   en:'Entering: O Allah, open for me the gates of Your mercy. Leaving: O Allah, I ask You of Your bounty.',
   src:'Sahih Muslim 713'},
  {cat:'salah', type:'sunnah', title:'Two rakʿahs when you enter the masjid',
   ar:'إِذَا دَخَلَ أَحَدُكُمُ الْمَسْجِدَ فَلْيَرْكَعْ رَكْعَتَيْنِ قَبْلَ أَنْ يَجْلِسَ',
   tr:'Idhā dakhala aḥadukumul-masjida falyarkaʿ rakʿatayni qabla an yajlis.',
   en:'When one of you enters the mosque, let him pray two rakʿahs before he sits down.',
   src:'Sahih al-Bukhari 444'},
  {cat:'salah', type:'sunnah', title:'Using the siwāk before prayer',
   ar:'لَوْلَا أَنْ أَشُقَّ عَلَى أُمَّتِي أَوْ عَلَى النَّاسِ لَأَمَرْتُهُمْ بِالسِّوَاكِ مَعَ كُلِّ صَلَاةٍ',
   tr:'Lawlā an ashuqqa ʿalā ummatī aw ʿalan-nāsi la-amartuhum bis-siwāki maʿa kulli ṣalāh.',
   en:'Were it not that it would be hard on my community (or on the people), I would have ordered them to use the siwāk with every prayer.',
   src:'Sahih al-Bukhari 887', verify:true}, // TODO: verify exact wording

  /* ---- Exams & Studying ---- */
  {cat:'study', type:'dua', title:'For more knowledge',
   ar:'رَبِّ زِدْنِي عِلْمًا',
   tr:'Rabbi zidnī ʿilmā.',
   en:'My Lord, increase me in knowledge.',
   src:'Quran, Ṭā Hā 20:114'},
  {cat:'study', type:'dua', title:'Before a presentation or viva',
   ar:'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي ۝ يَفْقَهُوا قَوْلِي',
   tr:'Rabbishraḥ lī ṣadrī, wa yassir lī amrī, waḥlul ʿuqdatan min lisānī, yafqahū qawlī.',
   en:'My Lord, expand for me my chest, ease for me my task, and untie the knot from my tongue, so that they understand my speech.',
   src:'Quran, Ṭā Hā 20:25–28'},
  {cat:'study', type:'dua', title:'When a paper feels hard',
   ar:'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
   tr:'Allāhumma lā sahla illā mā jaʿaltahu sahlā, wa anta tajʿalul-ḥazna idhā shiʾta sahlā.',
   en:'O Allah, nothing is easy except what You make easy, and You make the difficult easy if You will.',
   src:'Sahih Ibn Hibban 974', verify:true}, // TODO: verify collection and number
  {cat:'study', type:'dua', title:'Beneficial knowledge (after Fajr)',
   ar:'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
   tr:'Allāhumma innī asʾaluka ʿilman nāfiʿā, wa rizqan ṭayyibā, wa ʿamalan mutaqabbalā.',
   en:'O Allah, I ask You for beneficial knowledge, good provision and deeds that are accepted.',
   src:'Sunan Ibn Majah 925'},
  {cat:'study', type:'dua', title:'For stress and worry',
   ar:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ',
   tr:'Allāhumma innī aʿūdhu bika minal-hammi wal-ḥazan, wal-ʿajzi wal-kasal, wal-bukhli wal-jubn, wa ḍalaʿid-dayn, wa ghalabatir-rijāl.',
   en:'O Allah, I seek refuge in You from worry and grief, from helplessness and laziness, from miserliness and cowardice, from the burden of debt and from being overpowered by others.',
   src:'Sahih al-Bukhari 6369', verify:true}, // TODO: verify the order of al-bukhl and al-jubn
  {cat:'study', type:'dua', title:'Trusting Allah with the result',
   ar:'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
   tr:'Ḥasbunallāhu wa niʿmal-wakīl.',
   en:'Allah is sufficient for us, and He is the best Disposer of affairs.',
   src:'Quran, Āl ʿImrān 3:173'},
  {cat:'study', type:'dua', title:'If you forget or make a mistake',
   ar:'رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا',
   tr:'Rabbanā lā tuʾākhidhnā in nasīnā aw akhṭaʾnā.',
   en:'Our Lord, do not take us to task if we forget or make a mistake.',
   src:'Quran, al-Baqarah 2:286'},

  /* ---- Daily Life ---- */
  {cat:'daily', type:'dua', title:'Waking up',
   ar:'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
   tr:'Al-ḥamdu lillāhil-ladhī aḥyānā baʿda mā amātanā wa ilayhin-nushūr.',
   en:'All praise is for Allah, who gave us life after He caused us to die, and to Him is the return.',
   src:'Sahih al-Bukhari 6312'},
  {cat:'daily', type:'dua', title:'Before sleeping',
   ar:'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
   tr:'Bismika Allāhumma amūtu wa aḥyā.',
   en:'In Your name, O Allah, I die and I live.',
   src:'Sahih al-Bukhari 6312'},
  {cat:'daily', type:'dua', title:'Leaving home',
   ar:'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
   tr:'Bismillāh, tawakkaltu ʿalallāh, wa lā ḥawla wa lā quwwata illā billāh.',
   en:'In the name of Allah. I put my trust in Allah, and there is no power and no strength except with Allah.',
   src:'Sunan Abi Dawud 5095; Jamiʿ at-Tirmidhi 3426'},
  {cat:'daily', type:'dua', title:'Entering the toilet',
   ar:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
   tr:'Allāhumma innī aʿūdhu bika minal-khubuthi wal-khabāʾith.',
   en:'O Allah, I seek refuge in You from evil and from evil beings.',
   src:'Sahih al-Bukhari 142'},
  {cat:'daily', type:'dua', title:'Good in this life and the next',
   ar:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
   tr:'Rabbanā ātinā fid-dunyā ḥasanah, wa fil-ākhirati ḥasanah, wa qinā ʿadhāban-nār.',
   en:'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
   src:'Quran, al-Baqarah 2:201'},
  {cat:'daily', type:'sunnah', title:'Smiling at others',
   ar:'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
   tr:'Tabassumuka fī wajhi akhīka laka ṣadaqah.',
   en:'Your smiling in the face of your brother is charity for you.',
   src:'Jamiʿ at-Tirmidhi 1956'},

  /* ---- Travel ---- */
  {cat:'travel', type:'dua', title:'Setting off on a journey',
   ar:'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ ۝ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
   tr:'Subḥānal-ladhī sakhkhara lanā hādhā wa mā kunnā lahu muqrinīn, wa innā ilā Rabbinā lamunqalibūn.',
   en:'Glory be to the One who has made this subservient to us, for we could not have done it ourselves, and to our Lord we will surely return.',
   src:'Quran, az-Zukhruf 43:13–14; said when setting out, Sahih Muslim 1342'},
  {cat:'travel', type:'dua', title:'Coming back home',
   ar:'آيِبُونَ، تَائِبُونَ، عَابِدُونَ، لِرَبِّنَا حَامِدُونَ',
   tr:'Āyibūna, tāʾibūna, ʿābidūna, li-Rabbinā ḥāmidūn.',
   en:'We return, repenting, worshipping, and praising our Lord.',
   src:'Sahih Muslim 1342'},

  /* ---- Food ---- */
  {cat:'food', type:'dua', title:'Before eating, and if you forgot',
   ar:'بِسْمِ اللَّهِ ... بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ',
   tr:'Bismillāh. If you forgot at the start: Bismillāhi awwalahu wa ākhirah.',
   en:'In the name of Allah. If you forgot at the start: In the name of Allah, at its beginning and at its end.',
   src:'Sunan Abi Dawud 3767; Jamiʿ at-Tirmidhi 1858'},
  {cat:'food', type:'dua', title:'After eating',
   ar:'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا، وَرَزَقَنِيهِ، مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
   tr:'Al-ḥamdu lillāhil-ladhī aṭʿamanī hādhā, wa razaqanīhi, min ghayri ḥawlin minnī wa lā quwwah.',
   en:'All praise is for Allah, who fed me this and provided it for me without any power or strength from me.',
   src:'Jamiʿ at-Tirmidhi 3458; Sunan Abi Dawud 4023', verify:true}, // TODO: verify hadith numbers
  {cat:'food', type:'dua', title:'Breaking the fast',
   ar:'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
   tr:'Dhahabaẓ-ẓamaʾu, wabtallatil-ʿurūqu, wa thabatal-ajru in shāʾ Allāh.',
   en:'The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.',
   src:'Sunan Abi Dawud 2357'},
  {cat:'food', type:'sunnah', title:'Say Bismillah, eat with your right hand, eat from what is near you',
   ar:'يَا غُلَامُ، سَمِّ اللَّهَ، وَكُلْ بِيَمِينِكَ، وَكُلْ مِمَّا يَلِيكَ',
   tr:'Yā ghulām, sammillāh, wa kul biyamīnik, wa kul mimmā yalīk.',
   en:'Young man, mention the name of Allah, eat with your right hand, and eat from what is in front of you.',
   src:'Sahih al-Bukhari 5376'}
].map((d, i) => ({id:'dua-' + i, ...d}));

let duaCat = 'all';
$('duaChips').innerHTML = [{id:'all', label:'All'}, ...DUA_CATS].map(c => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id === 'all'}">${esc(c.label)} <span>${c.id === 'all' ? DUAS.length : DUAS.filter(d => d.cat === c.id).length}</span></button>`).join('');
$('duaChips').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  duaCat = b.dataset.cat;
  for (const x of e.currentTarget.children) x.setAttribute('aria-pressed', x === b);
  renderDuas(); hot.snap();
});

const catLabel = id => DUA_CATS.find(c => c.id === id)?.label;
function duaCard(d){
  return `<article class="dua" id="${d.id}">
    <div class="dtags"><span class="dcat">${esc(catLabel(d.cat))}</span>${d.type === 'sunnah' ? '<span class="dcat sun">Sunnah</span>' : ''}</div>
    <h3>${esc(d.title)}</h3>
    <p class="ar" lang="ar" dir="rtl">${esc(d.ar)}</p>
    <p class="tr"><i>${esc(d.tr)}</i></p>
    <p class="en">${esc(d.en)}</p>
    <div class="dfoot"><span class="src">${esc(d.src)}</span><button class="vote" type="button" data-copy="${d.id}" aria-label="Copy ${esc(d.title)}">Copy</button></div>
  </article>`;
}
function renderDuas(){
  const rows = DUAS.filter(d => duaCat === 'all' || d.cat === duaCat);
  $('duaGrid').innerHTML = rows.map(duaCard).join('');
  $('duaCount').textContent = rows.length + ' entries' + (duaCat === 'all' ? '' : ' in ' + catLabel(duaCat));
}

/* Copy to clipboard: Arabic, transliteration, translation and source */
async function copyText(t){
  try { await navigator.clipboard.writeText(t); return true; }
  catch(e){
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch(err){} ta.remove(); return ok;
  }
}
$('duaGrid').addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  const d = DUAS.find(x => x.id === b.dataset.copy);
  const ok = await copyText(`${d.ar}\n${d.tr}\n${d.en}\n(${d.src})`);
  if (ok) { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1600); toast('Copied: ' + d.title); }
  else toast('Copying is blocked here. Select the text and copy it instead.');
});

pageRender = renderDuas;
const hot = hotKeep([], () => ({cat:duaCat}));
boot(d => {
  if (d.cat && (d.cat === 'all' || DUA_CATS.some(c => c.id === d.cat))) {
    duaCat = d.cat;
    for (const x of $('duaChips').children) x.setAttribute('aria-pressed', x.dataset.cat === duaCat);
  }
  renderDuas(); hot.snap();
});
