#!/usr/bin/env python3
"""Frontend development server."""
import http.server
import socketserver
import os
from pathlib import Path

PORT = 3000
FRONTEND_DIR = Path(__file__).parent / 'frontend'

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=FRONTEND_DIR, **kwargs)
    
    def log_message(self, format, *args):
        print(f'[Frontend] {format % args}')

if __name__ == '__main__':
    os.chdir(FRONTEND_DIR)
    with socketserver.TCPServer(("", PORT), MyHTTPRequestHandler) as httpd:
        print(f'\n✅ Frontend Server Running!')
        print(f'   🌐 URL: http://127.0.0.1:{PORT}')
        print(f'   📁 Serving from: {FRONTEND_DIR}')
        print(f'   ⬅️  Backend API: http://127.0.0.1:8001')
        print(f'\nPress CTRL+C to stop\n')
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\n\nServer stopped.')
