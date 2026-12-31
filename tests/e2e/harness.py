"""Shared setup for the browser checks. Nothing here can send a real inquiry.

Run the dev or preview server first, then e.g.  python tests/e2e/test_polish.py
Set BASE_URL to point somewhere else. Needs: pip install playwright (uses Edge).
"""
import os
import sys
from contextlib import contextmanager

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE_URL", "http://localhost:5173")
SHOTS = os.environ.get("SHOTS_DIR")
sys.stdout.reconfigure(encoding="utf-8")

# Third-party hosts that must never be contacted from a test run.
BLOCKED = ("wa.me", "whatsapp.com", "instagram.com", "cdninstagram.com", "facebook.com", "google.com/maps", "googletagmanager.com")

results = []


def check(name, condition, detail=""):
    results.append(bool(condition))
    print(("PASS " if condition else "FAIL ") + name + ("" if condition else f"  -> {detail}"))


@contextmanager
def browser():
    with sync_playwright() as pw:
        instance = pw.chromium.launch(channel="msedge", headless=True)
        try:
            yield instance
        finally:
            instance.close()


def open_page(instance, path="/", width=1280, height=800, **context_args):
    context = instance.new_context(viewport={"width": width, "height": height}, **context_args)
    context.route("**/*", lambda route: route.abort() if any(host in route.request.url for host in BLOCKED) else route.continue_())
    # Record hand-offs instead of opening WhatsApp.
    context.add_init_script("window.__opened = []; window.open = (url) => { window.__opened.push(String(url)); return null; };")
    page = context.new_page()
    page.errors = []
    page.on("pageerror", lambda error: page.errors.append(str(error)))
    page.on(
        "console",
        lambda message: message.type == "error"
        and "ERR_FAILED" not in message.text
        and page.errors.append(message.text),
    )
    page.goto(BASE + path, wait_until="domcontentloaded")
    page.wait_for_selector("main h1")
    return page


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")


def shot(page, name, **kwargs):
    if SHOTS:
        page.screenshot(path=os.path.join(SHOTS, name + ".png"), **kwargs)


def finish():
    failed = results.count(False)
    print(f"\n{results.count(True)} passed, {failed} failed")
    sys.exit(1 if failed else 0)
