"""Serve only the extracted, local Latchlings review package."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import socket
import webbrowser

ROOT = Path(__file__).resolve().parent

class ReviewHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript", ".css": "text/css",
        ".webp": "image/webp", ".ogg": "audio/ogg",
        ".mp3": "audio/mpeg", ".wav": "audio/wav",
    }
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

class LocalReviewServer(ThreadingHTTPServer):
    # Windows SO_REUSEADDR permits a competing process to bind the same port.
    # Exclusive binding protects the local save origin and the intended server.
    allow_reuse_address = sys.platform != 'win32'
    def server_bind(self):
        if sys.platform == 'win32':
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()

def main():
    parser = argparse.ArgumentParser(description="Launch the isolated Latchlings audio review.")
    parser.add_argument("--port", type=int, default=8765, help="Local port (default 8765; 0 for an unused port)")
    parser.add_argument("--no-browser", action="store_true", help="Do not open a browser automatically")
    args = parser.parse_args()
    if not 0 <= args.port <= 65535:
        parser.error("port must be 0 through 65535")
    if not (ROOT / "index.html").is_file() or not (ROOT / "VERIFIED-SOURCE.txt").is_file():
        print("Extract the entire review ZIP before starting this launcher.", file=sys.stderr)
        return 1
    handler = partial(ReviewHandler, directory=str(ROOT))
    try:
        server = LocalReviewServer(("127.0.0.1", args.port), handler)
    except OSError as exc:
        print(f"Could not open local port {args.port}: {exc}. Close the previous review server or choose --port 8766.", file=sys.stderr)
        return 1
    with server:
        url = f"http://127.0.0.1:{server.server_address[1]}/"
        print(f"READY {url}", flush=True)
        print("Local review only. Live-site progress is separate. Press Ctrl+C to stop.", flush=True)
        if not args.no_browser:
            try:
                if not webbrowser.open(url):
                    print("Open the URL above in your browser.", flush=True)
            except Exception:
                print("Open the URL above in your browser.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0

if __name__ == "__main__":
    sys.exit(main())
