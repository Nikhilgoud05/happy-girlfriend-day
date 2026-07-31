# Happy Girlfriend Day 🤍

A one-page surprise site — vanilla HTML/CSS/JS, no build step, no backend.

## 1. Add your media

Drop your files into these folders using these exact names (or edit the paths in `index.html`):

```
images/photo1.jpg
images/photo2.jpg
images/photo3.jpg
images/photo4.jpg

videos/video1.mp4
videos/video2.mp4

music/song.mp3
```

- Photos: any size works — they're cropped to fill their card. Roughly 1000px on the long edge is plenty.
- Videos: MP4, ideally under ~15MB each so they load quickly.
- Music: MP4/MP3, starts muted/paused — she taps the floating button bottom-right to play it.

## 2. Personalize the words

Everything text-based lives in `index.html`:
- Hero title/subtitle — `#hero`
- The six "what I love about you" cards — `#love`
- The message section — `#message`
- The quotes carousel — `#quotes`
- The final section — `#final`

## 3. Preview locally

Just open `index.html` in a browser — no server needed. (Some browsers restrict video autoplay-on-click less strictly when served over `http://` rather than `file://`; if a video misbehaves locally, that's why — it'll work fine once deployed.)

## 4. Deploy

**GitHub Pages**
1. Push this folder to a new GitHub repo.
2. Repo Settings → Pages → set source to the `main` branch, root folder.
3. Your site will be live at `https://<username>.github.io/<repo-name>/`.

**Netlify**
1. Drag the whole project folder onto [app.netlify.com/drop](https://app.netlify.com/drop).
2. Done — you'll get a live link instantly.

## Notes

- No external frameworks — just Google Fonts (Cormorant Garamond + Jost) loaded via CDN link.
- Respects `prefers-reduced-motion` and keeps keyboard focus visible.
- Everything is responsive down to small phones.
