# Latchlings Sound Effects — Sources and Licensing

All sound effects shipped in Latchlings are pre-recorded / pre-rendered audio assets. The game does **not** synthesize, procedurally generate, pitch-randomize, time-stretch, or create sound effects at runtime.

## License summary

The selected sound effects are from Kenney audio packs released under **Creative Commons CC0 1.0 Universal (Public Domain Dedication)**.

- License: Creative Commons CC0 1.0 Universal
- License URL: https://creativecommons.org/publicdomain/zero/1.0/
- Kenney support/licensing guidance: https://kenney.nl/support
- Attribution required: **No**
- Optional credit recommended by Kenney: `Kenney`

For provenance and future maintenance, the exact source asset for every shipping file is recorded below even though CC0 does not require attribution.

## Kenney — Interface Sounds

Official pack page: https://kenney.nl/assets/interface-sounds

The pack is published by Kenney under CC0. Source WAV copies were retrieved from the public `Calinou/kenney-interface-sounds` mirror of the Kenney pack, then copied/re-encoded only for consistent shipping format. No synthesized sound was introduced.

| Latchlings file | Original Kenney file | Purpose |
| --- | --- | --- |
| `assets/sfx/ui-tap.wav` | `click_001.wav` | Quiet ordinary button/menu tap |
| `assets/sfx/ui-back.wav` | `back_002.wav` | Back/close navigation |
| `assets/sfx/ui-open.wav` | `open_002.wav` | Opening settings/rules/pause-style UI |
| `assets/sfx/ui-confirm.wav` | `confirmation_001.wav` | Positive UI confirmation |
| `assets/sfx/hint.wav` | `question_002.wav` | Hint reveal |
| `assets/sfx/select-latchling.wav` | `select_004.wav` | Direct Latchling selection |
| `assets/sfx/cycle-latchling.wav` | `tick_001.wav` | Center D-pad Latchling cycling |
| `assets/sfx/invalid.wav` | `error_002.wav` | Invalid/no-movement input |
| `assets/sfx/switch.wav` | `switch_003.wav` | Board switch activation |
| `assets/sfx/turn.wav` | `tick_004.wav` | Subtle route-turner punctuation |
| `assets/sfx/capture.wav` | `confirmation_003.wav` | Successful nest capture |
| `assets/sfx/level-clear.wav` | `confirmation_002.wav` | Softer level-clear/results cue |
| `assets/sfx/next-level.wav` | `pluck_001.wav` | Soft cute Continue / Next Level cue |
| `assets/sfx/level-lose.wav` | `error_004.wav` | Out-of-moves result |
| `assets/sfx/campaign-complete.wav` | `bong_001.wav` | Campaign completion punctuation |

Transfer mirror used for the exact source files:
https://github.com/Calinou/kenney-interface-sounds

## Kenney — Impact Sounds

Official pack page: https://kenney.nl/assets/impact-sounds

The pack is published by Kenney under CC0. Source OGG copies were retrieved from the public `Boyquotes/kenney-impact-sounds-for-godot` mirror of the Kenney pack and transcoded to mono 44.1 kHz PCM WAV for predictable low-latency mobile-browser playback.

| Latchlings file | Original Kenney file | Purpose |
| --- | --- | --- |
| `assets/sfx/stop-soft.wav` | `impact_soft_medium_001.ogg` | All ordinary non-capture movement endpoints |
| `assets/sfx/stop-rock.wav` | `impact_mining_001.ogg` | Retained legacy source; inactive after unified-stop tuning |
| `assets/sfx/stop-anchor.wav` | `impact_metal_light_001.ogg` | Retained legacy source; inactive after unified-stop tuning |
| `assets/sfx/stop-blocked.wav` | `impact_generic_light_001.ogg` | Retained legacy source; inactive after unified-stop tuning |

Transfer mirror used for the exact source files:
https://github.com/Boyquotes/kenney-impact-sounds-for-godot

## Kenney — Foley Sounds / Woosh

Kenney's Foley Sounds pack is included in the Kenney game-asset collection and released under CC0. The selected pre-recorded wooshes were retrieved from the Gamesounds.xyz mirror of the Kenney Foley Sounds pack, then transcoded to mono 44.1 kHz PCM WAV.

Kenney collection reference:
https://kenney.nl/data/itch/preview/

Transfer mirror directory:
https://gamesounds.xyz/?dir=Kenney%27s%20Sound%20Pack/Foley%20Sounds/Woosh

| Latchlings file | Original Kenney file | Purpose |
| --- | --- | --- |
| `assets/sfx/move-short.wav` | `woosh2.ogg` | Short magnetic snap travel; 215 ms low-level lead-in trimmed |
| `assets/sfx/move-medium.wav` | `woosh5.ogg` | Medium magnetic snap travel; 107 ms low-level lead-in trimmed |
| `assets/sfx/move-long.wav` | `woosh8.ogg` | Long magnetic snap travel; 76 ms low-level lead-in trimmed |

## Runtime sound-design rules

