"""Turn photos into the text pictures that src/components/Skyline.astro shows.

Usage: python3 scripts/skyline.py FOLDER [NAME ...]

Reads the scenes in src/data/skylines.json, finds each photo in
FOLDER by the time the camera recorded (the scene's "clock", like 2025-04-12-1139),
and writes to public/skyline:
  NAME-THEME.json  lines of characters, each picked to match the shape and
                   darkness of its patch of the photo, with spaces for sky; in
                   the dark theme, brightness instead
  NAME-THEME.webp  the photo toned for that theme; the characters are windows
                   onto it
  NAME-sky.webp    the sky for behind the dark theme's text, dim and smooth
and to public/photos: NAME.webp and NAME-small.webp, the whole photo for its page
under /photos/, and NAME-share.jpg for link previews. These carry no metadata, since
the originals can hold GPS positions.
It also saves to skylines.json each picture's width / height as "ratio" and the
whole photo's "size".

A scene can tune its sky with "sky": how bright a pixel must be to count, as a
fraction of the sky at the top of the photo (default 0.72), and "step": how much
the color may change between neighbours (default 0.05). "seeds" lists extra [x, y]
points in the sky, as fractions of the photo, for patches cut off by a wire or pole.
"gaps": [amount, left] clears sky showing between branches: how far a color may be from
the open sky's, and where to start, as a fraction of the width, to spare pale walls.
"vivid" is how saturated a bright color must be to be drawn solid in the light theme
(default 0.65).
"floor" is the least ink anything but sky gets in the light theme, so white walls keep
their outline (default 0.12).
"focus" is where to center the picture on phones, which crop its sides, as a fraction
of the width (default 0.5).
"tall" limits the height, as a fraction of the width (default 0.6).
"""
import io
import json
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageCms, ImageDraw, ImageFilter, ImageFont, ImageOps

SCENES = Path("src/data/skylines.json")
OUT = Path("public/skyline")
PHOTOS = Path("public/photos")
SIZES = {"small": 200, "large": 260}  # characters per line on phones and up
CELL_W, CELL_H = 6, 10  # sample points in one character
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
CHARS = [chr(c) for c in range(32, 127)]


def flood(seed, allowed, across, down):
    """Spread from seed through allowed; across/down say which neighbours connect."""
    area = seed & allowed
    while True:
        grown = area.copy()
        grown[:, 1:] |= area[:, :-1] & across
        grown[:, :-1] |= area[:, 1:] & across
        grown[1:] |= area[:-1] & down
        grown[:-1] |= area[1:] & down
        grown &= allowed
        if (grown == area).all():
            return area
        area = grown


