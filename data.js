/* CampusLoop shared data: topics, official answers, sample student reports and society events. Loaded on every page before app.js. */
const TOPICS = {
  printing:'Printing', study:'Study spaces', food:'Food & dining', prayer:'Prayer rooms',
  parking:'Parking & transport', sports:'Sports & gym', wifi:'Wi-Fi & IT',
  admin:'Student services', clubs:'Clubs & events', housing:'Housing'
};

/* Words that point to each topic. The assistant maps a question to a topic through these. */
const KEYWORDS = {
  printing:'print printing printer printers photocopy copy scan scanner documents document',
  study:'study quiet silent library revise revision desk outlet outlets plug books focus mezzanine late night open hours',
  food:'food eat eating lunch dinner breakfast cafe cafeteria canteen halal coffee hungry meal snack fresco galley athanor madeleine boulevard vegetarian',
  prayer:'pray prayer surau musolla mushollah musalla mosque masjid solat salah jumuah jummah friday wudu ablution',
  parking:'park parking car lot permit shuttle bus transport drive motorbike',
  sports:'gym sungym sport sports pool swim workout exercise fitness court football field badminton basketball',
  wifi:'wifi wi-fi internet network eduroam laptop password connect it',
  admin:'student hub services office help enquiry counter basement',
  clubs:'club clubs society societies event events volunteer',
  housing:'housing hostel dorm residence accommodation sun-u apartment'
};

/* lastConfirmedAt is a timestamp (ms). daysAgo keeps the samples relative to today. */
const daysAgo = n => Date.now() - n * 864e5 - 36e5;
function ymd(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }

