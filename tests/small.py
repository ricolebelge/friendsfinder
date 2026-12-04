"""Petit écran (360 x 640) : en posant un RDV, la carte doit rester visible et cliquable."""
import os, re
from playwright.sync_api import sync_playwright, expect
OUT = os.path.join(os.path.dirname(__file__), 'out')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w, h in ((360, 640), (320, 568), (390, 844)):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True,
                          permissions=['geolocation'], geolocation={'latitude': 12.9521, 'longitude': 101.0209}, locale='fr-BE')
        pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto('http://localhost:5173/?mock=ws://localhost:8787')
        pg.click('[data-act=homecreate]')
        pg.fill('#f-pseudo', 'Del')
        pg.fill('#f-code', 'test'); pg.click('[data-act=color][data-v="#FF6FB5"]'); pg.click('[data-act=create]')
        pg.click('.sheet [data-act=close]')
        # un SOS/une tournée ouverts prennent aussi de la place : on ouvre une tournée pour le pire cas
        pg.click('[data-act=status][data-v="Au bar"]'); pg.click('.sheet [data-act=close]')
        pg.click('.actions [data-act=newrdv]')
        mapbox = pg.locator('#map').bounding_box(); sheet = pg.locator('.sheet').bounding_box()
        visible = min(mapbox['y'] + mapbox['height'], sheet['y']) - max(mapbox['y'], 0)
        assert visible >= 0.3 * h, (w, h, mapbox, sheet)
        before = pg.evaluate('JSON.stringify(window.__ff.S.newPin)')
        pg.mouse.click(w * 0.3, mapbox['y'] + visible * 0.6)
        after = pg.evaluate('JSON.stringify(window.__ff.S.newPin)')
        assert before != after, 'le pin ne bouge pas'
        pg.screenshot(path=f'{OUT}/petit-ecran-{w}x{h}.png')
        pg.click('[data-act=saverdv]')
        expect(pg.locator('.tile').first).to_contain_text('Prochain')
        expect(pg.locator('.actions')).to_be_visible()
        # Taxi / Parking : même chose, la carte reste visible et le pin se place en touchant la carte
        pg.click('[data-act=places]')
        mapbox = pg.locator('#map').bounding_box(); sheet = pg.locator('.sheet').bounding_box()
        visible2 = min(mapbox['y'] + mapbox['height'], sheet['y']) - max(mapbox['y'], 0)
        assert visible2 >= 0.25 * h, ('places', w, h, mapbox, sheet)
        pg.mouse.click(w * 0.7, mapbox['y'] + visible2 * 0.4)
        pin = pg.evaluate('window.__ff.S.newPin')
        pg.click('[data-act=saveplace][data-v=taxi]')
        saved = pg.evaluate('window.__ff.S.meta.places.taxi')
        assert abs(saved['lat'] - pin['lat']) < 1e-9 and abs(saved['lng'] - pin['lng']) < 1e-9, (saved, pin)
        pg.screenshot(path=f'{OUT}/petit-ecran-taxi-{w}x{h}.png')
        pg.click('.sheet [data-act=close]')
        expect(pg.locator('.actions')).to_be_visible()
        assert not errs, errs
        print(f'OK - {w}x{h} : carte visible {int(visible)} px (RDV) / {int(visible2)} px (taxi), pins déplaçables')
    b.close()
