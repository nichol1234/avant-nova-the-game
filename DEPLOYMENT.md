# Avant Nova - Deployment Guide

## Quick Deployment Options

### Option 1: GitHub Pages (Recommended)
1. Create a new GitHub repository
2. Upload these files to the repository:
   - index.html
   - styles.css
   - game.js
   - ancover.png
3. Go to repository Settings > Pages
4. Enable GitHub Pages from the main branch
5. Your game will be live at: `https://yourusername.github.io/repository-name`

### Option 2: Netlify Drop
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag and drop the entire game folder onto the page
3. Netlify will instantly deploy your game
4. Share the generated public URL with testers

### Option 3: Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel` in the game directory
3. Follow the prompts to deploy

### Option 4: Local Testing
Run a local static server from the game folder for your own preview.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Game Features Implemented

### Start Screen (White & Red Aesthetic)
- Pure white background (#ffffff)
- Bold red accents (#ff2a2a)
- Centered hero artwork (ancover.png)
- Bold lowercase title: "avant nova"
- Interactive buttons: start, chapters (locked), characters, credits

### 2000s OS Desktop
- Transforms from start screen to desktop interface
- Desktop icons (file explorer, chrome, start)
- Taskbar with clock
- Draggable windows

### Sony Distribution Panel
- Drag-and-drop audio file micro-game
- Confusing duplicate file names
- 6 track slots for Columbia Records export
- Wrong file triggers Chapter 1 panic

### Discord Clone (Dark Blue Theme)
- Deep dark blue background (#0f172a / #1e293b)
- Cyan-blue accents (#38bdf8)
- Server header: "slayr's lair // 74,891 members online"
- Full channel system with locking
- DDLC-style typewriter dialogue
- Interactive choices

### Complete Story (7 Chapters + Epilogue)
- Chapter 1: Promise - studio panic
- Chapter 2: Switch My Swag - booth session
- Chapter 3: Nova - anonymous beat pack
- Chapter 4: I Got Taste - punk session
- Chapter 5: Having Anxiety Is Annoying - roadside session
- Chapter 6: Raise My Voice - midnight heist
- Chapter 7: Birdbrain - sample clearance
- Epilogue: Brain Fog - post-credits

### Additional Features
- Inventory system with studio gear
- Undertale-style anxiety popups
- Channel unlocking progression
- All lowercase typography
- Character bios modal
- Track credits accordion

## File Structure
```
avant-nova-game/
├── index.html          # Main HTML structure
├── styles.css          # Complete styling (white/red + dark blue themes)
├── game.js            # Game logic and story script
├── ancover.png        # Hero artwork
└── avant-nova-game.zip # Ready-to-deploy package
```

## How to Play
1. Click "start" on the main menu
2. Navigate the 2000s OS desktop
3. Open Google Chrome to access Sony Distribution Panel
4. Drag correct .wav files to track slots
5. Wrong file triggers Discord story mode
6. Progress through 7 chapters via dialogue choices
7. Complete the full Avant Nova experience