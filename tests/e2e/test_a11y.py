"""axe-core WCAG 2.2 AA scan and keyboard checks. Set AXE_PATH to axe.min.js to run the scan."""
import os
from harness import browser, open_page, check, finish

AXE = os.environ.get("AXE_PATH", "")
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
ROUTES = ["/", "/packages", "/packages?type=international", "/packages?search=zzzz",
          "/packages/kedarnath-yatra-haridwar-to-haridwar", "/chardham-yatra", "/about", "/gallery",
          "/contact", "/inquiry", "/terms-and-conditions", "/cancellation-policy", "/saved", "/compare", "/nope"]


def scan(page, label):
    page.add_script_tag(path=AXE)
    found = page.evaluate("""async tags => (await axe.run(document, {runOnly: {type: 'tag', values: tags}})).violations
        .map(v => `${v.id} x${v.nodes.length}: ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`)""", TAGS)
    check(f"axe: {label}", not found, "\n      " + "\n      ".join(found))


def settle(page):
    """Scroll through so reveal animations finish; half-faded text is not a contrast failure."""
    height = page.evaluate("document.body.scrollHeight")
    for y in range(0, height, 500):
        page.evaluate("y => window.scrollTo(0, y)", y)
        page.wait_for_timeout(80)
    page.wait_for_timeout(900)


with browser() as b:
    if AXE:
        for width in (390, 1280):
            for path in ROUTES:
                page = open_page(b, path, width)
                settle(page)
                scan(page, f"{path} @{width}")
                page.context.close()

        page = open_page(b, "/packages", 390)
        page.get_by_role("button", name="Filters").click()
        page.wait_for_timeout(400)
        scan(page, "filter drawer")
        page.context.close()
        page = open_page(b, "/")
        page.get_by_role("button", name="Plan my trip").click()
        page.wait_for_selector(".trip-inquiry")
        page.wait_for_timeout(500)
        scan(page, "inquiry popup")
        page.context.close()
    else:
        print("SKIP axe scan (AXE_PATH not set)")

    # ---- Third-party embeds wait for consent ----
    page = open_page(b, "/gallery")
    requested = []
    page.on("request", lambda request: requested.append(request.url) if "instagram.com" in request.url else None)
    page.wait_for_timeout(800)
    check("gallery contacts Instagram only on request", not requested and page.locator("script#instagram-embed-script").count() == 0)
    page.get_by_role("button", name="Show Instagram posts").click()
    page.wait_for_selector("script#instagram-embed-script", state="attached")
    check("posts load after the button", page.locator(".instagram-media").count() == 3)
    page.context.close()

    # ---- Page titles, canonical links and indexing ----
    head = """() => [document.title, document.querySelector('link[rel=canonical]').href,
                     document.querySelector('meta[name=robots]').content]"""
    for path, title, canonical, robots in [
        ("/", "GoAventra - Where Adventure Begins | Tours & Travel", "/", "index"),
        ("/packages", "Domestic Tour Packages | GoAventra", "/packages", "index"),
        ("/packages?type=international", "International Tour Packages | GoAventra", "/packages?type=international", "index"),
        ("/packages?days=5", "Tour Packages | GoAventra", "/packages", "index"),
        ("/packages/no-such-trip", "Package not found | GoAventra", "/packages/no-such-trip", "noindex"),
        ("/saved", "Saved trips | GoAventra", "/saved", "noindex"),
    ]:
        page = open_page(b, path)
        found = page.evaluate(head)
        check(f"head tags for {path}", found[0] == title and found[1].endswith(".com" + canonical) and found[2].startswith(robots + ","), found)
        page.context.close()
    page = open_page(b, "/packages/kedarnath-yatra-haridwar-to-haridwar")
    data = page.locator("script[data-route-jsonld]").all_text_contents()
    check("package page has breadcrumb and trip data", len(data) == 2 and "BreadcrumbList" in data[0] and "TouristTrip" in data[1])
    check("breadcrumb sits on the photo, not in a navbar box",
          page.get_by_role("navigation", name="Breadcrumb").evaluate("el => getComputedStyle(el).backgroundColor") == "rgba(0, 0, 0, 0)")
    page.get_by_role("navigation", name="Breadcrumb").get_by_role("link", name="Home").click()
    page.wait_for_url("**/")
    page.wait_for_timeout(300)
    check("trip data removed after leaving the package", page.locator("script[data-route-jsonld]").count() == 0)
    page.context.close()

    # ---- Keyboard ----
    page = open_page(b, "/")
    page.keyboard.press("Tab")
    check("first Tab reaches the skip link", page.evaluate("document.activeElement.className") == "skip-link")
    page.keyboard.press("Enter")
    check("skip link moves focus to the content", page.evaluate("document.activeElement.id") == "main-content")
    opener = page.get_by_role("button", name="Plan my trip")
    opener.focus()
    page.keyboard.press("Enter")
    page.wait_for_selector(".trip-inquiry")
    page.wait_for_timeout(300)
    for _ in range(25):
        page.keyboard.press("Tab")
    check("focus stays inside the popup", page.evaluate("!!document.activeElement.closest('.trip-inquiry')"))
    page.keyboard.press("Escape")
    page.wait_for_selector(".trip-inquiry", state="detached")
    page.wait_for_timeout(200)
    check("focus returns to the opener", page.evaluate("document.activeElement.textContent") == "Plan my trip")

    # Every tab stop must show a focus indicator and not sit under a fixed bar.
    for path in ("/packages", "/packages/kedarnath-yatra-haridwar-to-haridwar", "/contact"):
        page = open_page(b, path, 390, 780)
        unmarked, hidden = [], []
        for _ in range(70):
            page.keyboard.press("Tab")
            page.wait_for_timeout(30)
            state = page.evaluate("""() => {
                const el = document.activeElement, s = getComputedStyle(el), r = el.getBoundingClientRect();
                const top = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 10));
                const name = `${el.tagName}.${el.className} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"`;
                const marked = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
                const covered = r.height > 0 && top && !el.contains(top) && !top.contains(el) &&
                    !!top.closest('.booking-bar, .contact-dock, .compare-tray, .site-nav') && !el.closest('.booking-bar, .contact-dock, .compare-tray, .site-nav');
                return {name, marked, covered, body: el === document.body};
            }""")
            if state["body"]:
                continue
            if not state["marked"]:
                unmarked.append(state["name"])
            if state["covered"]:
                hidden.append(state["name"])
        check(f"visible focus on {path}", not unmarked, unmarked[:6])
        check(f"focus not covered on {path}", not hidden, hidden[:6])
        page.context.close()

finish()
