# CampusLoop

A campus assistant for Sunway University that answers questions about facilities, locations, services and student life. What sets it apart: students add what they know from experience, and classmates confirm or dispute it, so the knowledge base stays current.

Built for The Confident Muslim hackathon (Sunway University, 19 December 2026), Track 3: Bring Your Own Idea.

## How to run

Open `index.html` in a browser. It is one file with no build step and no dependencies beyond a Google Font.

## Features

- **Campus assistant**: answers show as cards with a status line, when and where. Tap a card for the full answer, source, confirmations, last verified date and confidence.
- **Three kinds of knowledge**: Official (from Sunway's own pages, linked), Community verified (5+ confirmations at 80% agreement) and Unverified. Popularity never overwrites an official answer; a verified contradiction flags it instead.
- **Student reports**: submit, confirm or dispute. Heavily disputed reports drop out of answers.
- **Society events calendar**: from Sunway's public listings, with source links. Students can add events, which start as Unverified.
- **Prayer times**: a header pop-up with today's times (Bandar Sunway, JAKIM-style angles) and notifications before each prayer.
- **Find your way**: a 2D campus map with walking directions, defaulting to the nearest prayer space.
- **Light and dark mode** in Sunway's navy and tangerine.

## Data

Official answers and events come from Sunway's public pages, linked in the app; check them before relying on hours. Student reports and vote counts are demo samples. Votes and new reports are saved in the browser only; a shared database is the next step.

## Pitch demo

1. Ask "Is the library open late?" The official card says the Mezzanine is open until 3 AM; an unverified student report says 2 AM.
2. Tick "Pitch demo mode" under the report form, then confirm that report three times. It becomes Community verified and the official answer drops to Medium confidence.
3. Ask "Is parking free on weekends?" to show a disputed report.
4. Hover the prayer pill in the header and press "Test it".
