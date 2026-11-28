# Latchlings art laboratory

Open `index.html` in a browser (download the actual HTML, not GitHub's file-view page). It is standalone, including its local art libraries. It deliberately does not call the production game or access storage, the wallet, or network resources.

## Study 02
- Shared resident silhouettes, canonical identities, and seven selectable expressions in the Residents view; the same renderer supplies home residents, Journal portraits, opening speaker art, and helper crews.
- The Play study copies the first ten protected campaign definitions, including actual color, suit, expression, rock placement, move limits and optimum. The independent demo simulation supports only their one-piece, 5×5, rock-and-edge rules. No production engine changes or expanded rule claims.
- Open Workshop below the puzzle to inspect 14 samples of future mechanics, including open/closed door and pressed/unpressed switch states. These are art samples, not implemented late-game demo rules.
- Reduced-motion preference disables animation; offscreen resident breathing is paused.
- Atlas and Opening are still composition studies; the Opening uses the original 21 utterances but does not yet stage their individual actions.

## Development
Edit `resident-art.js` and `board-art.js` as source of truth. Run `node tools/build-art-lab.cjs` to update the embedded modules and `node tools/build-art-lab.cjs --check` to detect stale bundles.
The browser regression is `node tests/art-lab.browser.cjs` with Playwright Chromium installed. The separate Validate Art Lab workflow captures screenshots at 320, 390, and 430 CSS pixels.
These illustrations are hand-authored SVG studies, not final offline 3D-rendered sprites. The next production art milestone is a modeled asset pipeline and environment asset kit, followed by an integrated vertical slice using the existing engine. Do not merge or deploy this lab as the production game.
