# Avant Nova — Playable Browser Game

This project is a fully browser-based narrative game built with `index.html`, `styles.css`, and `game.js`.
It works with any static web host and is ready to share with testers worldwide.

## Files to deploy
- `index.html`
- `styles.css`
- `game.js`
- `ancover.png`
- `avant-nova-game.zip` (optional package)

## Best way to share with testers

### Option 1: GitHub Pages
1. Create a GitHub repository and push this game folder.
2. In the repository settings, enable **Pages** from the `main` branch.
3. The game will be available at `https://<yourusername>.github.io/<repo-name>/`.

### Option 2: Netlify
1. Go to `https://app.netlify.com/drop`.
2. Drag and drop the entire game folder.
3. Netlify instantly publishes a public URL.

### Option 3: Vercel
1. Install Vercel CLI: `npm i -g vercel`.
2. Run `vercel` inside the game directory.
3. Follow the prompts to publish and share the provided URL.

## Quick local test

Run one of these commands from the game folder:

```bash
python3 -m http.server 8000
```

or

```bash
npx serve .
```

Then open `http://localhost:8000` in your browser.

## Share notes for testers
- Use a modern browser (Chrome, Edge, Safari, Firefox).
- No backend server is required.
- The game runs entirely from static files.
- If using GitHub Pages or Netlify, just open the published URL.

## Optional
If you want to make it easier for testers, upload the whole folder to a static host and share the public URL directly.