/* src: official = from university documentation; student = submitted by a student */
const SEED = [
  {id:'o-print', src:'official', topic:'printing', place:'Tun Hussein Onn Sunway Library, Levels B1, G and M', when:'During library hours', claim:'Four printers: two on B1, one on G and one on M. Print from your student account with ApeosWare Print; the credit top-up machine is in the B1 printing room.', agree:14, dispute:1, lastConfirmedAt:daysAgo(1), doc:'Library FAQ', url:'https://library.sunway.edu.my/FAQ9', room:'univ'},
  {id:'s-print-cash', src:'student', sample:true, topic:'printing', place:'Library, B1 printing room', when:'Any time', claim:'The B1 top-up machine only takes notes, so bring cash.', agree:2, dispute:0, lastConfirmedAt:daysAgo(0), tags:'top up topup cash credit'},

  {id:'o-study', src:'official', topic:'study', place:'Tun Hussein Onn Sunway Library', when:'8 AM–10 PM weekdays; Mezzanine until 3 AM', claim:'Main entrance: 8 AM to 10 PM on weekdays, 10 AM to 4 PM on weekends and public holidays (Sundays vary, check LibCal). The Mezzanine level stays open until 3 AM daily.', agree:11, dispute:0, lastConfirmedAt:daysAgo(2), doc:'Library general information guide', url:'https://library.sunway.edu.my/ld.php?content_id=52241510', room:'univ'},
  {id:'s-mezz-2am', src:'student', sample:true, topic:'study', place:'Library, Mezzanine level', when:'Until 2 AM', claim:'The Mezzanine now closes at 2 AM, not 3 AM.', agree:2, dispute:0, lastConfirmedAt:daysAgo(0), conflict:'o-study', tags:'close closes late night 2am 3am'},
  {id:'s-mezz-quiet', src:'student', sample:true, topic:'study', place:'Library, Mezzanine level', when:'After 10 PM', claim:'The Mezzanine is the quietest place to study after 10 PM. Bring a charger.', agree:15, dispute:1, lastConfirmedAt:daysAgo(1), tags:'quiet silent night late'},

  {id:'o-food', src:'official', topic:'food', place:'University Foyer, ground floor, opposite the library main entrance', when:'Hours not listed', claim:'Fresco cafeteria. All food is halal, with vegetarian options.', agree:8, dispute:0, lastConfirmedAt:daysAgo(3), doc:'Campus eateries guide', url:'https://sunwayuniversity.edu.my/sites/default/files/documents/Eateries%20and%20Cafe%20Guide.pdf', room:'foyer'},
  {id:'o-food2', src:'official', topic:'food', place:'Sunway College North Building', when:'Hours not listed', claim:'The Galley, the Sunway College cafeteria, serves Thai and Indian dishes among others. Also on campus: ATHANOR (Level 6, West University building, run by hospitality students), and Madeleine Café and The Boulevard (South College building).', agree:6, dispute:0, lastConfirmedAt:daysAgo(4), doc:'Campus eateries guide', url:'https://sunwayuniversity.edu.my/sites/default/files/documents/Eateries%20and%20Cafe%20Guide.pdf', room:'north'},
  {id:'s-food-rush', src:'student', sample:true, topic:'food', place:'Fresco and The Galley', when:'12–2 PM rush', claim:'Fresco is packed from 12 to 2 PM; The Galley is usually quicker at lunch.', agree:7, dispute:1, lastConfirmedAt:daysAgo(2), tags:'busy crowded lunch queue'},

  {id:'o-prayer', src:'official', topic:'prayer', place:'Sunway University, Mezzanine level', when:'Daily, hours not listed', claim:'On-campus surau. Nearby mosques listed by the university: Masjid Al-Husna (near Sunway Pyramid) and Masjid Al-Amin (Bandar Sunway).', agree:10, dispute:0, lastConfirmedAt:daysAgo(1), doc:'Around Sunway City', url:'https://sunwayuniversity.edu.my/facilities/around-sunway-city', room:'univ'},
  {id:'s-prayer-duhr', src:'student', sample:true, topic:'prayer', place:'Surau, Mezzanine level', when:'Weekdays at Duhr', claim:'The surau fills up at Duhr on weekdays; going 10 minutes after the start is easier.', agree:8, dispute:0, lastConfirmedAt:daysAgo(2), tags:'crowded busy duhr full', room:'univ'},

  {id:'o-gym', src:'official', topic:'sports', place:'Sunway University Residence, by canopy walk from the university Mezzanine', when:'Hours not listed', claim:'SunGym. The FIFA-certified football field is opposite the University Foyer.', agree:6, dispute:0, lastConfirmedAt:daysAgo(5), doc:'Campus tour guide', url:'https://sunwayuniversity.edu.my/sites/default/files/d7/pdf/General%20-%20Sunway%20University%20Campus%20Tour%20Guide.pdf', room:'sunu'},
  {id:'s-gym-am', src:'student', sample:true, topic:'sports', place:'SunGym', when:'Before 9 AM', claim:'SunGym is emptiest before 9 AM.', agree:11, dispute:0, lastConfirmedAt:daysAgo(1), tags:'busy crowded empty quiet best time'},

  {id:'o-wifi', src:'official', topic:'wifi', place:'Student Hub, University Building, Basement 1', when:'Wi-Fi 24 hours', claim:'Wi-Fi runs 24 hours in campus buildings. Report Wi-Fi problems at the Student Hub.', agree:7, dispute:0, lastConfirmedAt:daysAgo(3), doc:'Campus tour guide', url:'https://sunwayuniversity.edu.my/sites/default/files/d7/pdf/General%20-%20Sunway%20University%20Campus%20Tour%20Guide.pdf', room:'univ'},
  {id:'s-wifi-foyer', src:'student', sample:true, topic:'wifi', place:'University Foyer tables', when:'Daytime', claim:'Wi-Fi is weak at the Foyer tables; the library is better.', agree:3, dispute:1, lastConfirmedAt:daysAgo(34), tags:'weak slow drops'},

  {id:'o-park', src:'official', topic:'parking', place:'Campus car parks, south side', when:'Rates not listed', claim:'On-campus parking is available. Rates are not published on the pages we checked.', agree:5, dispute:1, lastConfirmedAt:daysAgo(41), doc:'Sunway College campus page', url:'https://sunwaycollege.edu.my/campus-life/our-campus', room:'park'},
  {id:'s-park-full', src:'student', sample:true, topic:'parking', place:'Car park by SUN-U Apartment', when:'Full by 9 AM', claim:'The car park by SUN-U Apartment is full by 9 AM on weekdays.', agree:4, dispute:0, lastConfirmedAt:daysAgo(1), tags:'full morning space'},
  {id:'s-park-free', src:'student', sample:true, topic:'parking', place:'Campus car parks', when:'Weekends', claim:'Parking is free on weekends.', agree:2, dispute:7, lastConfirmedAt:daysAgo(45), tags:'free weekend saturday sunday'},

  {id:'o-admin', src:'official', topic:'admin', place:'Student Hub, University Building, Basement 1', when:'Hours not listed', claim:'The Student Hub is in the University Building, Basement 1.', agree:4, dispute:0, lastConfirmedAt:daysAgo(7), doc:'Campus tour guide', url:'https://sunwayuniversity.edu.my/sites/default/files/d7/pdf/General%20-%20Sunway%20University%20Campus%20Tour%20Guide.pdf', room:'univ'},
  {id:'o-clubs', src:'official', topic:'clubs', place:'Student organisations page', when:'See the events calendar', claim:'Sunway lists its student organisations and their signature events on the student portal. Upcoming events are on the Events & map page.', agree:3, dispute:0, lastConfirmedAt:daysAgo(8), doc:'Student organisations', url:'https://student.sunway.edu.my/campus-life/student-organisations'},
  {id:'o-housing', src:'official', topic:'housing', place:'Sun-U Residence, by Jalan Lagoon Selatan', when:'Hours not listed', claim:'Sunway University Residence, home of SunGym, linked to the university building by a canopy walk.', agree:3, dispute:0, lastConfirmedAt:daysAgo(38), doc:'Campus tour guide', url:'https://sunwayuniversity.edu.my/sites/default/files/d7/pdf/General%20-%20Sunway%20University%20Campus%20Tour%20Guide.pdf', room:'sunu'}
].map(k => k.sample ? {by:'Sample student', ...k} : k);

