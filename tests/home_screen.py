"""Test écran d'accueil : retour direct dans la session depuis l'icône (iPhone : stockage séparé de Safari)
et bandeau « Ajouter à l'écran d'accueil ».
Lancer : node tests/mock-server.mjs 8787 & npx vite --port 5173 & python3 tests/home_screen.py
"""
import json, os, re, urllib.parse
from playwright.sync_api import sync_playwright, expect

BASE = 'http://localhost:5173/'
MOCK = 'mock=ws://localhost:8787'
IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
STANDALONE = "Object.defineProperty(navigator, 'standalone', { get: () => true })"
ok = []
def step(name):
    ok.append(name); print('OK -', name, flush=True)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    def phone(ua, standalone=False):
        c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, user_agent=ua,
                          permissions=['geolocation'], geolocation={'latitude': 12.9521, 'longitude': 101.0209},
                          locale='fr-BE', timezone_id='Asia/Bangkok')
        if standalone: c.add_init_script(STANDALONE)
        pg = c.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
        return pg
    errors = []

    # Eric crée la session (Android)
    eric = phone(ANDROID_UA)
    eric.goto(f'{BASE}?{MOCK}')
    eric.click('[data-act=homecreate]'); eric.fill('#f-pseudo', 'Eric'); eric.fill('#f-code', 'test')
    eric.click('[data-act=color][data-v="#4EA8FF"]'); eric.click('[data-act=create]')
    sid = re.search(r's=([a-z0-9]+)', eric.url).group(1)
    expect(eric.locator('.sheet [data-act=a2hs]')).to_be_visible()  # bouton dans la fiche d'invitation
    eric.click('.sheet [data-act=close]')
    expect(eric.locator('#a2hsbanner .tban')).to_be_visible()
    eric.click('#a2hsbanner .go')
    expect(eric.locator('.sheet .steps li')).to_have_count(3)
    expect(eric.locator('.sheet')).to_contain_text('menu ⋮')
    eric.click('.sheet [data-act=close]')
    eric.click('#a2hsbanner [data-act=a2hshide]')
    expect(eric.locator('#a2hsbanner .tban')).to_have_count(0)
    eric.reload(); expect(eric.locator('.app')).to_be_visible()
    expect(eric.locator('#a2hsbanner .tban')).to_have_count(0)
    step('Android : bandeau visible, étapes ⋮, masquable (reste masqué après rechargement)')

    # Tom rejoint dans Safari sur iPhone
    tom = phone(IPHONE_UA)
    tom.goto(f'{BASE}?s={sid}&{MOCK}')
    tom.fill('#f-pseudo', 'Tom'); tom.click('[data-act=color][data-v="#FF6FB5"]'); tom.click('[data-act=join]')
    tom.click('.sheet [data-act=close]')
    expect(tom.locator('#a2hsbanner .tban')).to_be_visible()
    tom.click('#a2hsbanner .go')
    expect(tom.locator('.sheet')).to_contain_text('Sur l\'écran d\'accueil')
    expect(tom.locator('.sheet .steps svg')).to_have_count(1)
    tom.click('.sheet [data-act=close]')
    tom_uid = tom.evaluate(f"JSON.parse(localStorage.getItem('ff:uid:{sid}')) || JSON.parse(localStorage.getItem('ff:uid'))")
    q = urllib.parse.parse_qs(urllib.parse.urlparse(tom.url).query)
    assert q['s'] == [sid] and q['u'] == [tom_uid], tom.url
    href = tom.locator('link[rel=manifest]').get_attribute('href')
    manifest = json.loads(urllib.parse.unquote(href.split(',', 1)[1]))
    assert manifest['start_url'] == tom.url, manifest
    tom.click('[data-act=invite]')
    assert 'u=' not in tom.locator('.linkbox').inner_text()
    tom.click('.sheet [data-act=close]')
    step('iPhone Safari : adresse et manifeste avec session + identité, lien d\'invitation propre')

    # Icône de l'écran d'accueil : stockage vide, on entre directement dans la session en tant que Tom
    home = phone(IPHONE_UA, standalone=True)
    home.goto(manifest['start_url'])
    expect(home.locator('.app')).to_be_visible(timeout=8000)
    expect(home.locator('#f-pseudo')).to_have_count(0)
    assert 'u=' not in home.url
    assert home.evaluate(f"JSON.parse(localStorage.getItem('ff:{sid}'))") == {'pseudo': 'Tom', 'color': '#FF6FB5'}
    expect(home.locator('#a2hsbanner .tban')).to_have_count(0)  # déjà installée
    home.click('[data-act=members]')
    expect(home.locator('.sheet .li')).to_have_count(2)  # pas de doublon de Tom
    home.click('.sheet [data-act=close]')
    step('iPhone écran d\'accueil : premier lancement direct dans la session, sans ressaisir pseudo ni couleur')

    # Relance de l'icône après avoir changé de session : la dernière session de l'appli gagne
    home.evaluate("localStorage.setItem('ff:last', JSON.stringify('autresession1'))")
    home.goto(manifest['start_url'])
    expect(home.locator('.join')).to_be_visible()
    assert 's=autresession1' in home.url, home.url
    step('relance de l\'icône : reprend la dernière session ouverte dans l\'appli')

    # Lien avec u= copié et ouvert dans Safari par quelqu'un d'autre : pas d'usurpation
    other = phone(IPHONE_UA)
    other.goto(manifest['start_url'])
    expect(other.locator('#f-pseudo')).to_be_visible()
    assert 'u=' not in other.url
    step('lien copié avec identité ouvert dans Safari : écran pour rejoindre, pas d\'usurpation')

    assert not errors, errors
    step('aucune erreur JavaScript')
    b.close()
print(f'\n{len(ok)} étapes réussies')
