"""Every route at the target widths (plus landscape phones). ENGINE=firefox|webkit to use another engine."""
import os
from playwright.sync_api import sync_playwright
from harness import browser, open_page, check, finish, overflow, shot, BASE, BLOCKED

WIDTHS = [(w, 800) for w in (320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1920)] + [(740, 360), (932, 430)]
ROUTES = ["/", "/packages", "/packages?type=international", "/packages/kedarnath-yatra-haridwar-to-haridwar",
          "/packages/chardham-package-delhi-to-delhi", "/chardham-yatra", "/about", "/gallery", "/contact",
          "/inquiry", "/terms-and-conditions", "/cancellation-policy", "/saved", "/compare", "/nope"]

with browser() as b:
    for width, height in WIDTHS:
        page = open_page(b, "/", width, height)
        bad = []
        for path in ROUTES:
            page.errors.clear()
            page.goto(BASE + path)
            page.wait_for_selector("main h1")
            page.wait_for_timeout(150)
            if overflow(page) > 0 or page.errors:
                bad.append((path, overflow(page), page.errors[:2]))
        check(f"all routes fit {width}x{height} without errors", not bad, bad)
        page.context.close()

    # Reduced motion: nothing may stay invisible waiting for an animation.
    page = open_page(b, "/chardham-yatra", 390, reduced_motion="reduce")
    page.wait_for_timeout(500)
    check("hero title visible with reduced motion", page.locator("main h1").is_visible())
    page.context.close()

finish()
