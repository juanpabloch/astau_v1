#!/usr/bin/env python3
"""Uso: python3 tools/preparar-produccion.py https://dominio.com[/subdirectorio]"""

import argparse
import re
import tempfile
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PLACEHOLDER = "https://DOMINIO-PENDIENTE.example"
PAGES = ("index.html", "clases/index.html", "astau/index.html", "404.html")
ROOT_FILES = (
    ".htaccess", "site.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png",
    "favicon.ico", "favicon.svg",
)


def build(base_url):
    output = ROOT / "astau-produccion.zip"
    prefix = urlsplit(base_url).path
    with tempfile.TemporaryDirectory(dir=ROOT) as work:
        tmp = Path(work) / output.name
        with ZipFile(tmp, "w", compression=ZIP_DEFLATED) as archive:
            for name in (*PAGES, "sitemap.xml"):
                content = (ROOT / name).read_text().replace(PLACEHOLDER, base_url)
                if name == "404.html" and prefix:
                    content = re.sub(r'((?:href|src)=")/', rf'\g<1>{prefix}/', content)
                archive.writestr(name, content)
            archive.writestr("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {base_url}/sitemap.xml\n")
            for name in ROOT_FILES:
                archive.write(ROOT / name, name)
            for path in sorted((ROOT / "assets").rglob("*")):
                if not path.is_file() or path.name.startswith("."):
                    continue
                rel = path.relative_to(ROOT)
                if "originales" in rel.parts or path.suffix == ".py" or path.name == "logo-original-recibido.svg":
                    continue
                archive.write(path, rel)
        tmp.replace(output)
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="URL pública HTTPS del sitio")
    args = parser.parse_args()
    url = args.url.rstrip("/")
    if not re.fullmatch(r"https://[a-zA-Z0-9.-]+(?::[0-9]+)?(?:/[a-zA-Z0-9._~-]+)*", url):
        parser.error("Ingresá una URL HTTPS sin parámetros ni fragmento.")
    print(build(url))
