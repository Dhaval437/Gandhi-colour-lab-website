"""Prepare mobile photographs in dist/media/small before running build.mjs."""

from io import BytesIO
from pathlib import Path
from tempfile import NamedTemporaryFile, mkdtemp

from PIL import Image, ImageOps


MEDIA = Path(__file__).resolve().parent / "dist" / "media"
SMALL = MEDIA / "small"
EXCLUDED = {"emblem.webp", "logo.webp"}
RETIRED = ("archive-diorama", "archive-illuminated-arch", "work-keepsake",
           "pixel-house", "craft-model-workbench")
TARGET_WIDTH = 720


def mobile_copy(source):
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original)
        if image.width < 850:
            return None
        height = round(TARGET_WIDTH * image.height / image.width)
        resized = image.resize((TARGET_WIDTH, height), Image.Resampling.LANCZOS)
        compressed = BytesIO()
        resized.save(compressed, format="WEBP", quality=84, method=6,
                     icc_profile=b"", exif=b"", xmp=b"")
        return compressed.getvalue()


def main():
    SMALL.mkdir(exist_ok=True)
    retained = set()
    original_bytes = 0
    small_bytes = 0
    for source in sorted(MEDIA.glob("*.webp")):
        if source.name in EXCLUDED or any(name in source.name for name in RETIRED) or not source.is_file():
            continue
        contents = mobile_copy(source)
        size = source.stat().st_size
        if contents is None or len(contents) >= size:
            continue
        dest = SMALL / source.name
        if not dest.exists() or dest.read_bytes() != contents:
            with NamedTemporaryFile(dir=SMALL, suffix=".tmp", delete=False) as temporary:
                temporary.write(contents)
            Path(temporary.name).replace(dest)
        retained.add(dest.name)
        original_bytes += size
        small_bytes += len(contents)

    # The directory is generated; retire versions whose source no longer qualifies.
    retired_dir = None
    for dest in SMALL.glob("*.webp"):
        if dest.is_file() and dest.name not in retained:
            if retired_dir is None:
                retired_dir = Path(mkdtemp(prefix="gcl-retired-small-images-"))
            dest.replace(retired_dir / dest.name)
    if retired_dir:
        print(f"Superseded mobile images moved to {retired_dir}")
    print(f"{len(retained)} mobile photographs, {original_bytes:,} original bytes, "
          f"{small_bytes:,} mobile bytes, {original_bytes - small_bytes:,} bytes saved.")


if __name__ == "__main__":
    main()
