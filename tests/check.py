"""Run with python3 tests/check.py. Chromium and Python Playwright are required."""
import os
import re
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = os.environ.get('FUN_X_SCREENSHOTS')


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def instant(day, month=12, hour=0, minute=0, second=0, year=2026):
    return datetime(year, month, day, hour, minute, second, tzinfo=timezone.utc)


def screenshot(page, name):
    if SCREENSHOTS:
        target = Path(SCREENSHOTS)
        target.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=target / (name + '.png'), animations='disabled')


def admitted(page, base):
    page.goto(base)
    page.get_by_role('button', name=re.compile("I'm 18 or over")).click()
    page.wait_for_url(base + 'hub/')


SCORED = {3, 5, 8, 13, 16, 22}


def play_day(page, day):
    page.locator('.door').nth(day - 1).click()
    expect(page.locator('#activity')).to_be_visible()
    expect(page.locator('#activity-date')).to_have_text('December ' + str(day))
    art = page.locator('.reveal-art')
    expect(art).to_have_attribute('src', f'assets/reveals/day-{day}.webp')
    page.wait_for_function('(img) => img.complete && img.naturalWidth > 0', arg=art.element_handle())
    effect = page.locator('.reveal-frame').get_attribute('data-movement')
    button = page.locator('.reveal-actions button')
    if day in SCORED:
        for _ in range(3):
            button.click()
        expect(page.locator('.reveal-meter')).to_have_text('120 points')
        expect(page.locator('#best')).to_contain_text('120 points')
        button.click()
        expect(page.locator('.reveal-meter')).to_have_text('0 / 3')
        for _ in range(3):
            button.click()
    else:
        expect(page.locator('.punchline')).to_be_visible()
        button.click()
    assert len(page.locator('.punchline').inner_text()) <= 105
    if day in (6, 8, 25):
        screenshot(page, f'after-dark-day-{day}')
    page.get_by_role('button', name='Close activity').click()
    expect(page.locator('.door').nth(day - 1)).to_have_class(re.compile('done'))
    return effect


