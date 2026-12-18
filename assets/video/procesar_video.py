#!/usr/bin/env python3
"""
ASTAU · Procesar video de hero

Desde la carpeta assets/video:

    python3 procesar_video.py hero_index_v4 --poster inicio
    python3 procesar_video.py hero_clases_v1 --poster clases --x 0.7
    python3 procesar_video.py hero_clases_v1 --preview --x 0.7   (solo mira el recorte)
    python3 procesar_video.py hero_clases_v1 --poster clases --sin-mobile
        (solo optimiza mp4 + webm y genera el poster horizontal, sin versión vertical)

Genera, a partir del video original:

    hero_xxx.mp4            H.264 optimizado (mismo nombre, mucho más liviano)
    hero_xxx.webm           VP9
    hero_xxx-mobile.mp4     vertical 9:16, 720x1280
    hero_xxx-mobile.webm    vertical 9:16, 720x1280
    ../img/poster-NOMBRE.webp / .jpg          primer frame, 16:9
    ../img/poster-NOMBRE-mobile.webp / .jpg   primer frame, recorte vertical

El original se mueve a originales/ la primera vez y de ahí se lee siempre,
así se puede volver a correr (por ejemplo con otro --x) sin perder calidad.

Requiere ffmpeg y ffprobe; cwebp para los .webp (brew install ffmpeg webp).
"""

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

# ---------------------------------------------------------------- ajustes ---
ANCHO_MAX = 1920            # ancho máximo del video horizontal
MOBILE = (720, 1280)        # tamaño del video vertical

CRF_MP4 = 23                # H.264: menor = más calidad y más peso (18-28)
CRF_MP4_MOBILE = 24
CRF_WEBM = 34               # VP9: menor = más calidad y más peso (30-40)
CRF_WEBM_MOBILE = 36

CALIDAD_WEBP = 78
CALIDAD_JPG = 3             # ffmpeg -q:v, 2 = mejor, 5 = más liviano

EXTENSIONES = (".mp4", ".mov", ".m4v", ".mkv", ".webm")
# -----------------------------------------------------------------------------


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"\nError al ejecutar:\n  {' '.join(map(str, cmd))}\n\n{r.stderr[-2000:]}")
    return r.stdout


def kb(path):
    n = path.stat().st_size
    return f"{n / 1_048_576:.1f} MB" if n >= 1_048_576 else f"{n / 1024:.0f} KB"


def info(path):
    data = json.loads(run([
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_streams", "-show_format", str(path),
    ]))
    video = next(s for s in data["streams"] if s["codec_type"] == "video")
    audio = any(s["codec_type"] == "audio" for s in data["streams"])
    return int(video["width"]), int(video["height"]), audio, float(data["format"]["duration"])


def buscar_original(carpeta, nombre):
    """Devuelve el original: primero en originales/, si no lo mueve ahí."""
    nombre = Path(nombre).stem if Path(nombre).suffix.lower() in EXTENSIONES else nombre
    originales = carpeta / "originales"

    for ext in EXTENSIONES:
        p = originales / f"{nombre}{ext}"
        if p.exists():
            return nombre, p

    for ext in EXTENSIONES:          # .mp4 antes que .webm: mejor fuente
        p = carpeta / f"{nombre}{ext}"
        if p.exists():
            originales.mkdir(exist_ok=True)
            destino = originales / p.name
            shutil.move(str(p), destino)
            print(f"Original movido a originales/{p.name}")
            return nombre, destino

    sys.exit(f"No encontré '{nombre}' ({', '.join(EXTENSIONES)}) en {carpeta}")


def filtro_horizontal(ancho):
    escala = f"scale={ANCHO_MAX}:-2:flags=lanczos," if ancho > ANCHO_MAX else ""
    return f"{escala}setsar=1"


def filtro_vertical(x):
    """Recorte 9:16 de toda la altura. x: 0 = izquierda, 0.5 = centro, 1 = derecha."""
    w, h = MOBILE
    return (f"crop=trunc(ih*9/16/2)*2:ih:(iw-ow)*{x}:0,"
            f"scale={w}:{h}:flags=lanczos,setsar=1")


def mp4(src, dst, vf, crf, audio):
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", vf,
         "-c:v", "libx264", "-preset", "slow", "-crf", str(crf),
         "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
         *(["-c:a", "aac", "-b:a", "96k"] if audio else ["-an"]),
         str(dst)])


def webm(src, dst, vf, crf, audio):
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", vf,
         "-c:v", "libvpx-vp9", "-crf", str(crf), "-b:v", "0",
         "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p",
         *(["-c:a", "libopus", "-b:a", "64k"] if audio else ["-an"]),
         str(dst)])


def poster(src, base, vf, tmp):
    """Primer frame (segundo 0) como .jpg y .webp."""
    png = tmp / f"{base.name}.png"
    run(["ffmpeg", "-v", "error", "-y", "-ss", "0", "-i", str(src),
         "-vf", vf, "-frames:v", "1", str(png)])
    jpg = base.with_suffix(".jpg")
    run(["ffmpeg", "-v", "error", "-y", "-i", str(png), "-q:v", str(CALIDAD_JPG), str(jpg)])
    salida = [jpg]
    if shutil.which("cwebp"):
        wp = base.with_suffix(".webp")
        run(["cwebp", "-quiet", "-q", str(CALIDAD_WEBP), str(png), "-o", str(wp)])
        salida.insert(0, wp)
    else:
        print("  Aviso: falta cwebp (brew install webp), no se generó el .webp")
    return salida


