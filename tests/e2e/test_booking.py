"""Phase 2: filters, wishlist, comparison, price calculator, inquiries, PDF, mobile booking."""
import datetime
import os
import re
import tempfile
from urllib.parse import unquote

from harness import BASE, browser, check, finish, open_page, overflow, shot

PDF_DIR = os.environ.get("PDF_DIR", tempfile.gettempdir())
TIERED = "/packages/kedarnath-yatra-haridwar-to-haridwar"
LONG = "/packages/chardham-package-delhi-to-delhi"


def number(text):
    return int(re.sub(r"\D", "", text))


def cards(page):
    return page.locator(".trip-slot")


def status(page):
    return number(page.locator(".finder-status p").inner_text())


def prices(page):
    return [number(t) for t in page.locator(".trip-slot .fare b").all_inner_texts()]


def opened(page):
    return [unquote(u) for u in page.evaluate("window.__opened")]


with browser() as b:
    # ---- Filters and sorting ----
    page = open_page(b, "/packages")
    domestic = status(page)
    check("default view is domestic and counted", domestic == cards(page).count() and domestic > 10, domestic)
    fields = page.locator(".finder-fields")
    fields.get_by_label("Budget per person").select_option("10000")
    check("budget goes into the URL", "budget=10000" in page.url, page.url)
    check("count matches the cards", status(page) == cards(page).count(), (status(page), cards(page).count()))
    check("every result is within budget", all(p <= 10000 for p in prices(page)), prices(page))
    fields.get_by_label("Category").select_option("Spiritual")
    check("category adds to the URL", "category=Spiritual" in page.url, page.url)
    check("two removable chips", page.locator(".chip").count() == 2)
    page.go_back()
    check("Back undoes the last filter", "category" not in page.url and page.locator(".chip").count() == 1, page.url)
    page.get_by_role("button", name=re.compile("Remove filter Up to")).click()
    check("a chip clears only itself", "budget" not in page.url and page.locator(".chip").count() == 0, page.url)

    before = page.evaluate("history.length")
    page.locator(".finder-search input").scroll_into_view_if_needed()
    y = page.evaluate("scrollY")
    page.locator(".finder-search input").press_sequentially("vietnam", delay=30)
    page.wait_for_timeout(300)
    check("search finds an international trip from the domestic tab", status(page) >= 0 and "search=vietnam" in page.url, page.url)
    check("typing adds no history entries", page.evaluate("history.length") == before)
    check("typing does not move the page", abs(page.evaluate("scrollY") - y) < 60, (y, page.evaluate("scrollY")))
    page.context.close()

    page = open_page(b, "/packages?search=vietnam")
    check("deep-linked search shows the international match", cards(page).count() >= 1 and "Vietnam" in page.locator(".trip-slot").first.inner_text())
    page.context.close()

    page = open_page(b, "/packages?search=international")
    check("?search=international still opens the international list", page.get_by_role("heading", name="International Packages").count() == 1 and cards(page).count() > 0)
    page.context.close()

    page = open_page(b, "/packages?type=domestic&pickup=Delhi&sort=price-asc")
    listed = prices(page)
    check("deep link restores pickup", page.locator(".finder-fields").get_by_label("Pickup city").input_value() == "Delhi")
    check("price low to high is ordered", listed == sorted(listed) and len(listed) > 2, listed)
    page.locator(".finder-sort select").select_option("price-desc")
    page.wait_for_url("**sort=price-desc**")
    page.wait_for_timeout(200)
    check("price high to low is ordered", prices(page) == sorted(prices(page), reverse=True), prices(page))
    page.locator(".finder-sort select").select_option("days-desc")
    page.wait_for_url("**sort=days-desc**")
    page.wait_for_timeout(200)
    days = [number(t.split("/")[-1]) for t in page.locator(".trip-slot .cover span").all_inner_texts()]
    check("longest first is ordered", days == sorted(days, reverse=True), days)
    page.context.close()

    page = open_page(b, "/packages?search=zzzz")
    check("no results shows an empty state", page.get_by_role("heading", name="No packages found").count() == 1 and status(page) == 0)
    page.locator(".empty-state").get_by_role("button", name="Clear filters").click()
    page.wait_for_selector(".trip-slot")
    check("empty state can be cleared", cards(page).count() > 0)
    page.context.close()

    # Mobile drawer
    page = open_page(b, "/packages", 360, 740, is_mobile=True, has_touch=True)
    check("desktop fields are hidden on a phone", not page.locator(".finder-fields").is_visible())
    page.get_by_role("button", name=re.compile("^Filters")).click()
    drawer = page.get_by_role("dialog", name="Filter trips")
    drawer.get_by_label("Duration").select_option("5")
    page.wait_for_url("**days=5**")
    page.wait_for_timeout(200)
    show = drawer.locator(".drawer-show").inner_text()
    drawer.locator(".drawer-show").click()
    check("drawer button reports the result count", number(show) == cards(page).count(), (show, cards(page).count()))
    check("drawer filter is in the URL", "days=5" in page.url)
    check("filter count on the button", "(1)" in page.locator(".drawer-toggle").inner_text())
    check("no overflow at 360", overflow(page) <= 0, overflow(page))
    check("no console errors on filters", not page.errors, page.errors[:3])
    page.context.close()

    # ---- Wishlist ----
    page = open_page(b, "/packages")
    second = cards(page).nth(1)
    name = second.locator("h3").inner_text()
    heart = second.locator(".trip-action").first
    heart.click()
    check("saving does not open the trip", page.url.endswith("/packages"), page.url)
    check("heart is pressed", heart.get_attribute("aria-pressed") == "true")
    check("navbar shows the count", page.locator(".saved-link b").inner_text() == "1")
    page.reload()
    page.wait_for_selector(".trip-slot")
    check("saved trip persists after reload", cards(page).nth(1).locator(".trip-action").first.get_attribute("aria-pressed") == "true")
    page.locator(".saved-link").click()
    page.wait_for_selector("h1:has-text('Saved trips')")
    check("saved page lists it", cards(page).count() == 1 and cards(page).locator("h3").inner_text() == name)
    cards(page).locator(".trip-action").first.click()
    check("removing leaves an empty state", page.get_by_role("heading", name="Nothing saved yet").count() == 1)
    page.evaluate("localStorage.setItem('goaventra.saved', '[2, 9999, \"x\"]'); localStorage.setItem('goaventra.compare', 'not json')")
    page.reload()
    page.wait_for_selector("main h1")
    check("stale and corrupt ids are ignored", cards(page).count() == 1 and not page.errors, (cards(page).count(), page.errors))
    page.context.close()

    page = open_page(b, "/about")
    page.context.add_init_script("Storage.prototype.getItem = Storage.prototype.setItem = () => { throw new Error('blocked') };")
    page.goto(BASE + "/packages")
    page.wait_for_selector(".trip-slot")
    cards(page).first.locator(".trip-action").first.click()
    check("wishlist works with storage blocked", page.locator(".saved-link b").inner_text() == "1" and not page.errors, page.errors[:3])
    page.context.close()

    # ---- Comparison ----
    page = open_page(b, "/packages")
    check("route hub card cannot be compared", cards(page).first.locator(".trip-action").count() == 1)
    for index in (1, 2, 3):
        cards(page).nth(index).locator(".trip-action").nth(1).click()
    tray = page.locator(".compare-tray")
    check("tray shows three", "3 of 3" in tray.inner_text(), tray.inner_text())
    fourth = cards(page).nth(4).locator(".trip-action").nth(1)
    fourth.click(force=True)
    check("a fourth is refused", fourth.get_attribute("aria-disabled") == "true" and "3 of 3" in tray.inner_text())
    shot(page, "packages-desktop")
    tray.get_by_role("link", name="Compare").click()
    page.wait_for_selector(".compare-scroll table")
    check("three trip columns", page.locator(".compare-scroll thead th").count() == 4)
    rows = page.locator(".compare-scroll tbody th").all_inner_texts()
    check("all comparison rows", len(rows) == 12, rows)
    body = page.locator(".compare-scroll").inner_text()
    check("no broken values in the table", not re.search(r"NaN|undefined|null", body), body[:200])
    shot(page, "compare-desktop", full_page=True)
    page.set_viewport_size({"width": 320, "height": 700})
    check("compare page does not overflow at 320", overflow(page) <= 0, overflow(page))
    shot(page, "compare-320")
    page.locator(".compare-scroll thead button").first.click()
    check("a column can be removed", page.locator(".compare-scroll thead th").count() == 3)
    page.get_by_role("button", name="Clear comparison").click()
    check("comparison can be cleared", page.get_by_role("heading", name="No trips selected").count() == 1)
    check("no console errors on comparison", not page.errors, page.errors[:3])
    page.context.close()

    # ---- Price calculator ----
    page = open_page(b, TIERED)
    box = page.locator("#price-box")
    each = lambda: number(box.locator(".price-each").inner_text())
    total = lambda: number(box.locator(".price-total strong").inner_text())
    solo = each()
    for _ in range(3):
        box.get_by_role("button", name="One traveller more").click()
    check("tier price drops for 4 travellers", each() < solo, (solo, each()))
    check("total is people times price", total() == 4 * each(), (total(), each()))
    field = box.get_by_label("Travellers", exact=False).first
    field = page.locator("#travellers")
    field.fill("")
    check("empty field never shows NaN", "NaN" not in box.inner_text())
    field.fill("0")
    field.blur()
    check("zero is corrected to a valid count", int(field.input_value()) >= 1)
    field.fill("20")
    check("large groups are explained", "over 8" in box.inner_text() and total() == 20 * each(), box.inner_text())
    field.fill("5")
    box.locator(".price-tiers summary").click()
    box.locator("tr[aria-current] td").first.wait_for()
    page.wait_for_timeout(500)
    current = box.locator("tr[aria-current] td").all_inner_texts()
    check("tier table highlights the current size", current[:1] == ["5"], (current, field.input_value()))
    shot(page, "details-desktop")

    # ---- Inquiry popup ----
    page.get_by_role("button", name="Enquire now").first.click()
    modal = page.locator(".trip-inquiry")
    modal.wait_for()  # the form is downloaded on first use
    check("travellers carried into the popup", page.locator("#modal-inq-travelers").input_value() == "5")
    check("pickup carried into the popup", page.locator("#modal-inq-pickup").input_value() == "Haridwar")
    today = datetime.date.today().isoformat()
    check("past dates are not allowed", page.locator("#modal-inq-departure").get_attribute("min") == today)
    check("no May or June 2026 options", "2026 -" not in modal.inner_text())
    send = modal.get_by_role("button", name="Continue to WhatsApp")
    page.locator("#modal-inq-name").fill("Test Traveller")
    page.locator("#modal-inq-phone").fill("abc")
    send.click()
    check("an invalid phone is blocked", opened(page) == [])
    page.locator("#modal-inq-phone").fill("++++++++")
    send.click()
    check("a phone without digits is blocked", opened(page) == [])
    page.locator("#modal-inq-phone").fill("+91 90000 00000")
    page.locator("#modal-inq-departure").fill("2020-01-01")
    send.click()
    check("a past date is blocked", opened(page) == [])
    page.locator("#modal-inq-departure").fill("")
    send.dblclick()
    messages = opened(page)
    check("one hand-off even on double click", len(messages) == 1, len(messages))
    check("message has package and travellers", messages and "Kedarnath" in messages[0] and "*Number of People:* 5" in messages[0], messages)
    check("notice says it is not sent yet", "Continue in WhatsApp to send it" in modal.inner_text())
    check("no console errors on details", not page.errors, page.errors[:3])
    page.context.close()

    # ---- Other inquiry forms ----
    page = open_page(b, "/chardham-yatra")
    for label, value in (("Full Name", "Test Traveller"), ("Phone", "+91 90000 00000")):
        page.get_by_label(label).fill(value)
    later = (datetime.date.today() + datetime.timedelta(days=150)).isoformat()
    page.get_by_label("Preferred Departure Date").fill(later)
    page.locator("form").get_by_role("button", name="Continue to WhatsApp").click()
    message = (opened(page) or [""])[0]
    check("Char Dham message has real line breaks", "\n*Full Name:* Test Traveller" in message and "\\n" not in message, repr(message[:120]))
    page.context.close()

    page = open_page(b, "/contact")
    page.locator("#name").fill("Test Traveller")
    page.locator("#phone").fill("12345")
    page.locator("#subject").select_option("general")
    page.locator("#message").fill("Testing only")
    page.get_by_role("button", name="Continue to WhatsApp").click()
    check("contact form blocks a short phone", opened(page) == [])
    page.locator("#phone").fill("(0135) 274-0000")
    page.get_by_role("button", name="Continue to WhatsApp").click()
    check("contact form accepts a landline", len(opened(page)) == 1)
    page.context.close()

    page = open_page(b, "/inquiry?package=Mussoorie%20Weekend%20Escape&pickup=Delhi")
    check("inquiry page is prefilled from the URL", page.locator("#inq-pickup").input_value() == "Delhi")
    page.context.close()

    page = open_page(b, "/")
    page.get_by_role("button", name="Get a quote").click()
    page.locator("#quote-name").fill("Test Traveller")
    page.locator("#quote-phone").fill("call me")
    page.locator("#quote-form").get_by_role("button", name="Continue to WhatsApp").click()
    check("quote form blocks an invalid phone", opened(page) == [])
    page.context.close()

    # ---- PDF ----
    for path, label in (("/packages", "short"), (LONG, "long"), ("/packages/chardham-yatra-by-helicopter", "helicopter")):
        page = open_page(b, path)
        if path == "/packages":
            page.goto(BASE + page.locator(".trip-slot a.trip[href*='mussoorie']").get_attribute("href"))
            page.wait_for_selector("#price-box")
        requested = []
        page.on("request", lambda request: requested.append(request.url))
        with page.expect_download(timeout=30000) as info:
            page.get_by_role("button", name="Download itinerary (PDF)").click()
        target = os.path.join(PDF_DIR, f"sample-{label}.pdf")
        info.value.save_as(target)
        check(f"{label} PDF downloads", os.path.getsize(target) > 5000 and info.value.suggested_filename.endswith(".pdf"))
        check(f"{label} PDF loads no unused converters", not any("html2canvas" in u for u in requested), requested)
        check(f"no console errors making the {label} PDF", not page.errors, page.errors[:3])
        page.context.close()

    # ---- Mobile booking bar ----
    for width in (320, 390, 430):
        page = open_page(b, TIERED, width, 800, is_mobile=True, has_touch=True)
        bar = page.locator(".booking-bar")
        check(f"booking bar visible at {width}", bar.is_visible())
        check(f"no second bottom bar at {width}", not page.locator(".contact-dock").is_visible())
        check(f"details do not overflow at {width}", overflow(page) <= 0, overflow(page))
        page.context.close()
    page = open_page(b, TIERED, 390, 800, is_mobile=True, has_touch=True)
    page.locator(".hero-actions .trip-action").nth(1).click()
    check("comparison stays reachable from a trip page", page.locator(".hero-actions .compare-link").is_visible())
    shot(page, "details-mobile")
    page.locator(".booking-bar button").click()
    page.wait_for_selector(".trip-inquiry")
    check("bar hides behind the popup", not page.locator(".booking-bar").is_visible())
    page.keyboard.press("Escape")
    page.wait_for_selector(".trip-inquiry", state="detached")
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.wait_for_timeout(600)
    top = page.locator(".booking-bar").bounding_box()["y"]
    last = page.locator(".footer-base").bounding_box()
    check("footer ends above the booking bar", last["y"] + last["height"] <= top + 1, (last, top))
    page.context.close()

    # ---- Layout across widths ----
    for width in (320, 375, 768, 820, 1024, 1280, 1920):
        for path in ("/packages", "/saved", "/compare", "/chardham-yatra", LONG):
            page = open_page(b, path, width)
            page.wait_for_timeout(200)
            check(f"{path} fits {width}", overflow(page) <= 0 and not page.errors, (overflow(page), page.errors[:2]))
            if width in (375, 1280) and path in ("/packages", "/chardham-yatra"):
                shot(page, f"{path.strip('/')}-{width}", full_page=True)
            page.context.close()

finish()
