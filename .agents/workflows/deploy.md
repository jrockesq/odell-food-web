---
description: Validate JS modules, verify .gitignore exclusions, commit, and push to origin main for Cloudflare Pages auto-deploy to odell-food-web.pages.dev
---

1. Run `node --check` on `game.js`, `data/species.js`, `data/lakes.js`, and all `.js` files inside `engine/` (including `engine/touchControls.js`):
   ```powershell
   node --check game.js; node --check data/species.js; node --check data/lakes.js; node --check engine/assetLoader.js; node --check engine/fishRenderer.js; node --check engine/touchControls.js
   ```

2. Run `git status` and verify no files from `art_raw/`, `tools/`, `qc.html`, or `assets/sprites/qc/` are untracked or staged.

3. Run `git add -A`, commit with a clear message summarizing the level progression and mobile touch controls update, and run `git push origin main` so Cloudflare Pages auto-deploys to `odell-food-web.pages.dev`:
   ```powershell
   git add -A
   git commit -m "Add level progression, somatic growth, hazard escalation, and mobile touch controls"
   git push origin main
   ```
