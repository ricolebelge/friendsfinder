"""Me guider : Adri arrive loin du groupe et se fait guider jusqu'à lui (flèche, distance, arrivée)."""
import os, re
from playwright.sync_api import sync_playwright, expect

BASE = 'http://localhost:5173/'
MOCK = 'mock=ws://localhost:8787'
OUT = os.path.join(os.path.dirname(__file__), 'out')
os.makedirs(OUT, exist_ok=True)

def phone(browser, lat, lng):
    return browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
                               permissions=['geolocation'], geolocation={'latitude': lat, 'longitude': lng},
                               locale='fr-BE', timezone_id='Asia/Bangkok')

def sync(*pages):
    for pg in pages:
        pg.locator('#syncbtn').dispatch_event('click')
        expect(pg.locator('#syncbtn.busy')).to_have_count(0)
        pg.wait_for_timeout(300)

def join(pg, sid, name, color):
    pg.goto(f'{BASE}?s={sid}&{MOCK}')
    pg.fill('#f-pseudo', name); pg.click(f'[data-act=color][data-v="{color}"]'); pg.click('[data-act=join]')
    pg.click('.sheet [data-act=close]')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ce = phone(b, 12.95210, 101.02090); eric = ce.new_page()
    fluffy = phone(b, 12.95230, 101.02110).new_page()
    ca = phone(b, 12.95660, 101.02090); adri = ca.new_page()  # ~500 m au nord
    errors = []
    for pg in (eric, fluffy, adri):
        pg.on('pageerror', lambda e: errors.append(str(e)))

    eric.goto(f'{BASE}?{MOCK}')
    eric.click('[data-act=homecreate]')
    eric.fill('#f-pseudo', 'Eric'); eric.fill('#f-code', 'test'); eric.click('[data-act=color][data-v="#4EA8FF"]'); eric.click('[data-act=create]')
    sid = re.search(r's=([a-z0-9]+)', eric.url).group(1)
    eric.click('.sheet [data-act=close]')
    join(fluffy, sid, 'Fluffy', '#FF6FB5')
    sync(eric, fluffy)

    # Adri arrive : un bandeau lui dit où est le groupe
    join(adri, sid, 'Adri', '#FF9F43')
    sync(adri)
    ban = adri.locator('#gobanner .tban.go')
    expect(ban).to_contain_text('Le groupe est à')
    expect(ban).to_contain_text('2 amis ensemble')
    txt = ban.inner_text()
    d = int(re.search(r'(\d+) m', txt).group(1))
    assert 450 <= d <= 520, txt
    adri.screenshot(path=f'{OUT}/guide-bandeau.png')

    # Le groupe n'a pas de bandeau (il est ensemble)
    expect(eric.locator('#gobanner .tban')).to_have_count(0)

    # Adri se fait guider : flèche vers le sud, distance, ligne sur la carte
    adri.click('#gobanner [data-act=goto]')
    expect(adri.locator('#gt-title')).to_have_text('Vers le groupe (2 amis)')
    expect(adri.locator('#gt-dist')).to_have_text(re.compile(r'^\d+ m$'))
    expect(adri.locator('#gt-hint')).to_contain_text('Pas de boussole')
    rot = adri.evaluate('window.__ff.S.guideRot')
    assert abs((rot % 360) - 180) < 5, rot  # le groupe est plein sud, nord en haut
    expect(adri.locator('.leaflet-overlay-pane path')).to_have_count(1)
    expect(adri.locator('#gobanner .tban')).to_have_count(0)

    # Les amis reçoivent « Adri cherche le groupe » et renvoient leur position
    expect(eric.locator('.toast')).to_contain_text('Adri cherche le groupe')

    # Boussole (iPhone) : Adri regarde vers le sud -> la flèche pointe droit devant
    adri.evaluate("""() => { const e = new Event('deviceorientation'); e.webkitCompassHeading = 180; e.alpha = 0; dispatchEvent(e);
      const e2 = new Event('deviceorientationabsolute'); e2.webkitCompassHeading = 180; dispatchEvent(e2); }""")
    adri.wait_for_timeout(200)
    rot = adri.evaluate('window.__ff.S.guideRot')
    assert abs(((rot % 360) + 360) % 360) < 5 or abs(((rot % 360) + 360) % 360 - 360) < 5, rot
    expect(adri.locator('#gt-hint')).to_contain_text('Tiens le téléphone')
    # La carte tourne dans le sens de la marche et reste centrée sur Adri
    expect(adri.locator('.mapwrap.rot')).to_have_count(1)
    tr_ = adri.evaluate("document.getElementById('map').style.transform")
    assert tr_ in ('rotate(-180deg)', 'rotate(180deg)'), tr_
    c = adri.evaluate("(() => { const S = window.__ff.S, c = S.map.getCenter(); return [c.lat - S.myPos.lat, c.lng - S.myPos.lng]; })()")
    assert abs(c[0]) < 1e-4 and abs(c[1]) < 1e-4, c
    adri.wait_for_timeout(400)
    # la cible reste dans la partie visible de la carte (au-dessus du panneau)
    pos = adri.evaluate("(() => { const S = window.__ff.S, l = S.guideLine.getLatLngs()[1]; return S.map.latLngToContainerPoint(l); })()")
    tgt = adri.locator('.leaflet-overlay-pane path').bounding_box()
    wrap = adri.locator('.mapwrap').bounding_box()
    assert tgt['y'] >= wrap['y'] - 2 and tgt['y'] + tgt['height'] <= wrap['y'] + wrap['height'] + 2, (tgt, wrap)

    adri.screenshot(path=f'{OUT}/guide-fleche.png')

    # Adri avance : la distance se met à jour toute seule (GPS suivi pendant le guidage)
    ca.set_geolocation({'latitude': 12.95400, 'longitude': 101.02100})
    expect(adri.locator('#gt-dist')).to_have_text(re.compile(r'^(1[89]0|200|210|220) m$'), timeout=8000)
    # ... et arrive
    ca.set_geolocation({'latitude': 12.95225, 'longitude': 101.02100})
    expect(adri.locator('#gt-dist')).to_have_text('Tu y es ! Regarde autour de toi 👀', timeout=8000)
    adri.screenshot(path=f'{OUT}/guide-arrive.png')
    adri.click('[data-act=stopguide]')
    expect(adri.locator('.sheet')).to_have_count(0)
    expect(adri.locator('.leaflet-overlay-pane path')).to_have_count(0)
    expect(adri.locator('.mapwrap.rot')).to_have_count(0)
    assert adri.evaluate("document.getElementById('map').style.transform") == ''
    assert adri.evaluate('window.__ff.S.guideWatch') is None

    # Toucher la pastille d'un ami : guidage vers lui ; Fluffy est prévenu, Eric non
    ca.set_geolocation({'latitude': 12.95660, 'longitude': 101.02090})
    sync(eric, fluffy, adri)
    adri.wait_for_timeout(500); adri.locator('.ff-friend', has_text='Fluffy').dispatch_event('click')
    expect(adri.locator('#gt-title')).to_have_text('Vers Fluffy')
    expect(fluffy.locator('.toast', has_text='Adri te cherche')).to_have_count(1)
    eric.wait_for_timeout(800)
    expect(eric.locator('.toast', has_text='te cherche')).to_have_count(0)
    adri.click('[data-act=stopguide]')

    # Liste des amis : bouton 🧭 et « Me guider vers le groupe »
    adri.click('#top-meta')
    expect(adri.locator('.sheet [data-act=goto][data-k=group]')).to_be_visible()
    adri.click('.sheet [data-act=goto][data-k=member] >> nth=0')
    expect(adri.locator('#gt-title')).to_have_text(re.compile('^Vers (Eric|Fluffy)$'))
    adri.click('[data-act=stopguide]')

    # RDV : « Me guider »
    eric.click('.actions [data-act=newrdv]'); eric.fill('#repere', 'Grande roue'); eric.click('[data-act=saverdv]')
    sync(adri)
    adri.click('.tile[data-act=rdv]')
    adri.click('.sheet [data-act=goto][data-k=rdv]')
    expect(adri.locator('#gt-title')).to_have_text('Vers Grande roue')
    expect(adri.locator('#gt-sub')).to_have_text('Point fixe sur la carte')
    adri.click('[data-act=stopguide]')

    # Masquer le bandeau
    sync(adri)
    expect(adri.locator('#gobanner .tban')).to_have_count(1)
    adri.click('[data-act=gohide]')
    expect(adri.locator('#gobanner .tban')).to_have_count(0)

    # Position simulée (QA, ou ?sim=1) : depuis chez soi, on se place sur le site en touchant la carte
    expect(eric.locator('.simbtn')).to_have_count(0)  # pas dans les versions normales
    adri.goto(f'{BASE}?s={sid}&{MOCK}&sim=1')
    adri.click('.simbtn')
    expect(adri.locator('#simbanner')).to_have_text('Touche la carte pour te placer')
    box = adri.locator('#map').bounding_box()
    adri.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    expect(adri.locator('#simbanner')).to_contain_text('Position simulée')
    adri.wait_for_timeout(500)
    sim = adri.evaluate('window.__ff.S.myPos')
    simpos = adri.evaluate('window.__ff.S.simPos')
    assert abs(sim['lat'] - simpos['lat']) < 1e-9, (sim, simpos)
    adri.reload()
    expect(adri.locator('#simbanner')).to_contain_text('Position simulée')  # gardée après rechargement
    adri.click('[data-act=simoff]')
    expect(adri.locator('#simbanner')).to_be_hidden()

    assert not errors, errors
    print('OK - position simulée (QA)')
    print('OK - bandeau, guidage groupe/ami/RDV, boussole, arrivée, alerte au bon ami')
    b.close()
