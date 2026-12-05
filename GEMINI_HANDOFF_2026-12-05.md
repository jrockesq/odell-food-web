# Odell Food Web: Handoff Update (Dec 5, 2026)

Repo: `jrockesq/odell-food-web` (branch `main`). Local path: `E:\AITools\Odell`. Changes are local and **not committed yet**.

## What changed this session

### Art
- 61 new species sprites plus a tilted halibut variant were added to `art_raw/` and baked into `assets/sprites/` (69 baked in total, no errors).
- Style: flat right-facing side profile, 16/32-bit field-guide pixel art, 1px #111111 outline, solid #FF00FF background (chroma-keyed by `tools/bake_sprites.py`).
- Halibut: `pacific_halibut.png` is edge-on (its real swimming profile, with a slightly flared tail). `pacific_halibut_tilt.png` is a variant tilted with the topside toward the viewer. The tilt version is baked but **not loaded**; to test it, swap the halibut's `spritePath`. The halibut entry has a comment naming the file.

### Data (`data/species.js`, `data/lakes.js`)
- 61 new species entries in the existing schema (`spritePath: 'assets/sprites/<id>.png'`), with real lengths, weights, diets and threats.
- **Playable:** brook, brown, bull, tiger and golden trout; Bonneville, Colorado River, Westslope and Lahontan cutthroat; cutbow, splake, arctic grayling, steelhead, sockeye, tiger muskie, yellow perch, black and white crappie, bluegill, pumpkinseed, green sunfish, mountain and Bear Lake whitefish, northern pikeminnow, Colorado pikeminnow, walleye, wiper, striped and white bass, northern pike, burbot, black, brown and yellow bullhead. SE Alaska: herring, sand lance, black and yelloweye rockfish, kelp greenling, lingcod, halibut, and chinook, coho, pink and chum salmon.
- **Non-playable prey:** Utah, June, bluehead and razorback suckers; redside shiner, speckled dace, northern leatherside chub, tui chub, gizzard and threadfin shad, bonytail, dungeness crab, spot prawn.
- **Predators:** great blue heron and harbor seal, which act as normal predators (no diving-bird logic). The salmon flasher/hoochie is a lure.
- **New optional `regulation` text field** (protected, endangered, catch-and-release, or must-kill notes, e.g. perch, walleye and burbot are must-kill at Flaming Gorge, pike is must-kill in Utah, bull trout is catch-and-release, and June, razorback, bonytail and Colorado pikeminnow are endangered). The engine doesn't read it yet; it's meant for future card or encounter text.

### Lakes
- **Blackfoot Reservoir:** largemouth bass removed (smallmouth only). Yellow perch added as a second starter. Utah sucker added as prey.
- **Bear Lake:** stocked triploid rainbows kept. Bear Lake whitefish added (a second starter, levels 2–4). The Bear Lake sculpin is still the starter and is flagged protected in its regulation text.
- **Snake River:** cutbow added as second to last in the unlock chain. The chain is `rainbow → cutbow` (18 in), then `cutbow → white sturgeon` (22 in). Channel catfish stay.

### Sprite pipeline
- Drop `<id>.png` (magenta background) into `art_raw/`, then run `python tools\bake_sprites.py` from `E:\AITools\Odell`.
- Baked width is set in `TARGET_WIDTHS` (in `bake_sprites.py`): small fish 110 px, mid-size 160 px, large 165–190 px. On-screen size is set by `displayWidth` in `species.js`.
- `tools/` is gitignored.

## Open items and ideas for mechanics
- Willard Bay isn't a lake yet. Gizzard shad (and wiper/walleye) are ready for it.
- SE Alaska species and most new species aren't placed in any lake yet. Candidate new lakes: Willard Bay, Flaming Gorge, Strawberry, Pyramid/Tahoe (Lahontan), and a Ketchikan / Prince of Wales saltwater map.
- Stamina and speed for new species come from a simple size and body-type formula, so they need balancing.
- Decide whether to use the `regulation` field in gameplay (e.g. a release prompt for protected fish, a bonus for removing must-kill fish).
- Halibut: choose the edge-on or tilt sprite after testing in the game.
- Backups: `data/backup_20261205/` and `assets/sprites_backup_20261205/`. You can delete `assets/bake_log_20261205.txt`.
