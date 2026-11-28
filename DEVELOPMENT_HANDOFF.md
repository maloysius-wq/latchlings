# Development Handoff

## REPOSITORY ACCESS PRE-FLIGHT — HARD GATE

For repository work, GitHub is the canonical path. If GitHub repository functions are not already loaded, the first tool action for a repository task must be connector/plugin discovery for `GitHub`. Read this file through the GitHub connector before using a local checkout. If the wrong route is attempted first, recover immediately through GitHub and continue the original request without asking the user to repeat the plugin instruction. See `AGENTS.md` and `.github/REPOSITORY_ACCESS_PREFLIGHT.md`.

## Current state — 2026-11-28

### Latchlings 2.0 visual overhaul — IN PROGRESS (isolated review branch)

**Study 05 IN PROGRESS:** Package baked local sprites, build a separate animated Little Home and first-ten-level Sunpetal review slice. Use the exact production `simulateState` function and its pure dependencies, extracted at build time from the canonical source; no parallel movement rules, no production storage/economy writes. Keep generated sprites and metadata in a reproducible review bundle. No main or live deployment changes. Validate actual controls, sprite registration, reduced motion and narrow phone layouts before completing this milestone.


**Study 04 refined environment and first modeled resident sprites COMPLETE as review assets; production integration PARTIAL.** User approved Study 03 direction. Smooth per-vertex normals, deeper layered cliff terrain, softer shadow filtering, ambient bounce, window flowers; six measured Home anchors including porch/step, garden, tree, path and arrival. Workshop exports normalized anchor coordinates with the same render projection. New `art-lab/environment/resident-mesh.js` and `residents.html`: five canonical residents, seven expressions, four deformation poses, shared camera/frame and floor anchor. Original mesh geometry, no third-party assets. Exact tested source `6d8f4aaff3d2fd011abc5a9cb9d0426bdcdcdb8a` [Validate Art Lab](https://github.com/maloysius-wq/latchlings/actions/runs/46191891407) PASS: 30 actual-control clears, 8 environment assets, alternate camera, anchor overlay/metadata, 27 resident renders and fixed floor registration; artifact `15282570102`. Downloaded and visually reviewed actual images: stronger organic shapes and terrain, coherent colors, expressive clay-like residents; character eyes and suit markings still need small-cell readability tests. Home remains an offline bake (188,746 triangles), not a runtime WebGL dependency. All generated sprites are still review artifacts, not checked-in production assets. Earlier full production regression [run 46190366038](https://github.com/maloysius-wq/latchlings/actions/runs/46190366038) now confirmed PASS on `ec387dbb`; later art-only commits do not touch production code, exact latest full run not confirmed. Next milestone: package optimized static sprites with registration metadata, compose animated resident/prop layers in Little Home and use the existing puzzle engine for an isolated Sunpetal vertical slice. No changes to main, live game, campaign definitions, production saves or economy.


**Study 03 modeled environment workshop and sprite export COMPLETE; production artwork/integration PARTIAL.** Original 3D mesh kit in `art-lab/environment/mesh-kit.js` (eight assets, assembled Home 15,954 triangles), WebGL2 orthographic sprite baker with depth and shadow mapping, interactive workshop with alternate view and 768px transparent PNG export. Linked from Study 02; no production runtime or saves modified. Exact tested source `b44dae8f0d5e0e67553d18d3588f13efcc14817a` [Validate Art Lab](https://github.com/maloysius-wq/latchlings/actions/runs/46191136109) PASS: existing 30 control clears/18 screenshots and all eight sprite exports, alternate camera, pixel transparency, finite geometry, color diversity, two viewport widths, no script errors. Artifact `15282030481` includes 29 PNG files (eight transparent sprites, alternate Home, two workshop captures and 18 earlier views). Downloaded and visually reviewed actual renders: cottage architecture and flower bed read well; terrain radial faceting, shallow visible cliff, tree crown faceting and generic lighting still need refinement. First-pass low-poly art, not final clay-like render. Baked PNGs are CI review artifacts, not committed runtime assets. Workshop requires its three sibling files and WebGL2 during baking; future game should use static optimized sprites. Next: refine terrain/vegetation/materials, add fixed projection and anchor registration, modeled resident sprites and motion layers, then integrate a Sunpetal vertical slice with original production engine. No main merge/deployment. Full production regression run `46190366038` was still in progress at last check; no pass claimed.


**Study 02 implementation and targeted browser verification COMPLETE; overall overhaul PARTIAL.** User approved the Study 01 direction and requested continuation. Shared `art-lab/resident-art.js` and `board-art.js` now supply original SVG art across the standalone HTML, including canonical five residents, seven expressions, ten copied introductory puzzle definitions, animations and 14 mechanic/state samples. `tools/build-art-lab.cjs` synchronizes embedded modules; `art-lab/README.md` describes scope. Product art remains vector study, not final rendered models. No game runtime, campaign, saves, economy, story or main deployment changes. Tested exact art source `ec387dbb5388a42aeb991c84fb28e382e4779122` in [Validate Art Lab](https://github.com/maloysius-wq/latchlings/actions/runs/46190366054): PASS, 3 portrait viewports, 6 views, 30 actual-control clears, exact level data/bundle checks; artifact `15280449582` contains 18 captures. Downloaded and reviewed 390px contact sheet: coherent palette and identities; illustrations remain simplified and several lab screens scroll (full-page capture is not viewport containment certification). Earlier art/full CI failed before tests because `ubuntu-latest` advanced to unsupported Ubuntu 26.04 with Playwright 1.55; branch workflows pinned to Ubuntu 24.04, browser installation now passes. Full production regression [run](https://github.com/maloysius-wq/latchlings/actions/runs/46190366038) was still running at handoff; no full-suite pass claimed. Next: actual modeled/rendered sprite asset pipeline and detailed environment kit, then production vertical slice with original engine and mobile fit; keep prototype and live release separate until approved.

Player approved the November 28 comprehensive design audit and its staged, separately reviewed overhaul. Branch `latchlings-2-art-overhaul` starts at main `5d625019314341065ad3942c39a3dd5252260f3b`. First milestone: an isolated interactive art-direction study, not production replacement. Explore handcrafted miniature world, consistent character identity, quiet physical board surfaces, accessible controls, Atlas, Journal and cinematic composition. Preserve all campaign/economy/story/save contracts; do not modify production entry point or publish prototype as live game. Production merge/deploy follows the art acceptance gate described in the approved audit. Previous phone-viewport verification remains a separate outstanding handoff item.

## Prior state — 2026-10-20

### Phone-sized browser viewport — IN PROGRESS

Bounded presentation change on the existing development branch, followed by the authorized merge/deploy/live verification. Large browser windows use a centered same-origin phone preview:390×844,360×800 or320×568, selecting a complete phone profile that fits; native portrait phones and short landscape layouts remain full viewport. A real iframe keeps mobile media queries, fixed overlays and measured cinematics coherent without changing the game, controls or save origin. New viewport regression observed RED before implementation. Independent review's Large Text overlap was reproduced and fixed by shell sizing only; targeted Large Text assertions now pass at four desktop/four native layouts. Full regression and publication follow; details: `docs/reviews/2026-10-20-phone-viewport.md`. Preserve unrelated artifacts.

### Release policy — current player authorization

The player explicitly authorized merging this work into `main` and publishing it on October20. For future approved Latchlings implementation work, completion includes merge, deployment to the existing GitHub Pages test site, and live verification unless the player explicitly requests branch-only work. Older "do not merge/deploy" statements in plans and historical records describe superseded review phases, not the current authorization. Preserve saves, run relevant verification, and report the actual published commit; never equate a branch push with a live release.

### October20 release — LIVE, verified

The reviewed campaign rebuild and earned economy are merged into `main` and published at [the live game](https://maloysius-wq.github.io/latchlings/). First published release `ba8f5b91286285190d9199e97781e9a7599d7aec` preserves the game/test tree of `7c1796e`, whose [Validate Game](https://github.com/maloysius-wq/latchlings/actions/runs/39479701591) and [Repository Access Guard](https://github.com/maloysius-wq/latchlings/actions/runs/39479701785) both passed. [Pages deployment](https://github.com/maloysius-wq/latchlings/actions/runs/39482075383) PASS; Pages API confirms that exact commit built with no error. All19 changed public game assets match committed bytes. Fresh live browser smoke PASS at320×568 Large Text/Reduced Motion,390×844 and430×932: actual Level1 clears, energy20→19, coins0→30, confirmed hints30→15, free cached hint, reload persistence, insufficient-funds prevention and21-tap Opening. Release closeout changes documentation only; verify its Pages commit and CI and report those exact results at delivery. Evidence and external testing limits: `docs/reviews/2026-10-20-live-release.md`.

### Energy and earned currency — completed software verification

**IMPLEMENTED, MERGED AND LIVE; see October20 release above.** Review branch `codex/campaign-rebuild-20261005`, baseline `11e5cd6`; final runtime/test commit `1a12c38012c54d5e5635e7e00da57f18e9a3232d`. Energy20/cap20, +1/15min, first-valid-move charging and free paid resume; coins10/20/30 cumulative, replays2/4/6, confirmed successful hints15 and +5 moves40. Native transactional wallet, durable attempts/receipts, compatible backups and import recovery are implemented. Four Important independent-review defects have reproduced RED→GREEN fixes. Final full44-suite `npm test` PASS, exit0, including61 financial cases,90 actual-control campaign clears/270 captures and294 economy UI captures across12 configurations. Exact-source [Validate Game](https://github.com/maloysius-wq/latchlings/actions/runs/39444674310) PASS. Separate post-review matrices PASS:180 story and2,160 gameplay captures (source `684cc2c`, before final phone-layout fixes); final-source UI includes affected layouts and enlarged-font stress. All eight campaign files remain unchanged. Review delivery `7c1796e` passed both workflows. One deferred Minor: recharge countdown is inside wallet details, not directly on Home/Atlas strips. Exact evidence, screenshots, decisions and external device/AT/audio/player-balance checks: `docs/reviews/2026-10-19-energy-currency.md`. Design/plan: `docs/superpowers/specs/2026-10-19-energy-currency-design.md`, `docs/superpowers/plans/2026-10-19-energy-currency.md`. No payments, Undo or voice playback; preserve contracts below.

### Campaign rebuild — 2026-10-05

**COMPLETE — software implementation, independent-review repairs, local verification and source-commit CI.** Native branch `codex/campaign-rebuild-20261005`, based on live `c79f39f`: 350 reviewed levels, 329 replacements / 21 deliberate retentions; all 400 optima proven, zero canonical duplicates, original slot margins and exact Chapter 1 preserved. Independent review's fifteen switch-free Stormswitch clears are repaired and permanently guarded. Fresh full **37-suite `npm test` PASS, exit 0**, including **90 actual-control clears / 270 captures**; story matrix **180 captures PASS**, gameplay matrix **45 boards / 2,160 captures / 69 verified moving PASS**, all eight final hashes and `git diff --check` PASS. Exact source/test commit `5689c8014b3c328d6c4bd3fd07bdc6b45dedc85e` passed [Validate Game](https://github.com/maloysius-wq/latchlings/actions/runs/37651818577) and [Repository Access Guard](https://github.com/maloysius-wq/latchlings/actions/runs/37651818540). This closeout changes documentation only; verify both workflows on the delivered documentation head before handback, and report its exact SHA/results. See `docs/reviews/2026-10-05-campaign-rebuild.md` for failures investigated, screenshots and hashes. Preserve saves, Daily isolation, story and pre-Astra controls. No merge/deploy; physical-device, assistive-technology, audio and human enjoyment checks remain unverified.

### Release — 2026-09-30

**COMPLETE — authorized merge and live deployment verified.** The player explicitly authorized publication on September 30. `main` fast-forwarded from `47103e9` to release `7e8188f1932ff01ee7698a213678e9225e5253f3`, preserving the reviewed `d00cb4b` game/test tree; release closeout changes documentation only. GitHub Pages publishes `main` from `/` to [the live game](https://maloysius-wq.github.io/latchlings/). Earlier no-merge/no-deploy and unmerged statements below describe the previous review phase, not current release status. Preserve the review branch and unrelated local evidence.

- Fresh verification: full 17-suite `npm test` **PASS before merge and again on merged `main`**; `git diff --check` **PASS**; all eight protected campaign hashes **MATCH**. No game/test source changes were introduced for release.
- [Pages deployment](https://github.com/maloysius-wq/latchlings/actions/runs/36712609354) **PASS** on `7e8188f`; Pages API confirms that exact commit `built`, no error. All **22 changed HTML/JS/CSS assets** served by the public site match Git commit bytes by SHA-256.
- Live fresh-browser smoke **PASS** at 320×568 Large Text/Reduced Motion, 390×844 and 430×932: Home Play, Opening, Skip/first Level 1, exact 21 tapped Opening lines at 390px, no script/HTTP errors. Representative live Home/Opening/Level 1 screenshots reviewed. Evidence/script: `C:/RetroRig_Codex_Handoff/audit-latchlings/final-audit-20260929/release-live-evidence/` and `release-live-smoke.cjs` alongside it. These are browser checks, not physical-device certification.
- [Repository Access Guard](https://github.com/maloysius-wq/latchlings/actions/runs/36712611974) **PASS** on release. [Validate Game](https://github.com/maloysius-wq/latchlings/actions/runs/36712611911) was still running when this documentation closeout was written; consult its result and subsequent documentation-head runs before claiming exact-head CI acceptance. Previously reviewed product CI and both fresh local full runs passed.

**COMPLETE — software repairs A1–A13, local verification and product-commit CI.** Changes cover grounded residents, readable place/action details and short-phone motives, earned Journal/Atlas summaries, measured action scenes, whole Home framing, consistent materials, tall-phone scene budgets, Atlas contrast, UI layering and Opening resize timing. See `docs/reviews/2026-09-29-audit-repairs.md` for item-by-item evidence. Preserve unrelated untracked evidence; no merge/deployment. Physical-device and subjective player review remain external.

Starting product: `63fa4cf`; the independent audit reopened presentation/earned-knowledge gaps despite its 16-suite functional acceptance. Local audit/repair evidence: `C:/RetroRig_Codex_Handoff/audit-latchlings/final-audit-20260929/`. Older completion records are historical, not closure of A1–A13.

- Repository: `maloysius-wq/latchlings`; review branch: `codex/audit-polish-20260924`. Starting product was `63fa4cf31a559207e98c1795cc1e722879792b15`. Do not merge or deploy without a separate player instruction.
- The approved game-polish execution guide (`docs/superpowers/plans/2026-09-24-game-polish-execution-guide.md`) is complete through reliability/gameplay, phone presentation, and story staging. The branch remains unmerged.

## Product contracts

- Preserve 400 numbered campaign slots, move/star rules, and campaign/Daily progress isolation. Chapter 1 remains byte-protected. The approved October 5 rebuild may replace Chapter 2–8 definitions/solutions while preserving each slot's allowance; their hashes below describe the historical release.
- Preserve the player-paced 21-line Opening, tap/keyboard advancement for every spoken line, the canonical title-screen Little Home and measured porch, Story replay/Skip, and Reduced Motion and Large Text behavior. There is no narrator voice.
- Keep the accepted pre-Astra Reset/D-pad/Hint puzzle controls. Do not add Undo.
- Preserve route endpoints, resident/landmark/dialogue clearances, the 320×568 Large Text board/Route Tip gap, earned and immediately skippable Level 50/100/150/200 rewards, and the Level 400 parcel's measured arrival at the canonical porch.

## Source and checks

- Opening scene and motion: `opening-cinematic400.js`, `style400-opening-cinematic.css`, `tests/opening-world-coherence.browser.cjs`.
- Other films and map/Homeward staging: `cinematics400.js`, `style400-cinematics.css`, `tests/story-staging.browser.cjs`.
- Milestone rewards and ending: `style400-production-slice.css`, `style400-ui.css`, `tests/story-payoffs.browser.cjs`.
- `npm test` runs44 chained suites: all37 campaign/presentation/gameplay suites plus seven economy suites (policy, storage, attempts, rewards, purchases, backups, UI). It includes90 actual-control clears/270 campaign captures and294 economy UI captures. Run `node tests/phone-stage-certification.browser.cjs` separately for180 story captures and `node tests/campaign-polish.browser.cjs --capture-matrix` for2,160 gameplay captures. Run `git diff --check`; compare all eight campaign hashes against the accepted October5 values in `docs/reviews/2026-10-05-campaign-rebuild.md`, not the historical September table below. Economy runtime: `economy400-{core,store,game,ui}.js`, `style400-economy.css`; detailed current evidence is in the October19 economy review. Ordinary continuation needs this handoff and current code, not archived execution history.

September 29 final local verification: **PASS** full 17-suite `npm test`, all 400 authored routes, the separate 180-capture / five-viewport Normal/Large Text OS/in-game Reduced Motion matrix, all eight campaign hashes, and `git diff --check`. The audit suite produced 211 additional captures at 320×568, 390×844 and 430×932, including motion/settled and dialogue-hidden views; its 800 short-phone motive renders, chapter knowledge boundaries, measured route/parcel landing, and Home framing checks passed. Representative frames were visually reviewed for Opening, Across, dated maps, Homeward, Levels 50/100/150/200 rewards, Levels 1/51/301/366, and the Level 400 ending. Captures are local temporary evidence, not game assets.

Published product/tests: `ddaf0e1c42bfcb133aee1096f5e4586ec9277804`. GitHub [Validate Game](https://github.com/maloysius-wq/latchlings/actions/runs/36669561247) and [Repository Access Guard](https://github.com/maloysius-wq/latchlings/actions/runs/36669561294) both **PASS** on that exact SHA. This closeout changes documentation only; product/test sources stay identical. The review branch remains unmerged and undeployed.

Timed-test note: an earlier Homeward attempt missed the 1.2s report phase; diagnostics found the scene already at redraw with visible routes. The test now records each actually rendered phase before driver/layout delay can miss it, retaining cause/route/line assertions. Its focused six-configuration rerun passed. A baseline navigation timeout before assertions remains of unestablished cause; final local checks have no failures. Do not infer physical-device certification from browser-suite names.

### Protected campaign SHA-256 baseline

| File | SHA-256 |
|---|---|
| `campaign400-1.js` | `8F3F99F27B3CEA194CD41F8C45F1802BC080B5D423B9F03AD0D465A57433A003` |
| `campaign400-2.js` | `5C2EFE317C5AA57C4A67C30DFC3DCCCCF1941144623D75F9884D8028706F3E96` |
| `campaign400-3.js` | `F42CBCB06FFDFDBEC5B91C6E7DBB7925CF73125B3C8EDD23F4814B37E56027B9` |
| `campaign400-4.js` | `9CB48060E6F46E8755F9035FCF16239C46624B918E40E4A10750571CD02AE9E9` |
| `campaign400-5.js` | `A4FB2C11D338CAFC90266A49F751E91471B7E97E88F61879D7FD0D1F5F7545D5` |
| `campaign400-6.js` | `EEEBA272F0543CE044F027A0B2A79791198B223BEBDF75A382F68F06F486B363` |
| `campaign400-7.js` | `54B0655F5854C5D4842526119090A68A6C91D6B31E0B84A4B245601BB96769A0` |
| `campaign400-8.js` | `7F0E5DEA01B184E59CB7C44632376D6EA3C1916368CE3EB89B850714741CA987` |

## Remaining work and evidence limits

- The bounded A7 Story/Atlas material corrections are implemented. V04 universal subjective art acceptance remains **PARTIAL / PLAYER REVIEW**, not a promise that every surface is professional final art. Keep the current 21-tap Opening until player testing calls for a pacing change.
- Physical iOS/Android touch, safe-area and performance checks; real screen-reader use; and subjective audio balance on speakers/headphones remain **unverified**. Browser tests do not establish those results.

## History and stage completion index

The complete pre-compaction handoff, including every old commit, failure, screenshot path, and CI run, is preserved in [the `63fa4cf` Git revision](https://github.com/maloysius-wq/latchlings/blob/63fa4cf31a559207e98c1795cc1e722879792b15/DEVELOPMENT_HANDOFF.md). Earlier history is in `DEVELOPMENT_HANDOFF_ARCHIVE_*.md`. For ordinary work, use this short handoff and current code; open the historical revision only when its provenance is needed. The original audit and item-by-item reconciliation remain in `LATCHLINGS_VISUAL_STORY_AUDIT.md` and `ASTRA_AUDIT_ACCEPTANCE_MATRIX.md`.

### Reliability/gameplay stage

Completed 2026-09-24; details and baseline failure evidence are in the pre-compaction handoff linked above and `docs/superpowers/plans/2026-09-24-reliability-gameplay.md`.

### Phone Presentation completion evidence

Completed 2026-09-24; the 180-case matrix and commit evidence are in the pre-compaction handoff and `docs/superpowers/plans/2026-09-24-phone-presentation.md`.

### Story Staging / Game Polish final verification

Completed 2026-09-25, with final visual polish verified on 2026-09-28 at `63fa4cf`; details are in the pre-compaction handoff and `docs/superpowers/plans/2026-09-24-story-staging.md`.
