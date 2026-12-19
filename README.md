# SunLoop

A campus assistant for Sunway University that answers questions about facilities, locations, services and student life. What sets it apart: students add what they know from experience, and classmates confirm or dispute it, so the knowledge base stays current.

Built for The Confident Muslim hackathon (Sunway University, 19 December 2026), Track 3: Bring Your Own Idea. SunLoop is an unofficial student project, not affiliated with Sunway University. (It was called CampusLoop until the rebrand.)

## How to run

Plain HTML, CSS and JavaScript with no build step. Serve the folder and open `index.html`:

```bash
python3 -m http.server 8000
```

Opening `index.html` straight from disk also works. The only outside requests are Google Fonts (Archivo, and Amiri for Arabic).

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | The campus assistant chat. Answers show as compact cards (a status line, when and where); tap one for the source, confirmations, freshness and confidence. The four trust tiers are summarised under the question box, with a "How it works" expander. |
| `reports.html` | Every student report, with Confirm and Dispute votes, filters (topic, tier, "May be outdated") and the "Add what you know" form, with the tier summary beside it. |
| `events-map.html` | The society events calendar from Sunway's public listings, and the 2D campus map with walking directions to the nearest prayer space. |
| `lostfound.html` | Lost & Found: a grid of posts, a Lost / Found filter, search, and a form with a photo upload and preview. |
| `duas.html` | Duas & Sunnahs for Salah, Exams & Studying, Daily Life, Travel and Food: Arabic, transliteration, translation, source and a copy button. |

Every page shares the header (top nav on desktop, a slide-out drawer on phones and tablets), the prayer-times pop-up with notifications, the light/dark toggle and the footer.

## Features

- **Trust tiers.**
  - **Official:** from Sunway's own pages, linked.
  - **Community verified:** 5+ confirmations at 80% agreement.
  - **Unverified:** one student's report.
  - **Disputed:** 3+ disputes at 60% disagreement; hidden from answers.

  Popularity never overwrites an official answer. A verified report that contradicts it flags it and drops it to Medium confidence.
- **Is this still true?** Every answer shows "Last confirmed X days ago · N votes". After `STALE_DAYS` (30) days with no confirmation it gets a **May be outdated** badge, and the buttons become "Still true" and "It changed".
- **Prayer times:** calculated locally for Bandar Sunway with JAKIM-style angles, a reminder before each prayer (banner, chime and system notification), and a "nearest musolla" route.
- **Campus map:** traced from the campus sign map beside Admissions & Enquiries (north up): Gates 2 and 4, Jalan PJS 11/9 and 11/26, the canopy walk to Sunway Pyramid and Monash, the football field and its car parks. Routes follow the paths and never cut through buildings; distances are approximate.
- **Lost & Found:** photos are resized on a canvas to 800 px and compressed to JPEG (quality 0.7) before they are saved. A full browser storage gets a friendly message and nothing is lost.
- **Duas & Sunnahs:** see the accuracy note below.
- **Student email verification (demo):** posting a report, an event or a Lost & Found item asks for an `@imail.sunway.edu.my` address first. This is **demo verification, not secure yet**. See below.
- **Design:**
  - Dark by default: near-black `#0B0C10`, surfaces `#1F2833`, body text `#C5C6C7`, a neon-aqua accent `#66FCF1` (`#45A29E` for hovers and borders) and one warm sun colour `#FFB547`. The light theme is the same palette on off-white with a deep-teal accent.
  - The four trust-tier colours keep their meaning and stay distinct from the accent and the sun.
  - Uppercase condensed headlines (Archivo at `font-stretch` 66–70%, weight 800); solid and outlined buttons with a soft glow; a faint dot texture and glows, all CSS.
  - Logo: the original SunLoop "Orbit" mark (a sun with a tilted orbit and one dot travelling round it) beside the SunLoop wordmark. The same mark is the favicon (`assets/favicon.svg`) and appears in the chat and footer. The footer says it is an unofficial student project.
  - Motion:
    - A word-by-word headline reveal and a drifting hero glow.
    - Scroll reveals and card lifts.
    - A translucent header with a reading-progress line.
    - Stats that count up.
    - Nav underlines, a staggered drawer and a short page fade.
    - Everything uses only transform and opacity, and all of it is off under `prefers-reduced-motion`.
  - Text contrast passes WCAG AA (axe-core) in light and dark mode.

