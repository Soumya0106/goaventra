"""Create the web-sized WebP copies used by the site. Originals are never changed.

Run from the project root after adding or replacing a photo:  python scripts/optimize_images.py
Needs Pillow. New photos also need one line in src/app/lib/images.ts.
"""
from pathlib import Path
from PIL import Image

PHOTOS = Path("src/app/photos")
OUT = PHOTOS / "web"
WIDTHS = (480, 800, 960, 1200, 1536)
NAMES = {"gangoti and yamnotri": "gangotri-yamunotri"}

OUT.mkdir(exist_ok=True)
for source in sorted(PHOTOS.glob("*.png")):
    image = Image.open(source).convert("RGB")
    for width in WIDTHS:
        size = (width, round(image.height * width / image.width))
        target = OUT / f"{NAMES.get(source.stem, source.stem)}-{width}.webp"
        image.resize(size, Image.LANCZOS).save(target, "WEBP", quality=78, method=6)
        print(target, target.stat().st_size // 1024, "KB")

logo = Image.open("Remove background fr.png").convert("RGBA").resize((360, 240), Image.LANCZOS)
logo.save(OUT / "logo-360.webp", "WEBP", quality=92, method=6)
print(OUT / "logo-360.webp", (OUT / "logo-360.webp").stat().st_size // 1024, "KB")

# Social-sharing card and the logo named in index.html's structured data.
public = Path("public")
card = Image.open(PHOTOS / "kashmir.png").convert("RGB").resize((1200, 800), Image.LANCZOS).crop((0, 85, 1200, 715))
card.save(public / "og-image.jpg", "JPEG", quality=80, optimize=True, progressive=True)
Image.open("Remove background fr.png").convert("RGBA").resize((600, 400), Image.LANCZOS).save(public / "logo.png", optimize=True)
