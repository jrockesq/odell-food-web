# Odell Lake Style Aquatic Food-Web Game (Bear Lake Edition)

## Project Rules
1. **Target Platform**: `1366×768` K–12 Chromebooks. Fixed `16:9` aspect-ratio stage with high-contrast, accessible UI.
2. **Zero-Login & Offline-Friendly**: Pure HTML5, CSS3, and Vanilla JavaScript ES Modules (`<script type="module">`). Zero external network calls, CDNs, or remote fonts.
3. **Modular Lake & Species Registries**:
   - `data/species.js`: Central registry of playable fish, forage, and hazards with ecological stats (`diet`, `threats`, `preferredDepth`, `stamina`, `speed`), `spritePath`, `renderScale`, and `swimGait` (`'hop' | 'dart' | 'undulate' | 'cruise'`).
   - `data/lakes.js`: Central registry of lakes (`bear_lake`, etc.) defining multi-layer parallax background paths (`skyline`, `midwater`, `lakebed`), depth tinting, 4 depth zones, and active `speciesIds`.
4. **Preloaded Raster Sprite & Parallax Architecture**:
   - All raster artwork lives under `assets/sprites/` and `assets/backgrounds/`.
   - `engine/assetLoader.js` asynchronously preloads all referenced images and reports progress to the loading screen.
   - `engine/fishRenderer.js` animates side-profile PNG/WebP sprites by slicing them into vertical spine segments that flex, undulate, bank into turns, and flutter fins based on velocity and `swimGait`—with clean procedural Canvas 2D silhouette fallbacks whenever an asset file is not yet present.
5. **Gameplay Loop**:
   - Loading screen → Lake & Species selector → Parallax swimming across 4 depth zones → Stamina management → Odell Lake-style pause-menu encounters (`Eat / Chase`, `Flee`, `Dive Deep`, `Hold Still / Hide`) with authentic ecological outcomes.
