"""Check public text, PDF links and newly submitted images without logging matches."""
from pathlib import Path
import ipaddress
import re
import subprocess
import sys

rules = {
    "email": r"(?i)mailto:|[\w.+-]+@[\w.-]+\.[a-z]{2,}",
    "phone": r"(?i)tel:\+?|(?<!\w)\+\d(?:[ ().-]*\d){9,14}(?!\d)",
    "messenger": r"(?i)(?:https?://)?(?:t\.me|telegram\.me)/[\w+]|tg://|wa\.me/\d",
    "home directory": r"(?i)/(?:Users|home)/[^/\s]+/|[A-Z]:\\Users\\",
}
errors = set()


def check(label, text):
    for reason, pattern in rules.items():
        if re.search(pattern, text):
            errors.add((label, reason))
    for address in re.findall(r"(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w.])", text):
        try:
            if ipaddress.ip_address(address).is_global:
                errors.add((label, "IP address"))
        except ValueError:
            pass


def audit():
    import pypdf
    from PIL import Image
    for name in ("README.md", "CHANGELOG.md", "EDITORIAL_POLICY.md", "_site/catalog.js",
                 "_site/index.html", "_site/app.js"):
        check(name, Path(name).read_text())
    for path in Path("data").glob("*.json"):
        check(str(path), path.read_text())
    pdf = next(Path("output/pdf").glob("*.pdf"))
    if (Path("_site") / pdf.name).read_bytes() != pdf.read_bytes():
        raise SystemExit("Published PDF differs from the checked copy")
    doc = pypdf.PdfReader(pdf)
    for number, page in enumerate(doc.pages, 1):
        label = f"PDF page {number}"
        check(label, page.extract_text())
        for ref in page.get("/Annots", []):
            check(label, str(ref.get_object().get("/A", {}).get("/URI", "")))
    paths = subprocess.check_output(["git", "ls-files", "-z", "assets", "img"])
    for name in paths.decode().split("\0"):
        if Path(name).suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp", ".gif"}:
            continue
        with Image.open(name) as image:
            exif = image.getexif()
            if 34853 in exif or b"GPSLatitude" in image.info.get("xmp", b""):
                errors.add((name, "GPS metadata"))
            for tag in (270, 315, 33432):
                check(name, str(exif.get(tag, "")))
            for key in ("comment", "Description", "Author", "xmp", "XML:com.adobe.xmp"):
                check(name, str(image.info.get(key, "")))
    for label, reason in sorted(errors):
        print(f"Review {label}: {reason}")
    if errors:
        sys.exit(1)
    print("Public text, PDF and image metadata checks passed")


if __name__ == "__main__":
    audit()
