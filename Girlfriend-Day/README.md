# Girlfriend's Day 💌

A handmade, scrapbook-style interactive website — 10 pages of gifts, letters, a memory album, coupons, a scratch card, and a final surprise. Built with plain HTML, CSS, and JavaScript (plus GSAP for smooth page transitions).

---

## 1. Installation

You don't need Node, npm, or a build step — this is a static site.

1. Download / clone this folder (`Girlfriend-Day/`).
2. Open the folder in **VS Code**.
3. Install the **Live Server** extension (by Ritwick Dey) if you don't already have it.
4. Right-click `index.html` → **Open with Live Server**.
5. The site opens at `http://127.0.0.1:5500` (or similar) in your browser.

> Opening `index.html` directly by double-clicking will mostly work too, but some browsers restrict audio/canvas features on `file://` URLs — Live Server (or any local server) is recommended.

---

## 2. Folder structure

```
Girlfriend-Day/
├── index.html          → all 10 pages + landing + loading screen (markup only)
├── style.css            → design tokens, layout, all animations
├── script.js             → navigation, music player, page logic, easter egg
├── README.md
└── assets/
    ├── images/           → SVG placeholder photos & illustrations (see below)
    ├── music/            → put your song here as love.mp3
    └── fonts/            → optional, only needed if you want offline fonts
```

Fonts (Playfair Display, Caveat, Quicksand) and icons (Font Awesome) load from Google Fonts / cdnjs by default — no files needed in `assets/fonts/` unless you want to self-host them for offline use.

---

## 3. Customization

### How to replace photos
The project ships with **generated placeholder photos** (`assets/images/photo1.svg` … `photo8.svg`) so the site works immediately without any real photos. To use your own:

1. Add your images to `assets/images/` (e.g. `photo1.jpg`, `photo2.jpg`, …). JPG, PNG, or WebP all work.
2. Open `script.js` and find `buildPolaroidRing()` — update the line:
   ```js
   img.src = `assets/images/photo${i + 1}.svg`;
   ```
   to point at your file names/extensions, e.g. `assets/images/photo${i + 1}.jpg`.
3. For the **Love Letter** page photo, edit the `<img>` inside `.letter-photo` in `index.html`.
4. For the **Timeline** page (page 7), edit the four `<img src="assets/images/photoX.svg">` tags directly in `index.html`.
5. For **teddy bear / flowers / chocolate** on the landing and gift-delivery pages, replace `assets/images/teddy.svg`, `flowers.svg`, and `chocolate.svg` with your own artwork (same filenames), or update the `src` attributes in `index.html`.

Keep photos roughly square (1:1) for the best polaroid look, and compress them (under ~300KB each) so the page loads fast.

### How to replace music
1. Add your song file to `assets/music/` and name it **`love.mp3`** (or update the `<source>` path in `index.html` under `#bg-audio`).
2. That's it — the music player, vinyl spin animation, and progress bar all read from that single `<audio>` element automatically.
3. Browsers block autoplay-with-sound until the visitor interacts with the page at least once (click, tap, or key press) — the site already listens for that first interaction and starts the music then.

### Editing text
All copy — the love letter, the 6 "reasons I love you" cards, the 6 coupons, the timeline captions, and the 50 love notes in the message jar — lives directly in `index.html` and `script.js` in plain, readable strings. Search for the section you want (e.g. `LOVE_NOTES` array in `script.js`, or `.letter-typed` content) and edit freely.

### Changing colors / fonts
Everything is driven by CSS custom properties at the top of `style.css`:
```css
:root {
  --cream: #FFF8F0;
  --rose: #E8547C;
  --gold: #D4A657;
  --font-display: 'Playfair Display', serif;
  --font-hand: 'Caveat', cursive;
  --font-body: 'Quicksand', sans-serif;
  ...
}
```
Change a value once here and it updates across the whole site.

---

## 4. Deploying

### Deploy to GitHub Pages
1. Create a new GitHub repository and push this folder's contents to it (the repo root should contain `index.html` directly, not a subfolder).
   ```bash
   git init
   git add .
   git commit -m "Girlfriend's Day site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages**.
3. Under **Source**, choose the `main` branch and `/ (root)` folder, then **Save**.
4. After a minute, your site will be live at:
   `https://<your-username>.github.io/<repo-name>/`

### Deploy to Vercel
1. Push the folder to a GitHub repository (same as above), **or** install the Vercel CLI: `npm i -g vercel`.
2. From inside the `Girlfriend-Day/` folder, run:
   ```bash
   vercel
   ```
3. When asked for a framework preset, choose **Other** (this is a static site — no build command needed).
4. Confirm the deploy; Vercel will give you a live URL immediately, and redeploy automatically on every push if you connected a GitHub repo through the Vercel dashboard instead.

---

## 5. Features included

- Loading screen with animated progress bar
- Animated pink spiral background (Y2K-style, subtle motion)
- Custom heart cursor that leaves a trail of tiny hearts (desktop only — falls back to the normal cursor on touch devices)
- Floating hearts, sparkles, and petals drifting across every page
- Persistent music player: play/pause, volume slider, progress bar, rotating vinyl, auto-play after first interaction
- Fade + scale + blur + slide page transitions (GSAP), no page reloads
- Previous / Next navigation with page dots and full keyboard support (arrow keys)
- 10 themed pages: gift delivery, typewriter love letter, spinning vinyl memory album, flip-to-reveal reason cards, a 3D-flipping UNO card, a tear-away coupon book, an animated timeline, a message jar with 50 unique notes, a real canvas-based scratch card, and a confetti finale
- Secret easter egg: type **I LOVE YOU** anywhere on the site for a hidden "Forever & Always" moment
- Fully responsive (desktop, tablet, phone, portrait & landscape)
- Accessible: skip link, visible keyboard focus states, alt text on every image, reduced-motion support, sufficient color contrast on text

---

## 6. Notes on placeholder assets

Since no real photos or a music file could be included, this project ships with:
- 8 generated SVG "photo" placeholders (soft gradients + captions) — swap these for real photos any time (see Customization above).
- A generated teddy bear, flowers, and chocolate-box illustration for the gift-delivery and landing scenes.
- An empty `assets/music/` folder — drop in `love.mp3` and the music player works immediately; until then, the player will politely tell you to add a song.

Nothing in the code is a stub or `TODO` — every page and interaction is fully functional out of the box, using these placeholders until you swap in your own.