def run(browser, base, devices):
    page = browser.new_page(viewport={'width':1280, 'height':900}, reduced_motion='reduce')
    errors = []
    missing = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda event: errors.append(event.text) if event.type == 'error' else None)
    page.on('response', lambda response: missing.append(response.url) if response.status >= 400 else None)
    page.route('https://www.bbc.co.uk/weather', lambda route: route.fulfill(body='Weather'))
    page.goto(base)
    expect(page.get_by_role('heading', name=re.compile('WARNING'))).to_be_visible()
    screenshot(page, 'entrance')
    page.get_by_role('button', name=re.compile("I'm under 18")).click()
    page.wait_for_url('https://www.bbc.co.uk/weather')
    assert 'noindex' in page.request.get(base + 'privacy/').text()
    for route in ['hub/', 'advent/', 'original/', 'original/index.html']:
        page.goto(base + route)
        page.wait_for_url(re.compile(r'\?next='))
        expect(page.locator('#enter')).to_be_visible()
        expect(page.locator('.show-card, .door, #closeBtn')).to_have_count(0)
    page.locator('#enter').click()
    page.wait_for_url(base + 'original/')
    page.locator('#closeBtn').hover()
    expect(page.locator('#counter')).to_have_text('Furry %: 1')
    expect(page.locator('.popup')).to_be_visible()
    assert 'Fun_X/original/' in page.get_by_role('link', name=re.compile('Share on WhatsApp')).get_attribute('href')
    page.get_by_role('link', name='Entertainment hub').click()
    screenshot(page, 'hub')
    page.get_by_role('button', name='Exit & reset admission').click()
    page.wait_for_url(base)
    page.goto(base + 'advent/')
    page.wait_for_url(re.compile(r'\?next=advent'))
    page.locator('#enter').click()
    page.wait_for_url(base + 'advent/')
    page.clock.install(time=instant(30, 11, 23, 59, 59))
    page.clock.pause_at(instant(30, 11, 23, 59, 59, year=2026).replace(microsecond=900000))
    page.reload()
    expect(page.locator('.door:enabled')).to_have_count(0)
    boundaries = page.evaluate("""async () => {
      const {calendar} = await import('./state.js');
      return [
        calendar(new Date('2026-11-30T23:59:59Z')).open,
        calendar(new Date('2026-12-01T00:00:00Z')).open,
        calendar(new Date('2026-12-24T23:59:59Z')).open,
        calendar(new Date('2026-12-25T00:00:00Z')).open,
        calendar(new Date('2027-01-01T00:00:00Z')).open
      ];
    }""")
    assert boundaries == [0, 1, 24, 25, 25]
    page.clock.run_for(1100)
    expect(page.locator('.door:enabled')).to_have_count(1)
    page.goto(base + 'advent/?day=25&preview=true')
    expect(page.locator('.door:enabled')).to_have_count(1)
    effects = set()
    for day in range(1, 26):
        page.clock.set_system_time(instant(day))
        page.clock.run_for(1000)
        expect(page.locator('.door:enabled')).to_have_count(day)
        effects.add(play_day(page, day))
        print(f'PASS day {day}', flush=True)
    assert len(effects) == 25
    expect(page.locator('#progress')).to_have_text('25 / 25 doors completed')
    expect(page.locator('#badges .earned')).to_have_count(7)
    page.evaluate('window.scrollTo(0, 0)')
    screenshot(page, 'calendar-desktop')
    page.get_by_text('Audio settings').click()
    page.locator('#music').check()
    page.locator('#mute').check()
    page.locator('#music-volume').fill('12')
    page.locator('#effects-volume').fill('29')
    page.reload()
    expect(page.locator('#progress')).to_have_text('25 / 25 doors completed')
    expect(page.locator('#music')).to_be_checked()
    expect(page.locator('#mute')).to_be_checked()
    expect(page.locator('#music-volume')).to_have_value('12')
    expect(page.locator('#effects-volume')).to_have_value('29')
    page.locator('.door').nth(4).click()
    expect(page.locator('#best')).to_contain_text('Personal best')
    page.locator('.reveal-actions button').click()
    page.keyboard.press('Escape')
    expect(page.locator('.door').nth(4)).to_be_focused()
    assert not missing, missing
    assert not errors, errors
    page.close()
    animated = browser.new_page(reduced_motion='no-preference')
    animated.clock.set_fixed_time(instant(25))
    admitted(animated, base)
    animated.goto(base + 'advent/')
    for day in (6, 11, 15, 25):
        animated.locator('.door').nth(day - 1).click()
        animated.locator('.reveal-actions button').click()
        if day in (6, 11):
            expect(animated.locator('.reveal-art')).to_have_attribute('src', f'assets/reveals/day-{day}.gif')
            animated.wait_for_function('document.querySelector(".reveal-art").naturalWidth > 0')
        assert animated.locator('.reveal-prop').evaluate('(prop) => prop.getAnimations().length > 0')
        animated.get_by_role('button', name='Close activity').click()
    animated.close()
    for device_name in ['iPhone 13', 'Pixel 7']:
        context = browser.new_context(**devices[device_name], reduced_motion='reduce')
        mobile = context.new_page()
        mobile.clock.set_fixed_time(instant(25))
        admitted(mobile, base)
        mobile.goto(base + 'advent/')
        expect(mobile.locator('.door')).to_have_count(25)
        for width, height in [(320,640), (390,844), (844,390)]:
            mobile.set_viewport_size({'width':width, 'height':height})
            assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')
            mobile.locator('.door').nth(7).tap()
            mobile.locator('.reveal-actions button').tap()
            expect(mobile.locator('.reveal-meter')).to_have_text('1 / 3')
            assert mobile.locator('dialog').evaluate('(dialog) => dialog.scrollWidth <= dialog.clientWidth')
            mobile.get_by_role('button', name='Close activity').tap()
            if width == 390 and device_name == 'iPhone 13':
                mobile.evaluate('window.scrollTo(0, 0)')
                screenshot(mobile, 'calendar-mobile')
        context.close()
    for relative in ['', 'hub/', 'original/', 'advent/', 'privacy/', 'robots.txt', 'advent/assets/cabaret.webp', 'advent/assets/activities.css']:
        request = browser.new_page()
        response = request.request.get(base + relative)
        assert response.ok, (relative, response.status)
        request.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT.parent))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/{ROOT.name}/'
        with sync_playwright() as playwright:
            executable = os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium')
            browser = playwright.chromium.launch(executable_path=executable, args=['--no-sandbox', '--disable-dev-shm-usage'])
            run(browser, url, playwright.devices)
            browser.close()
    print('PASS admission, original game, dates, all activities, saves, audio, mobile layouts, assets and browser console')
