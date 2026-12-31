"""Every address, every internal link, outbound link safety and the 404 states."""
import re
from pathlib import Path
from urllib.parse import urlsplit
from harness import browser, open_page, check, finish, BASE

SITEMAP = Path(__file__).resolve().parents[2] / "public" / "sitemap.xml"
paths = [p.split(".com", 1)[1].replace("&amp;", "&") or "/" for p in re.findall(r"<loc>(.*?)</loc>", SITEMAP.read_text())]
paths += ["/saved", "/compare", "/packages?type=domestic", "/packages/kashmir-valley-escape", "/packages/kerala-backwaters-retreat"]

with browser() as b:
    page = open_page(b, "/")
    links, unsafe, numbers, broken = set(), set(), set(), []
    for path in paths:
        page.errors.clear()
        page.goto(BASE + path)
        page.wait_for_selector("main h1")
        page.wait_for_timeout(120)
        heading = page.locator("main h1").first.inner_text()
        if page.errors or "not found" in heading.lower():
            broken.append((path, heading, page.errors[:2]))
        for a in page.eval_on_selector_all("a[href]", "els => els.map(a => [a.getAttribute('href'), a.target, a.rel])"):
            href, target, rel = a
            if href.startswith("/"):
                links.add(href)
            if target == "_blank" and "noopener" not in rel:
                unsafe.add((path, href))
            if href.startswith("tel:") or "wa.me" in href:
                numbers.add(re.sub(r"\D", "", href.split("?")[0]))
    check(f"all {len(paths)} addresses load directly", not broken, broken[:5])
    check("new-tab links use noopener", not unsafe, sorted(unsafe)[:5])
    check("only the two published phone numbers are used", numbers <= {"917819812625", "917457042625"}, numbers)

    dead = []
    for href in sorted(links):
        page.goto(BASE + href)
        page.wait_for_selector("main h1")
        if "not found" in page.locator("main h1").first.inner_text().lower() or urlsplit(page.url).path != urlsplit(href).path:
            dead.append((href, page.url))
    check(f"all {len(links)} internal links resolve", not dead, dead[:5])

    for path in ("/nope", "/packages/no-such-trip"):
        page.goto(BASE + path)
        page.wait_for_selector("main h1")
        check(f"{path} shows a not-found page with a way back", "not found" in page.locator("main").inner_text().lower() and page.locator("main a[href^='/']").count() > 0)

    # History and refresh
    page.goto(BASE + "/packages")
    page.goto(BASE + "/about")
    page.go_back()
    page.wait_for_selector("main h1")
    check("Back returns to the previous page", page.url.endswith("/packages"))
    page.reload()
    page.wait_for_selector("main h1")
    check("refresh keeps the page", page.url.endswith("/packages"))

    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.wait_for_timeout(200)
    page.get_by_role("button", name="Back to top").click()
    page.wait_for_function("window.scrollY < 5")
    check("back to top works", True)

    # Analytics stays completely off without a measurement id.
    check("no analytics script or consent banner by default",
          page.locator("script[src*=googletagmanager]").count() == 0
          and page.get_by_role("region", name="Analytics preferences").count() == 0
          and not page.evaluate("'dataLayer' in window"))
    page.context.close()

finish()
