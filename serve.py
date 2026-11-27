#!/usr/bin/env python3
"""Serve only this demo on the local computer. Python standard library only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import argparse
import webbrowser

def main():
    parser = argparse.ArgumentParser(description='Atelier local inventory demo')
    parser.add_argument('--port', type=int, default=8787)
    parser.add_argument('--open', action='store_true')
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    class Handler(SimpleHTTPRequestHandler):
        extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.mjs':'text/javascript'}
        def end_headers(self):
            self.send_header('Cache-Control', 'no-cache')
            super().end_headers()
    try:
        server = ThreadingHTTPServer(('127.0.0.1', args.port), partial(Handler, directory=str(root)))
    except OSError as exc:
        raise SystemExit(f'Could not start port {args.port}: {exc}. Try --port {args.port + 1}.')
    url = f'http://127.0.0.1:{args.port}'
    print(f'Atelier is ready: {url}\nKeep this window open. Press Ctrl+C to stop.', flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nAtelier stopped.')
    finally:
        server.server_close()

if __name__ == '__main__':
    main()