def find_ground(photo, brightness, step, seeds, gaps):
    """Mask of everything that isn't sky, at 600 px wide."""
    small = photo.resize((600, round(600 * photo.height / photo.width)), Image.BOX)
    rgb = np.asarray(small, float) / 255
    lum = rgb.mean(axis=2)
    top = np.zeros(lum.shape, bool)
    top[0] = True
    for x, y in seeds:
        top[int(y * len(top)), int(x * 600)] = True
    level = np.percentile(lum[: len(lum) // 16], 70)
    across = np.abs(np.diff(rgb, axis=1)).max(axis=2) < step
    down = np.abs(np.diff(rgb, axis=0)).max(axis=2) < step
    sky = flood(top, lum > level * brightness, across, down)
    # Whatever doesn't reach the bottom, like a dark cloud, is sky too.
    bottom = np.zeros(lum.shape, bool)
    bottom[-1] = True
    ground = flood(bottom, ~sky, True, True)
    if gaps:
        # Compare each pixel with the sky's average color in its row.
        rows = np.where((~ground).any(axis=1))[0]
        means = np.array([rgb[y][~ground[y]].mean(axis=0) for y in rows])
        near = np.stack([np.interp(range(len(rgb)), rows, means[:, c]) for c in range(3)], axis=1)
        amount, left = gaps
        clear = np.abs(rgb - near[:, None]).max(axis=2) <= amount
        clear[rows[-1] + 1 :] = False
        clear[:, : int(left * 600)] = False
        ground &= ~clear
    # The edge of a ridge is blurred with sky; leave that out, or it draws as a line.
    beside = np.asarray(Image.fromarray(~ground).convert("L").filter(ImageFilter.MaxFilter(5))) > 0
    around = np.asarray(Image.fromarray((np.where(ground, 0, lum) * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7))) / 255
    ground &= ~(beside & (lum > 0.55 * around))
    return Image.fromarray((ground * 255).astype("uint8")).filter(ImageFilter.MedianFilter(3))


def tone(rgb, solid, low, high, saturation):
    """Stretch the brightness of the ground to low..high and boost its color."""
    lum = rgb.mean(axis=2, keepdims=True)
    lo, hi = np.percentile(lum[solid], (3, 97))
    want = low + (high - low) * np.clip((lum - lo) / (hi - lo), 0, 1) ** 0.8
    out = want + saturation * (rgb - lum) / lum.clip(0.15) * want
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype("uint8"))


def glyph_shapes():
    font = ImageFont.truetype(FONT, 100)
    shapes = []
    for char in CHARS:
        image = Image.new("L", (60, 100))
        ImageDraw.Draw(image).text((30, 78), char, font=font, fill=255, anchor="ms")
        image = image.filter(ImageFilter.GaussianBlur(5)).resize((CELL_W, CELL_H), Image.BOX)
        shapes.append(np.asarray(image, float).ravel() / 255)
    shapes = np.array(shapes)
    return shapes / np.percentile(shapes.mean(axis=1), 97)


def glow(photo, ground):
    """The sky alone, dim and smooth on black, fading out towards the top.

    A blank sky passes for paper on white, but on black it looks cut out, and sky
    drawn in characters looks like stripes or noise.
    """
    size = (1000, round(1000 * photo.height / photo.width))
    sky = 1 - np.asarray(ground.resize(size), float)[..., None] / 255
    rgb = np.asarray(photo.resize(size).filter(ImageFilter.GaussianBlur(3)), float)
    shown = rgb[sky[..., 0] > 0.5]
    # A flat grey sky would be a slab, so the less color and contrast, the dimmer.
    lum = shown.mean(axis=1)
    life = (shown.max(axis=1) - shown.min(axis=1)).mean() + lum.std()
    strength = np.interp(life / lum.mean(), (0.05, 0.35), (0.2, 0.42))
    fade = np.clip(np.arange(size[1]) / (0.55 * size[1]), 0, 1)[:, None, None] ** 1.5
    dim = rgb / np.percentile(lum, 95) * strength * fade * sky
    return Image.fromarray((np.clip(dim, 0, 1) * 255).astype("uint8"))


def draw(photo, ground, cols, shapes, theme, vivid_at, floor):
    rows = round(cols * photo.height / photo.width * CELL_W / CELL_H)
    size = (cols * CELL_W, rows * CELL_H)
    solid = np.asarray(ground.resize(size, Image.BILINEAR)) > 127
    grey = np.asarray(photo.resize(size, Image.LANCZOS).convert("L"), float) / 255
    lo, hi = np.percentile(grey[solid], (3, 97))
    light = np.clip((grey - lo) / (hi - lo), 0, 1) ** 0.75
    ink = light if theme == "dark" else 1 - light
    if theme == "light":
        # Pale photos would barely show on white, so darken them until they do.
        while ink[solid].mean() < 0.52:
            ink = ink**0.9
        # Bright but colorful things, like a yellow sign, would vanish into the page.
        rgb = np.asarray(photo.resize(size, Image.LANCZOS), float) / 255
        vivid = (rgb.max(axis=2) - rgb.min(axis=2)) / rgb.max(axis=2).clip(0.2)
        ink = np.maximum(ink, 0.8 * np.clip((vivid - vivid_at + 0.3) / 0.3, 0, 1))
    # Sharpen against the neighbourhood, so windows and railings stand out.
    soft = np.asarray(Image.fromarray((ink * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(9)), float) / 255
    ink = np.clip(floor + (0.92 - floor) * ink + (1.3 if theme == "light" else 0.9) * (ink - soft), 0, 1)
    ink = np.where(solid, ink, 0)

    cells = ink.reshape(rows, CELL_H, cols, CELL_W).transpose(0, 2, 1, 3).reshape(rows * cols, -1)
    # Match overall darkness first, then the shape inside the cell.
    cell_mean, glyph_mean = cells.mean(1, keepdims=True), shapes.mean(1, keepdims=True)
    a, b = 1.8 * (cells - cell_mean), 0.5 * (shapes - glyph_mean)
    dist = (a**2).sum(1)[:, None] - 2 * a @ b.T + (b**2).sum(1)[None]
    dist += 4 * CELL_W * CELL_H * (cell_mean - glyph_mean.T) ** 2
    text = "".join(CHARS[i] for i in dist.argmin(1))
    # Full-width lines, so every drawing is exactly `cols` wide.
    return [text[i : i + cols] for i in range(0, len(text), cols)]


def taken_at(photo):
    """When the camera says the photo was taken, as 2025-04-12-1139, or ""."""
    taken = photo.getexif().get_ifd(0x8769).get(0x9003, "")
    return f"{taken[:10].replace(':', '-')}-{taken[11:13]}{taken[14:16]}" if taken else ""


def publish(original, name):
    """Save the web copies of a photo and return it as plain sRGB pixels."""
    photo = ImageOps.exif_transpose(original)
    profile = original.info.get("icc_profile")
    if profile:
        photo = ImageCms.profileToProfile(
            photo, ImageCms.ImageCmsProfile(io.BytesIO(profile)), ImageCms.createProfile("sRGB"), outputMode="RGB"
        )
    # Rebuilt from pixels alone, so no metadata can come along.
    photo = Image.fromarray(np.asarray(photo.convert("RGB")))
    for suffix, side, quality in (("", 1800, 80), ("-small", 800, 75)):
        ImageOps.contain(photo, (side, side), Image.LANCZOS).save(
            PHOTOS / f"{name}{suffix}.webp", quality=quality, method=6
        )
    # Link previews: the shape sites crop to, and JPEG because some can't read WebP.
    ImageOps.fit(photo, (1200, 630), Image.LANCZOS).save(
        PHOTOS / f"{name}-share.jpg", quality=80, optimize=True, progressive=True
    )
    return photo


def find_originals(folder, names):
    """Match scenes to photos by the time they were taken."""
    found = {}
    for path in sorted(folder.iterdir()):
        if path.suffix.lower() not in (".jpg", ".jpeg"):
            continue
        with Image.open(path) as photo:
            name = taken_at(photo)
        if name in names:
            if name in found:
                raise SystemExit(f"{path} and {found[name]} were both taken at {name}; move one away")
            found[name] = path
    missing = set(names) - set(found)
    if missing:
        raise SystemExit(f"no photo in {folder} taken at: {', '.join(sorted(missing))}")
    return found


def make(job):
    source, scene = job
    original = Image.open(source)
    photo = publish(original, scene["name"])
    size = ImageOps.contain(photo, (1800, 1800)).size
    photo.thumbnail((2400, 2400), Image.LANCZOS)
    ground = find_ground(photo, scene.get("sky", 0.72), scene.get("step", 0.05), scene.get("seeds", []), scene.get("gaps")).resize(photo.size, Image.BICUBIC)
    # Start just above the highest point of the ground.
    peak = np.where((np.asarray(ground) > 127).mean(axis=1) > 0.004)[0][0]
    top = max(0, peak - photo.width // 100)
    box = (0, top, photo.width, min(photo.height, top + round(photo.width * scene.get("tall", 0.6))))
    photo, ground = photo.crop(box), ground.crop(box)

    shapes = glyph_shapes()
    for theme in ("light", "dark"):
        drawings = {name: draw(photo, ground, cols, shapes, theme, scene.get("vivid", 0.65), scene.get("floor", 0.12) if theme == "light" else 0.08) for name, cols in SIZES.items()}
        (OUT / f"{scene['name']}-{theme}.json").write_text(json.dumps(drawings, separators=(",", ":")))
    glow(photo, ground).save(OUT / f"{scene['name']}-sky.webp", quality=80, method=6)
    photo = photo.resize((1400, round(1400 * photo.height / photo.width)), Image.LANCZOS)
    solid = np.asarray(ground.resize(photo.size)) > 127
    rgb = np.asarray(photo.filter(ImageFilter.UnsharpMask(2, 80, 0)), float) / 255
    for theme, look in {"light": (0.12, 0.56, 2.3), "dark": (0.42, 1.0, 1.7)}.items():
        toned = np.array(tone(rgb, solid, *look))
        toned[~solid] = toned[solid].mean(axis=0)  # flat sky keeps the file small
        Image.fromarray(toned).save(OUT / f"{scene['name']}-{theme}.webp", quality=60, method=6)
    return scene["name"], {"ratio": round(photo.width / photo.height, 4), "size": size}


if __name__ == "__main__":
    folder, only = Path(sys.argv[1]), sys.argv[2:]
    scenes = json.loads(SCENES.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    PHOTOS.mkdir(parents=True, exist_ok=True)
    chosen = [s for s in scenes if not only or s["name"] in only]
    originals = find_originals(folder, {s["clock"] for s in chosen})
    with Pool(3) as pool:
        facts = dict(pool.map(make, [(originals[s["clock"]], s) for s in chosen], 1))
    for scene in scenes:
        scene.update(facts.get(scene["name"], {}))
    SCENES.write_text("[\n" + ",\n".join("  " + json.dumps(s, ensure_ascii=False) for s in scenes) + "\n]\n")
