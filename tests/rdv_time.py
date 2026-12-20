"""RDV à une heure précise : saisie HH:MM à l'heure du festival (Belgique), passage de minuit, téléphone resté à l'heure de Thaïlande.
Lancer : node tests/mock-server.mjs 8787 & npx vite --port 5173 & python3 tests/rdv_time.py
"""
import os, re, datetime
from playwright.sync_api import sync_playwright, expect

OUT = os.path.join(os.path.dirname(__file__), 'out')
os.makedirs(OUT, exist_ok=True)
# 17 juil. 2027, 23:30 en Belgique (04:30 le lendemain en Thaïlande)
T0 = datetime.datetime(2027, 7, 17, 23, 30, tzinfo=datetime.timezone(datetime.timedelta(hours=2)))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
                      permissions=['geolocation'], geolocation={'latitude': 51.0885, 'longitude': 4.3825},
                      locale='fr-BE', timezone_id='Asia/Bangkok')
    pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.clock.install(time=T0)
    pg.goto('http://localhost:5173/?mock=ws://localhost:8787')
    pg.click('[data-act=homecreate]')
    pg.fill('#f-pseudo', 'Eric')
    pg.fill('#f-code', 'test'); pg.click('[data-act=color][data-v="#4EA8FF"]'); pg.click('[data-act=create]')
    pg.click('.sheet [data-act=close]')
    expect(pg.locator('#clock')).to_have_text('23:30')  # heure de Belgique, pas 04:30
    print('OK - horloge à l\'heure du festival même sur un téléphone à l\'heure thaïlandaise')

    # Après minuit : 01:15 = demain
    pg.click('.actions [data-act=newrdv]')
    expect(pg.locator('#new-time')).to_contain_text('(demain)')  # 30 min par défaut : passe minuit
    pg.fill('#repere', 'Grande scène')
    pg.fill('#rdv-time', '01:15')
    expect(pg.locator('#new-time')).to_have_text('01:15 (demain)')
    expect(pg.locator('[data-act=delay].on')).to_have_count(0)
    expect(pg.locator('#repere')).to_have_value('Grande scène')
    pg.screenshot(path=f'{OUT}/rdv-heure-precise.png')
    pg.click('[data-act=saverdv]')
    expect(pg.locator('.toast', has_text='RDV posé à 01:15 (demain)')).to_be_visible()
    tile = pg.locator('.tile').first
    expect(tile).to_contain_text('01:15'); expect(tile).to_contain_text(re.compile(r'dans 1 h 4\d')); expect(tile).to_contain_text('Grande scène')
    print('OK - RDV à 01:15 posé à 23:30 : demain, dans 1 h 45')

    # Plus tard ce soir : 23:50 = aujourd'hui, passe devant
    pg.click('.actions [data-act=newrdv]')
    pg.fill('#rdv-time', '23:50')
    expect(pg.locator('#new-time')).to_have_text('23:50')
    # un délai rapide annule l'heure précise, et inversement
    pg.click('[data-act=delay][data-v="15"]')
    expect(pg.locator('#new-time')).to_have_text(re.compile(r'^23:4\d$'))  # 23:30 + 15 min (l'horloge tourne)
    expect(pg.locator('#rdv-time')).to_have_value('')
    pg.fill('#rdv-time', '23:50')
    expect(pg.locator('[data-act=delay].on')).to_have_count(0)
    pg.click('[data-act=saverdv]')
    expect(pg.locator('.tile').first).to_contain_text('23:50')
    expect(pg.locator('.tile').first).to_contain_text(re.compile(r'dans (20|1\d) min'))
    expect(pg.locator('.tile').nth(1)).to_contain_text('01:15')
    pg.locator('.tile').nth(1).click()
    expect(pg.locator('.sheet h2')).to_contain_text('RDV à 01:15 (demain)')
    pg.screenshot(path=f'{OUT}/rdv-heure-precise-detail.png')
    pg.click('.sheet [data-act=close]')
    print('OK - RDV du soir rangé avant celui d\'après minuit, délai rapide et heure précise s\'excluent')
    assert not errs, errs
    b.close()
