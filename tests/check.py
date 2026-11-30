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


def choose_rounds(page, completion):
    while not page.get_by_role('button', name='Play again').count():
        choices = page.locator('.choices button:enabled')
        if choices.count():
            choices.first.click()
        else:
            page.get_by_role('button', name=completion).click()


def rhythm(page, name):
    page.get_by_role('button', name='Start', exact=True).click()
    trigger = page.get_by_role('button', name=name, exact=True)
    for _ in range(10):
        for _ in range(60):
            ready = page.locator('.rhythm-track').evaluate("""track => {
              const zone = track.querySelector('.zone');
              const needle = track.querySelector('.needle');
              return Math.abs(parseFloat(needle.style.left) -
                parseFloat(zone.style.left) - parseFloat(zone.style.width) / 2) < 3;
            }""")
            if ready:
                break
            page.clock.run_for(25)
        assert ready, 'hit window did not arrive'
        trigger.evaluate('button => button.click()')
        page.clock.run_for(475)
    expect(page.locator('.result.won')).to_be_visible()


def arcade(page, day):
    page.get_by_role('button', name='Start', exact=True).click()
    if day == 5:
        page.clock.run_for(1700)
        screenshot(page, 'sack-game')
    if day == 16:
        for _ in range(120):
            page.clock.run_for(180)
            page.keyboard.press('2')
    page.clock.run_for(25000)
    expect(page.locator('.result.won')).to_be_visible()


def match_memory(page):
    page.get_by_role('button', name='Start', exact=True).click()
    screenshot(page, 'memory-game')
    cards = page.locator('.memory button')
    active = list(range(12))
    while active:
        i = active.pop(0)
        for j in list(active):
            cards.nth(i).click()
            name = cards.nth(i).get_attribute('aria-label')
            cards.nth(j).click()
            if name == cards.nth(j).get_attribute('aria-label'):
                active.remove(j)
                break
            page.clock.run_for(700)
        else:
            raise AssertionError('a memory card had no matching partner')
    page.clock.run_for(500)
    expect(page.locator('.result.won')).to_be_visible()


def play_day(page, day):
    page.locator('.door').nth(day - 1).click()
    expect(page.locator('#activity')).to_be_visible()
    expect(page.locator('#activity-date')).to_have_text('December ' + str(day))
    if day in (3, 13):
        rhythm(page, 'Jingle' if day == 3 else 'Polish')
    elif day in (5, 8, 16, 22):
        arcade(page, day)
    elif day in (4, 7, 10, 12):
        choose_rounds(page, re.compile('^(Next|See result)$'))
    elif day == 15:
        page.get_by_role('button', name='Spin the wheel').click()
        page.clock.run_for(1000)
        page.get_by_role('button', name='Dare complete').click()
    elif day == 17:
        button = page.get_by_role('button', name='Generate insult')
        button.click()
        first = page.locator('.scene').inner_text()
        button.click()
        assert page.locator('.scene').inner_text() != first
        page.get_by_role('button', name='Put the mic down').click()
    elif day == 19:
        match_memory(page)
    elif day == 21:
        page.get_by_role('button', name='Start', exact=True).click()
        for ingredients in [('Apple juice','Ginger syrup','Lemon'), ('Cranberry','Lime','Soda'), ('Grapefruit','Tonic','Rosemary')]:
            for ingredient in ingredients:
                page.get_by_role('button', name=ingredient, exact=True).click()
            page.get_by_role('button', name=re.compile('^(Next round|Close the bar)$')).click()
    else:
        if day == 6:
            screenshot(page, 'pin-up')
        while page.get_by_role('button', name='Next', exact=True).count():
            page.get_by_role('button', name='Next', exact=True).click()
        page.get_by_role('button', name='Take a bow').click()
    expect(page.get_by_role('button', name='Play again')).to_be_visible()
    page.get_by_role('button', name='Play again').click()
    expect(page.get_by_role('button', name='Play again')).to_have_count(0)
    page.get_by_role('button', name='Close activity').click()
    expect(page.locator('.door').nth(day - 1)).to_have_class(re.compile('done'))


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
    page.get_by_role('link', name='Test all 25 doors').click()
    expect(page.locator('.door:enabled')).to_have_count(25)
    play_day(page, 25)
    expect(page.locator('#progress')).to_have_text('1 / 25 doors completed')
    assert page.evaluate("localStorage.getItem('fun-x:naughty-list:v1:progress')") is None
    page.get_by_role('link', name='Return to the countdown').click()
    expect(page.locator('.door:enabled')).to_have_count(0)
    expect(page.locator('#progress')).to_have_text('0 / 25 doors completed')
    page.clock.run_for(1100)
    expect(page.locator('.door:enabled')).to_have_count(1)
    page.goto(base + 'advent/?day=25&preview=true')
    expect(page.locator('.door:enabled')).to_have_count(1)
    page.evaluate("Math.random = () => 0.5")
    for day in range(1, 26):
        page.clock.set_system_time(instant(day))
        page.clock.run_for(1000)
        expect(page.locator('.door:enabled')).to_have_count(day)
        play_day(page, day)
        print(f'PASS day {day}', flush=True)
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
    page.get_by_role('button', name='Start', exact=True).click()
    page.get_by_role('button', name='Left', exact=True).click()
    page.keyboard.press('Escape')
    expect(page.locator('.door').nth(4)).to_be_focused()
    assert not missing, missing
    assert not errors, errors
    page.close()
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
            mobile.get_by_role('button', name='Start', exact=True).tap()
            mobile.get_by_role('button', name='Right', exact=True).tap()
            expect(mobile.get_by_role('button', name='Right', exact=True)).to_have_attribute('aria-pressed', 'true')
            assert mobile.locator('dialog').evaluate('(dialog) => dialog.scrollWidth <= dialog.clientWidth')
            mobile.get_by_role('button', name='Close activity').tap()
            if width == 390 and device_name == 'iPhone 13':
                mobile.evaluate('window.scrollTo(0, 0)')
                screenshot(mobile, 'calendar-mobile')
        context.close()
    for relative in ['', 'hub/', 'original/', 'advent/', 'privacy/', 'robots.txt', 'advent/assets/cabaret.webp', 'advent/assets/pinup.webp', 'advent/assets/activities.css']:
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
