# Abd Elrahman & Reham — Wedding Invitation

A responsive, English-language wedding invitation inspired by the supplied video. It opens with an animated envelope, followed by the couple's names, date countdown, ceremony location, map link, and share button.

## Preview

Open `index.html` in a browser. No build tools or Python installation are required. Google Fonts load when the browser has an internet connection; system serif and sans-serif fonts are used as fallbacks.

## Event details

- Couple: Abd Elrahman & Reham
- Date: Friday, January 15, 2027
- Time: 5:30 PM–7:00 PM (Cairo time)
- Venue: Al-Mosheer Mosque, Al-Eman Hall, New Cairo
- Directions: the Google Maps share link provided by the user
- Music: “I Think They Call This Love (Cover)” by Matthew Ifield. Playback begins after the visitor opens the envelope and can be paused with the floating music button.

To change the date or time, edit `weddingDate` at the top of `script.js` and the visible date/time in `index.html`. Update the venue, map URL, and share text in `index.html` and `script.js` if details change.

## Files

- `index.html` — invitation content and envelope opening screen
- `styles.css` — visual design, responsive layout, and animations
- `script.js` — envelope interaction, countdown, and share action
- `assets/invitation-song.mp3` - wedding soundtrack provided by the user