/* Society events (from Sunway's public listings; checked Dec 2026) */
const EVENTS = [
  {id:'ev-bond', title:'Clubs & Societies Leaders Bonding Night 2026', org:'Sunway University Student Council, Extracurricular Department, with Sunway College Student Council', start:'2026-03-13', note:'Over 35 clubs and societies took part. Registration was by QR code.', url:'https://sunwayuniversity.edu.my/news/school/Sunway%20University%20Student%20Council'},
  {id:'ev-chess', title:'6th Sunway Chess Championship', org:'Sunway student organisations', month:'2026-06', url:'https://student.sunway.edu.my/campus-life/student-organisations'},
  {id:'ev-undokai', title:'Sunway Undokai 2026', org:'Sunway student organisations', month:'2026-06', url:'https://student.sunway.edu.my/campus-life/student-organisations'},
  {id:'ev-sunfest', title:'SunFest 2026: Harvest of Wonders', org:'Sunway University Student Council', start:'2026-07-07', end:'2026-07-10', url:'https://sunwayuniversity.edu.my/news/school/Sunway%20University%20Student%20Council'},
  {id:'ev-malam', title:'Malam Reminisensi', org:'Sunway student organisations', month:'2026-07', url:'https://student.sunway.edu.my/campus-life/student-organisations'},
  {id:'ev-sunmex', title:'Sunway Music Expo (SUNMEX 2026)', org:'Listed on the university events calendar', start:'2026-08-15', end:'2026-08-16', place:'Sunway Square', url:'https://sunwayuniversity.edu.my/events?page=2'},
  {id:'ev-laff', title:'24th Latin American Film Festival (LAFF) 2026', org:'Listed on the university events calendar', start:'2026-10-28', end:'2026-10-29', place:'JC1 and Recital Hall', url:'https://sunwayuniversity.edu.my/events?page=2'},
  {id:'ev-kpop', title:'K-Pop Master Class and Workshop', org:'Listed on the university events calendar', start:'2026-11-07', end:'2026-11-08', place:'Recital Hall, Level 4, Sunway Square', url:'https://sunwayuniversity.edu.my/events?page=2'},
  {id:'ev-visit', title:'Sunway Group Visit & Engagement', org:'Sunway University Student Council', start:'2026-12-02', time:'1:00 PM to 5:00 PM', place:'Participants gather at the Student Hub', note:'Includes a fireside chat on the Sunway Next 50 vision.', url:'https://luma.com/13t37xv7'},
  {id:'ev-open', title:'Sunway Education Open Day', org:'Sunway Education Group (campus event)', start:'2026-12-12', end:'2026-12-13', time:'10:00 AM to 4:00 PM', url:'https://sunwaycollege.edu.my/news-events/sunway-education-open-day-december-2026'}
].map(e => ({src:'official', doc:'Public listing', agree:0, dispute:0, ...e}));
