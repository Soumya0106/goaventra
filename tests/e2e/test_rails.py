"""Home page carousels: auto-scroll, the ways to stop it, and where the destination tiles lead."""
import re

from harness import BASE, browser, check, finish, open_page, overflow, shot

RAILS = {"Top Travel Packages": 5200, "Most Loved Travel Destinations": 4300}

# Index of the slide nearest the left edge of the rail.
LEADING = """rail => {
  const edge = rail.querySelector('.rail-window').getBoundingClientRect().left;
  const gaps = [...rail.querySelector('.rail-track').children].map(s => Math.abs(s.getBoundingClientRect().left - edge));
  return gaps.indexOf(Math.min(...gaps));
}"""

# Distance in pixels between that slide and the edge.
OFFSET = """rail => {
  const edge = rail.querySelector('.rail-window').getBoundingClientRect().left;
  return Math.min(...[...rail.querySelector('.rail-track').children].map(s => Math.abs(s.getBoundingClientRect().left - edge)));
}"""


def lined_up(page, rail, title):
    rail.get_by_role("button", name=f"Pause {title}").click()
    page.mouse.move(2, 2)
    page.wait_for_timeout(2500)
    offset = rail.evaluate(OFFSET)
    check(f"{title}: cards are not cut off at the edge ({page.viewport_size['width']}px)", offset < 2, offset)


def rail_for(page, title):
    rail = page.locator(f'section[aria-label="{title}"]')
    rail.evaluate("rail => rail.scrollIntoView({block: 'center', behavior: 'instant'})")
    page.wait_for_timeout(600)
    return rail


def moved(page, rail, interval):
    before = rail.evaluate(LEADING)
    page.wait_for_timeout(interval + 1500)
    return rail.evaluate(LEADING) != before


with browser() as b:
    page = open_page(b)
    page.mouse.move(2, 2)
    for title, interval in RAILS.items():
        rail = rail_for(page, title)
        check(f"{title}: scrolls by itself", moved(page, rail, interval))
        shot(page, title.split()[0].lower())

        rail.locator(".rail-window").hover()
        page.wait_for_timeout(1200)
        check(f"{title}: stops under the mouse", not moved(page, rail, interval))

        rail.get_by_role("button", name=f"Pause {title}").click()
        page.mouse.move(2, 2)
        page.wait_for_timeout(1200)
        check(f"{title}: pause button stops it", not moved(page, rail, interval))

        before = rail.evaluate(LEADING)
        rail.get_by_role("button", name=f"Next slide in {title}").click()
        page.mouse.move(2, 2)
        page.wait_for_timeout(1200)
        check(f"{title}: next button moves it", rail.evaluate(LEADING) != before)

        rail.get_by_role("button", name=f"Play {title}").click()
        page.mouse.move(2, 2)
        check(f"{title}: play resumes it", moved(page, rail, interval))
        lined_up(page, rail, title)

    links = page.locator(".destination-tile").evaluate_all("tiles => tiles.map(t => t.getAttribute('href'))")
    for link in links:
        page.goto(BASE + link)
        page.wait_for_selector("main h1")
        page.wait_for_timeout(300)
        found = re.search(r"\b(\d+) trips?\b", page.inner_text("main"))
        check(f"{link} finds trips", found and int(found.group(1)) > 0, found and found.group(0))
    check("no console errors", not page.errors, page.errors)
    page.context.close()

    page = open_page(b, reduced_motion="reduce")
    for title, interval in RAILS.items():
        rail = rail_for(page, title)
        check(f"{title}: still with reduced motion", not moved(page, rail, interval))
    page.context.close()

    page = open_page(b, "/", 390, 844, has_touch=True, is_mobile=True)
    for title, interval in RAILS.items():
        rail = rail_for(page, title)
        check(f"{title}: scrolls on a phone", moved(page, rail, interval))
        lined_up(page, rail, title)
        shot(page, title.split()[0].lower() + "-phone")
    check("no sideways scroll on a phone", overflow(page) <= 0, overflow(page))
    page.context.close()

finish()
