"""Downloads the itinerary for every listed package and checks the text. Needs: pip install pypdf."""
import os, re, tempfile
from pathlib import Path
from pypdf import PdfReader
from harness import browser, open_page, check, finish, BASE

SITEMAP = (Path(__file__).resolve().parents[2] / "public" / "sitemap.xml").read_text()
slugs = re.findall(r"/packages/([a-z0-9-]+)</loc>", SITEMAP)
out = Path(os.environ.get("PDF_DIR") or tempfile.mkdtemp())
out.mkdir(parents=True, exist_ok=True)

with browser() as b:
    page = open_page(b, "/", accept_downloads=True)
    for slug in slugs:
        page.goto(f"{BASE}/packages/{slug}")
        page.wait_for_selector("main h1")
        with page.expect_download(timeout=30000) as download:
            page.get_by_role("button", name="Download itinerary (PDF)").first.click()
        target = out / f"{slug}.pdf"
        download.value.save_as(target)
        text = " ".join(p.extract_text() for p in PdfReader(target).pages)
        bad = re.findall(r"\b(?:NaN|undefined|null)\b|�", text)
        check(f"PDF for {slug}", len(text) > 300 and not bad, bad)
    page.context.close()

finish()