def preview(src, x, duracion, tmp):
    """Hoja con 6 cuadros del recorte vertical a lo largo del clip."""
    out = tmp / f"{src.stem}-preview-x{x}.jpg"
    paso = max(duracion / 6, 0.1)
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf",
         f"fps=1/{paso:.3f},{filtro_vertical(x)},scale=240:-2,tile=6x1",
         "-frames:v", "1", str(out)])
    return out


def main():
    ap = argparse.ArgumentParser(
        description="Genera mp4/webm optimizados, versión vertical y posters de un video de hero.")
    ap.add_argument("video", help="nombre del video, con o sin extensión (ej. hero_index_v4)")
    ap.add_argument("--poster", help="nombre del poster: --poster inicio → poster-inicio.webp "
                                     "(por defecto el nombre del video)")
    ap.add_argument("--x", type=float, default=0.5,
                    help="posición del recorte vertical: 0 izquierda, 0.5 centro, 1 derecha")
    ap.add_argument("--sin-audio", action="store_true", help="quita el audio de todos los videos")
    ap.add_argument("--sin-mobile", action="store_true", help="no genera la versión vertical")
    ap.add_argument("--img", default="../img", help="carpeta de los posters (por defecto ../img)")
    ap.add_argument("--preview", action="store_true",
                    help="solo genera una hoja de cuadros del recorte vertical para elegir --x")
    a = ap.parse_args()

    if not 0 <= a.x <= 1:
        sys.exit("--x tiene que estar entre 0 y 1")
    for herramienta in ("ffmpeg", "ffprobe"):
        if not shutil.which(herramienta):
            sys.exit(f"Falta {herramienta} (brew install ffmpeg)")

    carpeta = Path.cwd()
    nombre, src = buscar_original(carpeta, a.video)
    ancho, alto, tiene_audio, duracion = info(src)
    audio = tiene_audio and not a.sin_audio
    print(f"Original: {src.name} · {ancho}x{alto} · {duracion:.1f}s · "
          f"{'con' if tiene_audio else 'sin'} audio · {kb(src)}")

    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)

        if a.preview:
            hoja = preview(src, a.x, duracion, tmp)
            destino = carpeta / "originales" / hoja.name
            shutil.copy(hoja, destino)
            print(f"Preview: originales/{destino.name}")
            if sys.platform == "darwin":
                subprocess.run(["open", str(destino)])
            return

        img = (carpeta / a.img).resolve()
        img.mkdir(parents=True, exist_ok=True)
        base_poster = img / f"poster-{a.poster or nombre}"
        hecho = []

        print("Horizontal…")
        vf = filtro_horizontal(ancho)
        dst = carpeta / f"{nombre}.mp4"
        mp4(src, dst, vf, CRF_MP4, audio)
        if src.suffix.lower() == ".mp4" and dst.stat().st_size >= src.stat().st_size:
            shutil.copy(src, dst)   # el original ya era más liviano: se queda ese
            print("  El mp4 original ya era más liviano: se usa tal cual")
        hecho.append(dst)
        dst = carpeta / f"{nombre}.webm"
        webm(src, dst, vf, CRF_WEBM, audio)
        hecho.append(dst)
        hecho += poster(src, base_poster, vf, tmp)

        if not a.sin_mobile:
            print(f"Vertical (x={a.x})…")
            vf = filtro_vertical(a.x)
            for fn, ext, crf in ((webm, "webm", CRF_WEBM_MOBILE), (mp4, "mp4", CRF_MP4_MOBILE)):
                dst = carpeta / f"{nombre}-mobile.{ext}"
                fn(src, dst, vf, crf, audio)
                hecho.append(dst)
            hecho += poster(src, base_poster.with_name(base_poster.name + "-mobile"), vf, tmp)

    print("\nListo:")
    for p in hecho:
        print(f"  {kb(p):>8}  {p.relative_to(carpeta.parent) if p.is_relative_to(carpeta.parent) else p}")

    v, pp = f"assets/video/{nombre}", f"assets/img/{base_poster.name}"
    q = "(max-width: 63.99rem) and (orientation: portrait)"
    m = not a.sin_mobile
    lineas = [
        "<picture>",
        m and f'  <source srcset="{pp}-mobile.webp" type="image/webp" media="{q}" width="{MOBILE[0]}" height="{MOBILE[1]}">',
        m and f'  <source srcset="{pp}-mobile.jpg" type="image/jpeg" media="{q}" width="{MOBILE[0]}" height="{MOBILE[1]}">',
        f'  <source srcset="{pp}.webp" type="image/webp">',
        f'  <img src="{pp}.jpg" alt="" width="1920" height="1080" fetchpriority="high" decoding="sync">',
        "</picture>",
        '<video autoplay muted loop playsinline preload="metadata">',
        m and f'  <source src="{v}-mobile.webm" type="video/webm" media="{q}">',
        m and f'  <source src="{v}-mobile.mp4" type="video/mp4" media="{q}">',
        f'  <source src="{v}.webm" type="video/webm">',
        f'  <source src="{v}.mp4" type="video/mp4">',
        "</video>",
    ]
    print("\nHTML (sumar ../ en páginas de subcarpeta y subir el ?v= si se reemplaza un archivo):\n")
    print("\n".join(l for l in lineas if l))


if __name__ == "__main__":
    main()
