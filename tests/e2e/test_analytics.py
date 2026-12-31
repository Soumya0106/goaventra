"""
Analytics and consent, against a build made with a placeholder id:
  VITE_GA_MEASUREMENT_ID=G-TEST123456 npx vite build --outDir <dir>
  npx vite preview --outDir <dir> --port 4174
  BASE_URL=http://localhost:4174 python tests/e2e/test_analytics.py
Google's script is blocked, so nothing is sent anywhere.
"""
import json
from harness import browser, open_page, check, finish

SENT = "() => JSON.stringify((window.dataLayer || []).map(args => Array.from(args)))"


def events(page):
    return [(row[1], row[2] if len(row) > 2 else {}) for row in json.loads(page.evaluate(SENT)) if row[0] == "event"]


with browser() as b:
    page = open_page(b, "/")
    banner = page.get_by_role("region", name="Analytics preferences")
    check("consent is asked before anything loads", banner.is_visible() and page.locator("script[src*=googletagmanager]").count() == 0 and events(page) == [])
    banner.get_by_role("button", name="Decline").click()
    page.reload()
    page.wait_for_selector("main h1")
    check("declining is remembered and nothing loads", banner.count() == 0 and page.locator("script[src*=googletagmanager]").count() == 0)

    page.get_by_role("button", name="Analytics preferences").click()
    banner.get_by_role("button", name="Accept").click()
    page.wait_for_timeout(200)
    check("accepting loads the script and counts the page", page.locator("script[src*=googletagmanager]").count() == 1
          and [name for name, _ in events(page)].count("page_view") == 1, events(page))

    page.get_by_role("navigation", name="Main").get_by_role("link", name="Contact").first.click()
    page.wait_for_url("**/contact")
    page.wait_for_timeout(200)
    check("one page view per route", [name for name, _ in events(page)].count("page_view") == 2, events(page))

    page.goto(page.url.replace("/contact", "/packages/kedarnath-yatra-haridwar-to-haridwar"))
    page.wait_for_selector("main h1")
    page.wait_for_timeout(200)
    page.get_by_role("button", name="Save", exact=False).first.click()
    names = [name for name, _ in events(page)]
    check("package view and wishlist are recorded", "view_item" in names and "wishlist_add" in names, names)

    page.goto(page.url.split("/packages")[0] + "/packages")
    page.wait_for_selector("main h1")
    page.get_by_placeholder("Destination").first.fill("my number 9876543210")
    page.wait_for_timeout(1500)
    searches = [params for name, params in events(page) if name == "search"]
    check("search records a count, never the typed words", searches == [{"results": 0}] and "9876543210" not in page.evaluate(SENT), events(page))
    page.context.close()

finish()
