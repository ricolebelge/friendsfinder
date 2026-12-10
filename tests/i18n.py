"""Test des langues : Eric (FR), Fluffy (EN) et Patri (ES) dans la même session."""
import os, re
from playwright.sync_api import sync_playwright, expect

def sync(*pages):
    """Bouton Synchro : position envoyée puis amis et RDV relus (rien n'arrive tout seul sauf les alertes)."""
    for pg in pages:
        pg.locator('#syncbtn').dispatch_event('click')
        expect(pg.locator('#syncbtn.busy')).to_have_count(0)
        pg.wait_for_timeout(300)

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
    eric.click('[data-act=homecreate]')
    eric.fill('#f-pseudo', 'Eric')
    eric.fill('#f-code', 'test'); eric.click('[data-act=color][data-v="#4EA8FF"]'); eric.click('[data-act=create]')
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
    expect(patri.locator('.st.on')).to_have_attribute('aria-label', 'Tengo hambre')
    sync(eric, fluffy)
    expect(eric.locator('.toast', has_text="Patri : 🍔 J'ai faim")).to_be_visible()
    expect(fluffy.locator('.toast', has_text="Patri : 🍔 I'm hungry")).to_be_visible()
    print('OK - statut traduit chez chacun')

    # RDV + tournée
    eric.click('.actions [data-act=newrdv]'); eric.click('[data-act=saverdv]')
    sync(fluffy, patri)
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
    patri.click('[data-act=dcat][data-v="Softs"]')
    expect(patri.locator('[data-act=drink][data-v="Coca Zéro"]')).to_have_text('Coca Zero')
    expect(patri.locator('[data-act=drink][data-v="Coca Light"]')).to_have_text('Coca Light')
    patri.click('[data-act=dcat][data-v="Alcools"]'); patri.click('[data-act=spirit][data-v="Rhum"]')
    expect(patri.locator('[data-act=drink][data-v="Rhum + Coca Zéro"]')).to_have_text('+ Coca Zero')
    patri.click('[data-act=drink][data-v="Rhum + Coca"]')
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

    # Icône de l'écran d'accueil (lien sans session) : on revient sur la dernière session
    fluffy.goto(f'{BASE}?{MOCK}')
    expect(fluffy.locator('[data-act=ping]')).to_have_text('Where are you?')
    assert f's={sid}' in fluffy.url, fluffy.url
    print('OK - lien sans session : retour à la dernière session')

    # Changer de session : écran de création avec les sessions récentes
    fluffy.click('#top-meta'); fluffy.click('[data-act=newsession]')
    expect(fluffy.locator('[data-act=homejoin]')).to_contain_text('Join a session')
    expect(fluffy.locator('[data-act=gosession]')).to_contain_text('TML Thaïlande')
    print('OK - changer de session + sessions récentes')

    # Coller un lien d'invitation depuis l'écran de création
    fluffy.click('[data-act=homejoin]')
    fluffy.screenshot(path=f'{OUT}/i18n-en-rejoindre.png')
    fluffy.fill('#f-link', sid)  # le code seul suffit
    fluffy.click('[data-act=openlink]')
    expect(fluffy.locator('[data-act=ping]')).to_be_visible()
    print('OK - coller un lien d\'invitation')

    # Patri change de téléphone : elle reprend sa place en touchant son nom
    patri.evaluate("window.dispatchEvent(new Event('pagehide'))")
    patri2 = phone(b, 'es-ES', 12.9515, 101.0200).new_page()
    patri2.on('pageerror', lambda e: errors.append(str(e)))
    patri2.goto(f'{BASE}?s={sid}&{MOCK}')
    patri2.locator('[data-act=claim]', has_text='Patri').click()
    expect(patri2.locator('.st.on')).to_have_attribute('aria-label', 'Tengo hambre')
    sync(eric)
    expect(eric.locator('#top-meta')).to_contain_text('3 friends')
    print('OK - reprendre sa place depuis un autre téléphone (pas de doublon)')

    # Session sans activité depuis plus de 24 h : terminée, on peut la rouvrir
    late_ctx = phone(b, 'fr-BE', 12.95, 101.02)
    late = late_ctx.new_page()
    late.on('pageerror', lambda e: errors.append(str(e)))
    late.clock.install(time=__import__('time').time() + 25 * 3600)
    late.goto(f'{BASE}?s={sid}&{MOCK}')
    expect(late.locator('h1')).to_have_text('Session terminée')
    late.screenshot(path=f'{OUT}/session-terminee.png')
    late.click('[data-act=reopen]')
    expect(late.locator('[data-act=join]')).to_be_visible()
    print('OK - session terminée après 24 h sans activité, puis rouverte')

    assert not errors, errors
    print('OK - aucune erreur JavaScript')
    b.close()
