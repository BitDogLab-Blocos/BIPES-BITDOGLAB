# Gera os pacotes portateis offline (Windows .exe e Linux .pyz) em offline/dist/
# Uso (na raiz do repositorio): .\offline\build_offline.ps1
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$Dist = Join-Path $PSScriptRoot "dist"
New-Item -ItemType Directory -Force -Path $Dist | Out-Null

$ZipPath = Join-Path $Dist "site.zip"
$ExePath = Join-Path $Dist "BIPES-BitDogLab-Offline.exe"
$PyzPath = Join-Path $Dist "BIPES-BitDogLab-Offline.pyz"
$CsPath  = Join-Path $PSScriptRoot "ServidorOffline.cs"

Write-Host "[1/3] Gerando site.zip a partir do HEAD comitado..." -ForegroundColor Cyan
git -C $Root archive --format=zip -o $ZipPath HEAD -- . `
  ":(exclude)hardware" `
  ":(exclude)docs" `
  ":(exclude)images/releases" `
  ":(exclude)images/readme" `
  ":(exclude)src/mobile" `
  ":(exclude).github" `
  ":(exclude)offline"

Write-Host "[2/3] Compilando BIPES-BitDogLab-Offline.exe (Windows)..." -ForegroundColor Cyan
$Csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $Csc /nologo /target:exe /optimize+ "/out:$ExePath" /reference:System.IO.Compression.dll "/resource:$ZipPath,site.zip" $CsPath

Write-Host "[3/3] Gerando BIPES-BitDogLab-Offline.pyz (Linux)..." -ForegroundColor Cyan
$Py = (Get-Command python -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source)
if (-not $Py) {
  $Py = "C:\Users\Jonas\AppData\Local\Programs\Python\Python313\python.exe"
}
@"
import io, os, zipfile

src_zip = r'$ZipPath'
out_pyz = r'$PyzPath'

main_py = r'''import http.server, mimetypes, os, socketserver, subprocess, sys, urllib.parse, webbrowser, zipfile

archive_path = os.path.dirname(os.path.abspath(__file__))
zf = zipfile.ZipFile(archive_path, "r")
entries = {name.replace("\\", "/"): name for name in zf.namelist() if not name.endswith("/") and name != "__main__.py"}

class ZipHandler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args): pass
    def do_GET(self):
        path = urllib.parse.unquote(urllib.parse.urlparse(self.path).path).lstrip("/")
        if not path or path.endswith("/"):
            path += "index.html"
        if path not in entries:
            if (path + "/index.html") in entries:
                self.send_response(302)
                self.send_header("Location", "/" + path + "/")
                self.end_headers()
                return
            self.send_response(404)
            self.end_headers()
            self.wfile.write(f"404 Not Found: {path}".encode("utf-8"))
            return
        data = zf.read(entries[path])
        mime, _ = mimetypes.guess_type(path)
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

with socketserver.ThreadingTCPServer(("127.0.0.1", 0), ZipHandler) as httpd:
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/src/pages/"
    print("============================================================", flush=True)
    print("  BIPES-BitDogLab Offline (Linux, arquivo unico .pyz)", flush=True)
    print(f"  Endereco : {url}", flush=True)
    print(f"  Arquivos : {len(entries)} carregados direto da memoria", flush=True)
    print("  Mantenha este terminal aberto. Pressione Ctrl+C para sair.", flush=True)
    print("============================================================", flush=True)
    if "--no-browser" not in sys.argv:
        try:
            if sys.platform.startswith("linux"):
                subprocess.Popen(["xdg-open", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            else:
                webbrowser.open(url)
        except Exception:
            pass
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
'''

buf = io.BytesIO()
with zipfile.ZipFile(src_zip, 'r') as zin, zipfile.ZipFile(buf, 'w', compression=zipfile.ZIP_STORED) as zout:
    zout.writestr('__main__.py', main_py.encode('utf-8'))
    for info in zin.infolist():
        if not info.is_dir():
            zout.writestr(info, zin.read(info.filename), compress_type=zipfile.ZIP_DEFLATED)

with open(out_pyz, 'wb') as f:
    f.write(b'#!/usr/bin/env python3\n')
    f.write(buf.getvalue())
"@ | & $Py -

Write-Host "`nConcluido! Arquivos prontos para upload em GitHub Releases:" -ForegroundColor Green
Get-ChildItem $Dist | Select-Object Name, @{N='MB';E={[math]::Round($_.Length/1MB, 2)}} | Format-Table -AutoSize
