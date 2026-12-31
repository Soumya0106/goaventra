"""Phase 1: floating contacts, testimonials, gallery lightbox, form feedback."""
from urllib.parse import unquote

from harness import browser, check, finish, open_page, overflow, shot

with browser() as b:
    for width in (320, 375, 768, 1024, 1440, 1920):
        for path in ("/", "/gallery"):
            page = open_page(b, path, width)
            page.wait_for_timeout(300)
            check(f"{path} no horizontal overflow at {width}", overflow(page) <= 0, overflow(page))
            check(f"{path} no console errors at {width}", not page.errors, page.errors[:3])
            page.context.close()

    # Desktop floating buttons
    page = open_page(b)
    dock = page.locator(".contact-dock")
    check("desktop dock is visible", dock.is_visible())
    link = dock.locator("a")
    check("whatsapp keeps the number", link.get_attribute("href") == "https://wa.me/917819812625")
    check("whatsapp link is labelled", "GoAventra" in link.inner_text() or "GoAventra" in link.text_content())
    dock.get_by_role("button", name="Enquire Now").click()
    page.wait_for_selector(".trip-inquiry")
    check("dock hides behind the dialog", not dock.is_visible())
    page.keyboard.press("Escape")
    page.wait_for_selector(".trip-inquiry", state="detached")
    page.wait_for_timeout(100)
    check("focus returns to Enquire Now", page.evaluate("document.activeElement.classList.contains('dock-enquire')"))
    shot(page, "home-desktop", full_page=True)
    page.context.close()

    # Mobile bar
    page = open_page(b, "/", 375, 740, has_touch=True, is_mobile=True)
    boxes = [el.bounding_box() for el in page.locator(".contact-dock > *").all()]
    check("mobile bar has two side-by-side actions", len(boxes) == 2 and boxes[0]["y"] == boxes[1]["y"], boxes)
    check("mobile targets are at least 44px", all(x["height"] >= 44 and x["width"] >= 44 for x in boxes), boxes)
    page.locator(".finder input").focus()
    check("bar hides while typing", not page.locator(".contact-dock").is_visible())
    page.locator(".finder input").blur()
    check("bar returns after typing", page.locator(".contact-dock").is_visible())
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.wait_for_timeout(500)
    bar_top = page.locator(".contact-dock").bounding_box()["y"]
    last = page.locator(".footer-base").bounding_box()
    check("footer ends above the bar", last["y"] + last["height"] <= bar_top + 1, (last, bar_top))
    shot(page, "home-mobile-footer")
    page.context.close()

    # Testimonials
    for width, pages in ((375, 6), (900, 3), (1280, 2)):
        page = open_page(b, "/", width)
        dots = page.locator(".voices-dots button")
        page.locator(".voices").scroll_into_view_if_needed()
        page.wait_for_timeout(300)
        check(f"testimonials show {pages} pages at {width}", dots.count() == pages, dots.count())
        page.get_by_role("button", name="Next testimonials").click()
        page.wait_for_timeout(900)
        check(f"next advances at {width}", dots.nth(1).get_attribute("aria-current") == "true")
        moved = page.evaluate("document.querySelector('.voices-track').scrollLeft")
        check(f"track scrolled at {width}", moved > 0, moved)
        page.get_by_role("button", name="Previous testimonials").click()
        page.wait_for_timeout(900)
        check(f"previous goes back at {width}", dots.nth(0).get_attribute("aria-current") == "true")
        if width == 1280:
            page.mouse.move(0, 0)
            page.wait_for_timeout(7000)
            check("keyboard focus pauses autoplay", dots.nth(0).get_attribute("aria-current") == "true")
            page.evaluate("document.activeElement.blur()")
            page.wait_for_timeout(7000)
            check("autoplay resumes after focus leaves", dots.nth(1).get_attribute("aria-current") == "true")
            shot(page, "testimonials-desktop")
        check(f"testimonials cause no overflow at {width}", overflow(page) <= 0, overflow(page))
        page.context.close()

    page = open_page(b, "/", 1280, reduced_motion="reduce")
    check("reduced motion removes the autoplay control", page.get_by_role("button", name="Pause automatic rotation").count() == 0)
    page.context.close()

    # Gallery lightbox
    for width, height in ((1280, 800), (375, 740), (740, 375)):
        page = open_page(b, "/gallery", width, height)
        tiles = page.locator(".photo-grid > button")
        check(f"nine gallery tiles at {width}", tiles.count() == 9, tiles.count())
        tiles.nth(0).focus()
        page.keyboard.press("Enter")
        viewer = page.locator(".lightbox")
        viewer.wait_for()
        counter = viewer.locator("header p")
        check(f"viewer opens on the chosen photo at {width}", counter.inner_text() == "1 / 9", counter.inner_text())
        page.keyboard.press("ArrowRight")
        check(f"right arrow advances at {width}", counter.inner_text() == "2 / 9", counter.inner_text())
        page.keyboard.press("ArrowLeft")
        page.keyboard.press("ArrowLeft")
        check(f"left arrow wraps at {width}", counter.inner_text() == "9 / 9", counter.inner_text())
        check(f"page scroll is locked at {width}", page.evaluate("document.body.hasAttribute('data-scroll-locked')"))
        for _ in range(16):
            page.keyboard.press("Tab")
        check(f"focus stays in the viewer at {width}", page.evaluate("!!document.activeElement.closest('.lightbox')"))
        stage = viewer.locator(".lightbox-stage").bounding_box()
        y = stage["y"] + stage["height"] / 3
        page.mouse.move(stage["x"] + stage["width"] * 0.75, y)
        page.mouse.down()
        page.mouse.move(stage["x"] + stage["width"] * 0.25, y, steps=5)
        page.mouse.up()
        check(f"swipe advances at {width}", counter.inner_text() == "1 / 9", counter.inner_text())
        page.wait_for_timeout(1500)
        for name in ("Close photo viewer", "Previous photo", "Next photo"):
            box = viewer.get_by_role("button", name=name).bounding_box()
            inside = box["x"] >= 0 and box["y"] >= 0 and box["x"] + box["width"] <= width and box["y"] + box["height"] <= height
            check(f"'{name}' is on screen at {width}x{height}", inside, box)
        shot(page, f"lightbox-{width}")
        page.keyboard.press("Escape")
        viewer.wait_for(state="detached")
        page.wait_for_timeout(100)
        check(f"focus returns to the tile at {width}", page.evaluate("document.activeElement === document.querySelector('.photo-grid > button')"))
        page.context.close()

    page = open_page(b, "/gallery")
    page.route("**/photo-1653675838191*", lambda route: route.abort())
    page.reload()
    page.locator(".photo-grid > button").nth(1).click()
    page.get_by_text("This photo couldn’t load.").wait_for(timeout=8000)
    check("failed photo offers a retry", page.get_by_role("button", name="Try again").is_visible())
    page.context.close()

    # Forms: hand-off wording, never a claim of delivery.
    page = open_page(b, "/")
    page.get_by_role("button", name="Get a quote").click()
    page.fill("#quote-name", "Test Traveller")
    page.fill("#quote-phone", "+91 90000 00000")
    page.get_by_role("button", name="Continue to WhatsApp").click()
    opened = page.evaluate("window.__opened")
    check("quote opens one WhatsApp draft", len(opened) == 1 and opened[0].startswith("https://wa.me/917819812625?text="), opened)
    check("quote draft carries the fields", opened and "Test Traveller" in unquote(opened[0]))
    check("quote shows the hand-off notice", page.get_by_text("Continue in WhatsApp to send it.").is_visible())
    check("quote keeps what was typed", page.input_value("#quote-name") == "Test Traveller")
    page.context.close()

    page = open_page(b, "/contact")
    page.fill("#name", "Test Traveller")
    page.fill("#phone", "+91 90000 00000")
    page.select_option("#subject", "general")
    page.fill("#message", "Test message")
    page.get_by_role("button", name="Continue to WhatsApp").click()
    check("contact shows the hand-off notice", page.get_by_text("Continue in WhatsApp to send it.").is_visible())
    check("contact never claims delivery", "sent successfully" not in page.inner_text("main"))
    page.context.close()

finish()
