# Latchlings 2.0 audio review

This isolated build includes Studies 16–19. It is not a live deployment.

1. Extract the entire ZIP to a new folder. Python 3.8 or newer must already be installed.
2. On Windows, double-click `START-LATCHLINGS.cmd`. On macOS or Linux, run `python3 launch-review.py` in the extracted folder. The launcher binds only to the local computer and opens your default browser. No install, server access from the internet, or network downloads are required by the launcher.
3. If the browser does not open, visit http://127.0.0.1:8765/. Do not open index.html directly: the game uses local iframe and browser storage behavior that requires HTTP. If the port is already occupied, stop the earlier review server first. Changing the port creates a separate local save origin.
4. Click Play; browser audio starts from a gesture. The separate local origin has its own save; it does not read or change the live site's save.
5. Stop the server with Ctrl+C.

## Listening checklist
- Little Home: birds and brook under the title music; should be soft, not masking it.
- Opening: watch the breakfast, watering and shortcut flights. Listen for movement and arrival, then the Waykeeper call and reply. Try advancing quickly, resizing, and Reduced Motion.
- Puzzles: compare short/long movement, ordinary stop, capture, switch/turn and restored route. Sounds should remain distinct without becoming harsh.
- Regions: compare all eight environments as you unlock them.
- Settings: Music and Sound Effects independently off/on; leaving the tab should stop playback.
- Test headphones, speakers and physical phones at comfortable system volume.

The automated checks measure recordings and digital gains, not human listening. No new voice, synthesis, pitch changes or audio downloads at runtime. Credits are included. See VERIFIED-SOURCE.txt for exact build commit.