- All audible SFX come from the source recordings listed above.
- The runtime may start, stop, pause, and set playback volume on those recordings. Those are ordinary playback controls, not sound generation.
- The runtime does **not** use oscillators or synthesized tones.
- The runtime does **not** modify `playbackRate` or pitch.
- The runtime does **not** randomly alter sounds.
- Magnetic movement is represented by one continuous recorded travel sound per snap, never a sound on each grid cell.
- The movement recordings have only their measured leading low-level padding trimmed; no playback speed, pitch, or time-stretch processing is used. Their strong attack now begins about 10 ms after playback starts.
- Every ordinary non-capture movement endpoint uses `stop-soft.wav`, regardless of whether the blocker is an edge, another Latchling, rock, anchor, door, gate, or rail.
- Ordinary traversal through a valid suit gate, color gate, or rail is intentionally silent to avoid clutter.
- Switches and turners may receive a restrained cue because they materially alter route/board behavior.

## Suggested voluntary credit

Although not legally required under CC0, a credits page may include:

`Sound effects by Kenney (kenney.nl), used under CC0.`

## Study 16 cinematic cues (review)

Existing shipping recordings are reused sparingly at semantic story events (route travel, missed landing, call, response, map reveal, machinery, reconnection). Cues are keyed to actual dialogue turns, not timers or resize events. No newly sourced recording or runtime synthesis is introduced. Music uses existing credited chapter tracks; mute preferences remain independent.

## Study 17 recorded environmental ambience (review)

Seven CC0 field-recording derivatives imported from the same public archive used for music, pinned to `f298bf5d4fa9a0f1552ce8ca437ea1d940b42d4f`. Exact original recording IDs, credits, license references and archive blob hashes are in `tools/ambience-sources.json`. The original archive's seamless Ogg loops are retained; MP3 compatibility copies are transcoded without speed or pitch changes. The two-layer mixer uses ordinary gain, looping and pause controls only. Ambience obeys Sound Effects mute; music remains independent. The original unified soft-stop and travel recordings remain unchanged. Low-level ambience ducks under salient feedback to leave the recorded tactile cues audible.

- birds: resaural, Freesound 634511, CC0 1.0, https://freesound.org/s/634511/
- brook: cher1101, Freesound 671883, CC0 1.0, https://freesound.org/s/671883/
- crickets: felixblume, Freesound 479041, CC0 1.0, https://freesound.org/s/479041/
- hearth: uniuniversal, Freesound 620007, CC0 1.0, https://freesound.org/s/620007/
- workroom: AlexLane, Freesound 459843, CC0 1.0, https://freesound.org/s/459843/
- storm: nickmaysoundmusic, Freesound 513251, CC0 1.0, https://freesound.org/s/513251/
- rain: joedeshon, Freesound 430765, CC0 1.0, https://freesound.org/s/430765/

## Study 18 tactile and scene feedback (review)

Five additional unmodified WAVs from the credited Kenney Interface Sounds pack, pinned to `4596a49eaf5a533948d49a47467f606bcdea70ff`. Exact blob IDs and license hash are in `tools/tactile-sources.json`. These are prerecorded/pre-rendered sound assets selected for material-like cues, not claims of field-recorded ceramic/paper. The ceramic-style seating accent accompanies the existing capture cue only; the unified non-capture soft-stop remains unchanged. A single continuous travel sound remains per snap; normal gate/rail passages remain silent. The new route-restoration cue is keyed to the actual Atlas destination reveal and once per reward. Cinematic dialogue advance cancels its previous cue; no generic Next click sound competes with it. Reduced Motion delivers distinct switch/turn feedback without delayed timers. Four-voice one-shot budget .40 plus travel .102, music .24 and two ambience slots capped at .09 each; conservative modeled maximum .922 of full scale, not an acoustic listening measurement.

- `assets/sfx/ceramic-seat.wav`: `glass_002.wav`, Kenney CC0.
- `assets/sfx/waykeeper-dial.wav`: `toggle_004.wav`, Kenney CC0.
- `assets/sfx/waykeeper-answer.wav`: `pluck_002.wav`, Kenney CC0.
- `assets/sfx/map-paper.wav`: `scratch_003.wav`, Kenney CC0.
- `assets/sfx/route-restored.wav`: `confirmation_004.wav`, Kenney CC0.

## Study 19 measured balance and animation-linked cues (review)

No new recordings or audio transformations. Based on Study 18 RMS/peak report, quieter gain for hint, confirm, restored-route and campaign cues; slightly stronger quiet Waykeeper reply and long travel. Environmental beds raised modestly within existing .09-per-voice ceiling. One-shot budget .34, maximum travel .126; full-scale linear ceiling .886 (theoretical only). Opening flights emit travel/arrival cues from real animation lifecycle; reduced motion emits immediate semantic arrival; canceled/reprojected flights cannot repeat a phase. All preference keys and unified ordinary landing remain unchanged. Actual device listening and acoustic balance are not established by these measurements.