## Files

```
index.html  reports.html  events-map.html  lostfound.html  duas.html
style.css      shared styles, palette and both themes
data.js        topics, official answers, sample reports, events
app.js         shared shell (header, drawer, footer), theme, saved state, trust rules,
               voting, cards, modal, walking graph, prayer times, demo verification, reveals
home.js  reports.js  events-map.js  lostfound.js  duas.js   one script per page
assets/        Lost & Found demo photos, sunway-logo.png (as supplied), favicon.svg
```

## Data and storage

Official answers and events come from Sunway's public pages, linked in the app; check them before relying on hours. Student reports, Lost & Found posts and vote counts are demo samples.

Everything a user adds is saved in this browser only, under these localStorage keys:

| Key | Holds |
| --- | --- |
| `sunloop.v1` | Reports, votes, demo votes, confirmations and events (schema 2). |
| `sunloop.v1.lostfound` | Lost & Found posts, photos as data URLs. |
| `sunloop.v1.remind` | Prayer reminder settings. |
| `sunloop.v1.map` | Last start and destination on the map. |
| `sunloop.v1.theme` | Light or dark. |
| `sunloop.v1.verified` | The demo verification. |

Before the rename the keys started `campusloop.v1`. The first page load copies each one to its `sunloop.v1` name, leaving the old keys in place, so nothing is lost. Saves from before schema 2 (dates stored as `YYYY-MM-DD` and a `voteDays` map) are migrated once to `lastConfirmedAt` timestamps, so earlier reports, votes and events still load. A shared database is the next step.

## Demo verification is not security

`verifyStudentEmail(email)` in `app.js` only checks that the address ends in `@` + `STUDENT_EMAIL_DOMAIN`, then remembers it in localStorage. A comment block there marks where the real flow goes: an emailed one-time code, or the university's SSO, with the server deciding who is verified and re-checking on every post.

## Duas: accuracy note

The duas and sunnahs are well-known texts from the Quran and the major hadith collections. None was written or paraphrased for this app. **Every entry should be checked against a printed mushaf or hadith collection before launch.** These are marked `// TODO: verify` in `duas.js`:

- Rising from rukūʿ: Sahih al-Bukhari 789 (number)
- Between the two prostrations: Sunan Ibn Majah 897 (number)
- Siwāk with every prayer: Sahih al-Bukhari 887 (exact wording)
- "Allāhumma lā sahla…": Sahih Ibn Hibban 974 (collection and number)
- Stress and worry: Sahih al-Bukhari 6369 (order of al-bukhl and al-jubn)
- After eating: Jamiʿ at-Tirmidhi 3458 and Sunan Abi Dawud 4023 (numbers)

## Pitch demo

1. On **Ask**, type "Is the library open late?" The official card says the Mezzanine is open until 3 AM; an unverified student report says 2 AM.
2. Open **Reports**, tick "Pitch demo mode", then confirm the 2 AM report three times. It becomes Community verified, and the official answer drops to Medium confidence.
3. Filter **May be outdated** and press "Still true" on one: the badge clears and it reads "Last confirmed today".
4. Ask "Is parking free on weekends?" to show a disputed report.
5. On **Lost & Found**, post an item with a photo. The demo email dialog appears first; use any `@imail.sunway.edu.my` address.
6. On **Duas & Sunnahs**, pick Exams & Studying and copy a dua.
7. Hover the prayer pill in the header and press "Test it".
