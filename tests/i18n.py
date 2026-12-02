"""Test des langues : Eric (FR), Fluffy (EN) et Patri (ES) dans la même session."""
import os, re
from playwright.sync_api import sync_playwright, expect

BASE = 'http://localhost:5173/'
MOCK = 'mock=ws://localhost:8787'
OUT = os.path.join(os.path.dirname(__file__), 'out')
os.makedirs(OUT, exist_ok=True)

def phone(browser, locale, lat, lng):
    return browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
                               permissions=['geolocation'], geolocation={'latitude': lat, 'longitude': lng},
                               locale=locale, timezone_id='Asia/Bangkok')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    eric = phone(b, 'fr-BE', 12.9521, 101.0209).new_page()
    fluffy = phone(b, 'en-GB', 12.9530, 101.0225).new_page()
    patri = phone(b, 'es-ES', 12.9515, 101.0200).new_page()
    errors = []
    for pg in (eric, fluffy, patri):
        pg.on('pageerror', lambda e: errors.append(str(e)))

    eric.goto(f'{BASE}?{MOCK}')
    eric.fill('#f-pseudo', 'Eric'); eric.click('[data-act=color][data-v="#4EA8FF"]'); eric.click('[data-act=create]')
    sid = re.search(r's=([a-z0-9]+)', eric.url).group(1)
    eric.click('.sheet [data-act=close]')

    # Le "?" ouvre le mode d'emploi
    eric.click('[data-act=guide]')
    expect(eric.locator('.sheet h2')).to_have_text("Mode d'emploi")
    eric.click('.sheet [data-act=close]')

    # Langue détectée automatiquement selon le téléphone
    fluffy.goto(f'{BASE}?s={sid}&{MOCK}')
    expect(fluffy.locator('.join .sub').first).to_have_text('Eric invites you to the session')
    fluffy.fill('#f-pseudo', 'Fluffy'); fluffy.click('[data-act=color][data-v="#FF6FB5"]'); fluffy.click('[data-act=join]')
    expect(fluffy.locator('.sheet h2')).to_have_text('How it works')
    fluffy.screenshot(path=f'{OUT}/i18n-en-guide.png')
    fluffy.click('.sheet [data-act=close]')
    expect(fluffy.locator('[data-act=ping]')).to_have_text('Where are you?')
    patri.goto(f'{BASE}?s={sid}&{MOCK}')
    expect(patri.locator('.join .sub').first).to_have_text('Eric te invita a la sesión')
    patri.fill('#f-pseudo', 'Patri'); patri.click('[data-act=color][data-v="#FF9F43"]'); patri.click('[data-act=join]')
    expect(patri.locator('.sheet h2')).to_have_text('Cómo funciona')
    patri.click('.sheet [data-act=close]')
    expect(patri.locator('[data-act=ping]')).to_have_text('¿Dónde estáis?')
    print('OK - langue détectée : anglais pour Fluffy, espagnol pour Patri')

    # Un statut envoyé en espagnol arrive dans la langue de chacun
    patri.click('[data-act=status][data-v="J\'ai faim"]')
    expect(patri.locator('.st.on')).to_have_text('Tengo hambre')
    expect(eric.locator('.toast', has_text="Patri : J'ai faim")).to_be_visible()
    expect(fluffy.locator('.toast', has_text="Patri : I'm hungry")).to_be_visible()
    print('OK - statut traduit chez chacun')

    # RDV + tournée
    eric.click('.actions [data-act=newrdv]'); eric.click('[data-act=saverdv]')
    expect(fluffy.locator('.tile .lab').first).to_have_text(re.compile('next', re.I))
    expect(fluffy.locator('.tile .left').first).to_have_text('in 30 min')
    expect(patri.locator('.tile .lab').first).to_have_text(re.compile('próxima', re.I))
    fluffy.click('[data-act=status][data-v="Au bar"]')
    expect(fluffy.locator('.sheet h2')).to_have_text('My round')
    fluffy.click('[data-act=drink][data-v="Grande bière"]')
    expect(fluffy.locator('.sheet')).to_contain_text('My drink: Large beer')
    expect(eric.locator('#tbanner')).to_contain_text('Tournée de Fluffy · 1 boisson')
    expect(patri.locator('#tbanner')).to_contain_text('Ronda de Fluffy · 1 bebida')
    patri.locator('#tbanner .tban').click()
    patri.click('[data-act=dcat][data-v="Alcools"]')
    patri.click('[data-act=spirit][data-v="Rhum"]')
    patri.click('[data-act=drink][data-v="Rhum + Coca"]')
    expect(patri.locator('.sheet')).to_contain_text('Mi bebida: Ron + Coca')
    expect(fluffy.locator('.sheet')).to_contain_text('To order: 1 Large beer · 1 Rum + Coca')
    fluffy.screenshot(path=f'{OUT}/i18n-en-ronde.png')
    patri.screenshot(path=f'{OUT}/i18n-es-ronda.png')
    print('OK - tournée et boissons traduites')

    # Changer de langue avec le drapeau
    eric.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")
    eric.click('[data-act=langsheet]')
    eric.click('[data-act=lang][data-v=en]')
    expect(eric.locator('[data-act=ping]')).to_have_text('Where are you?')
    expect(eric.locator('#tbanner')).to_contain_text("Fluffy's round · 2 drinks")
    eric.screenshot(path=f'{OUT}/i18n-en-main.png')
    print('OK - changement de langue par le drapeau')

    assert not errors, errors
    print('OK - aucune erreur JavaScript')
    b.close()
