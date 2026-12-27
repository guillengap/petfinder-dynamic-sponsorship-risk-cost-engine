import http.server, socketserver, urllib.parse, io, qrcode

class KioskHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/qr?"):
            query = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            data = query.get("data", ["https://petfinder.my"])[0]
            img = qrcode.make(data)
            buf = io.BytesIO()
            img.save(buf, format="PNG")
            self.send_response(200)
            self.send_header("Content-Type", "image/png")
            self.end_headers()
            self.wfile.write(buf.getvalue())
        else:
            super().do_GET()

with socketserver.TCPServer(("", 8000), KioskHandler) as httpd:
    print("Servidor Kiosco con QR local corriendo en puerto 8000")
    httpd.serve_forever()
