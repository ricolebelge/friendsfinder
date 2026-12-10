"""Test de bout en bout : 2 téléphones simulés (Eric et Tom) sur le site du festival.
Lancer : node tests/mock-server.mjs 8787 & npx vite --port 5173 & python3 tests/e2e.py
"""
import os, re, sys
from playwright.sync_api import sync_playwright, expect

BASE = 'http://localhost:5173/'
MOCK = 'mock=ws://localhost:8787'
OUT = os.path.join(os.path.dirname(__file__), 'out')
os.makedirs(OUT, exist_ok=True)
PHONE = dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
             permissions=['geolocation'], locale='fr-BE', timezone_id='Asia/Bangkok')
ok = []
def step(name):
    ok.append(name); print('OK -', name, flush=True)

def sync(*pages):
    """Bouton Synchro : position envoyée puis amis et RDV relus (rien n'arrive tout seul sauf les alertes)."""
    for pg in pages:
        pg.locator('#syncbtn').dispatch_event('click')
        expect(pg.locator('#syncbtn.busy')).to_have_count(0)
        pg.wait_for_timeout(300)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ce = browser.new_context(geolocation={'latitude': 12.9521, 'longitude': 101.0209}, **PHONE)
    ct = browser.new_context(geolocation={'latitude': 12.9530, 'longitude': 101.0225}, **PHONE)
    # Tom a 15 % de batterie (Chrome Android donne la batterie, l'iPhone non)
    ct.add_init_script("navigator.getBattery = () => Promise.resolve({ level: 0.15, charging: false })")
    eric, tom = ce.new_page(), ct.new_page()
    errors = []
    for pg, n in ((eric, 'eric'), (tom, 'tom')):
        pg.on('pageerror', lambda e, n=n: errors.append(f'{n}: {e}'))
    eric.clock.install()

    # 1. Eric crée la session
    eric.goto(f'{BASE}?{MOCK}')
    expect(eric.locator('.homecard')).to_have_count(2)  # accueil : rejoindre ou créer
    eric.screenshot(path=f'{OUT}/0-accueil.png')
    eric.click('[data-act=homecreate]')
    eric.fill('#f-pseudo', 'Eric')
    eric.fill('#f-code', 'test')
    eric.click('[data-act=create]')
    expect(eric.locator('#f-err')).to_have_text('Choisis une couleur.')
    eric.click('[data-act=color][data-v="#4EA8FF"]')
    eric.fill('#f-code', 'mauvais-code')
    eric.click('[data-act=create]')
    expect(eric.locator('#f-err')).to_have_text('Code incorrect. Demande-le à Rico.')
    expect(eric.locator('.join')).to_contain_text('Pas de code ? Demande-le à Rico.')
    eric.screenshot(path=f'{OUT}/0b-code-creation.png')
    eric.fill('#f-code', 'test')
    eric.click('[data-act=create]')
    expect(eric.locator('.sheet h2')).to_have_text('Session créée !')
    sid = re.search(r's=([a-z0-9]+)', eric.url).group(1)
    assert len(sid) == 12
    link = eric.locator('.linkbox').inner_text()
    assert f'?s={sid}' in link and 'mock' not in link
    expect(eric.locator('.sheet')).to_contain_text(f'Code de la session : {sid}')
    eric.screenshot(path=f'{OUT}/1-invite.png')
    eric.click('.sheet [data-act=close]')
    step('création de session + lien d\'invitation propre')

    # 2. Tom rejoint, la couleur d'Eric est grisée
    tom.goto(f'{BASE}?s={sid}&{MOCK}')
    expect(tom.locator('.join .sub').first).to_contain_text("Eric t'invite")
    expect(tom.locator('.join h1')).to_have_text('TML Thaïlande')
    expect(tom.locator('[data-v="#4EA8FF"]')).to_be_disabled()
    tom.fill('#f-pseudo', 'Tom')
    tom.click('[data-act=color][data-v="#FF6FB5"]')
    expect(tom.locator('#f-pseudo')).to_have_value('Tom')
    tom.screenshot(path=f'{OUT}/2-rejoindre.png')
    tom.click('[data-act=join]')
    expect(tom.locator('.sheet h2')).to_have_text("Mode d'emploi")  # le mode d'emploi s'ouvre au premier passage
    expect(tom.locator('.sheet .placebox')).to_have_count(11)
    tom.screenshot(path=f'{OUT}/2b-mode-emploi.png')
    tom.click('.sheet [data-act=close]')
    step('rejoindre + couleur déjà prise grisée + mode d\'emploi au premier passage')

    # 3. Positions visibles des deux côtés (après une synchro : rien n'arrive tout seul)
    expect(eric.locator('.ff-friend .lbl', has_text='Tom')).to_have_count(0)
    sync(eric, tom)
    expect(eric.locator('.ff-friend .lbl', has_text='Tom')).to_be_visible(timeout=10000)
    expect(tom.locator('.ff-friend .lbl', has_text='Eric')).to_be_visible(timeout=10000)
    expect(eric.locator('#top-meta')).to_contain_text('2 amis · 2 en ligne')
    expect(eric.locator('.ff-friend .lbl', has_text='Tom')).to_contain_text('15 %')
    step('positions partagées et affichées (+ batterie faible de Tom)')

    # 3b. Présence : Tom met l'appli en arrière-plan, puis revient
    hide = "Object.defineProperty(document, 'hidden', {configurable: true, get: () => %s}); document.dispatchEvent(new Event('visibilitychange'))"
    tom.evaluate(hide % 'true')
    sync(eric)
    expect(eric.locator('#top-meta')).to_contain_text('2 amis · 1 en ligne')
    expect(eric.locator('.ff-friend .lbl', has_text='Tom')).to_contain_text('hors ligne')
    eric.click('#top-meta')
    expect(eric.locator('.sheet .li', has_text='Tom')).to_contain_text("hors ligne · vu il y a")
    expect(eric.locator('.sheet .pres.on')).to_have_count(1)
    expect(eric.locator('.sheet .li', has_text='Tom')).to_contain_text('batterie 15 %')
    eric.screenshot(path=f'{OUT}/3c-presence.png')
    eric.click('.sheet [data-act=close]')
    tom.evaluate(hide % 'false')  # au retour, Tom se synchronise tout seul
    tom.wait_for_timeout(500)
    sync(eric)
    expect(eric.locator('#top-meta')).to_contain_text('2 amis · 2 en ligne')
    expect(eric.locator('.ff-friend .lbl', has_text='Tom')).not_to_contain_text('hors ligne')
    step('présence : hors ligne dès que l\'appli passe en arrière-plan, en ligne au retour')

    # 4. Eric pose un RDV dans 15 min, Tom est prévenu
    eric.click('.actions [data-act=newrdv]')
    expect(eric.locator('#banner')).to_be_visible()
    eric.click('[data-act=delay][data-v="15"]')
    eric.fill('#repere', 'Bar de gauche')
    eric.mouse.click(120, 330)  # déplace le pin sur la carte
    expect(eric.locator('#repere')).to_have_value('Bar de gauche')
    eric.screenshot(path=f'{OUT}/3-nouveau-rdv.png')
    eric.click('[data-act=saverdv]')
    expect(eric.locator('.tile').first).to_contain_text('Prochain')
    expect(eric.locator('.tile').first).to_contain_text('Bar de gauche')
    expect(eric.locator('.tile').first).to_contain_text('dans 15 min')
    sync(tom)
    expect(tom.locator('.toast', has_text='Eric propose un RDV')).to_be_visible()
    step('RDV posé, rangé en vert et notifié')

    # 5. Tom répond depuis la dalle
    tom.click('.tile >> nth=0')
    tom.click('[data-act=answer][data-v=go]')
    expect(tom.locator('.sheet .li')).to_have_count(2)
    tom.screenshot(path=f'{OUT}/4-reponse-rdv.png')
    tom.click('.sheet [data-act=close]')
    sync(eric)
    expect(eric.locator('.tile').first).to_contain_text('2 viennent')
    step('réponse au RDV visible chez Eric')

    # 6. Plus de 3 RDV : les 3 prochains en dalles, les autres dans la liste
    for d in ('60', '30', '45'):
        tom.click('.actions [data-act=newrdv]')
        tom.click(f'[data-act=delay][data-v="{d}"]')
        tom.click('[data-act=saverdv]')
    sync(eric)
    expect(eric.locator('.tile:not(.empty)')).to_have_count(3)
    labs = [eric.locator('.tile .lab').nth(i).inner_text() for i in range(3)]
    assert [l.lower() for l in labs] == ['prochain', 'ensuite', 'dernière chance'], labs
    lefts = [eric.locator('.tile .left').nth(i).inner_text() for i in range(3)]
    assert lefts == ['dans 15 min', 'dans 30 min', 'dans 45 min'], lefts
    expect(eric.locator('.more')).to_contain_text('+ 1 autre RDV plus tard')
    expect(eric.locator('.ff-pin')).to_have_count(4)
    eric.click('.more')
    expect(eric.locator('.sheet .li')).to_have_count(4)
    eric.screenshot(path=f'{OUT}/3b-tous-les-rdv.png')
    eric.locator('.sheet .li').nth(3).click()
    expect(eric.locator('.sheet')).to_contain_text('Plus tard')
    eric.click('.sheet [data-act=close]')
    step('plus de 3 RDV : les 3 prochains en vert/jaune/rouge, les suivants dans "voir tous les RDV"')

    # 7. Statut rapide
    tom.click('[data-act=status][data-v="J\'ai faim"]')
    sync(eric)
    expect(eric.locator('.toast', has_text="Tom : 🍔 J'ai faim")).to_be_visible()
    expect(eric.locator('.ff-friend .lbl', has_text='Tom')).to_contain_text('🍔')
    step('statut rapide transmis')

    # 7b. "Je rentre" : Eric répond "Je viens avec", Tom le voit
    tom.click('[data-act=status][data-v="Je rentre"]')
    expect(tom.locator('.sheet h2')).to_have_text('🏠 Tu rentres')
    tom.click('.sheet [data-act=close]')
    sync(eric)
    eric.locator('.toast', has_text='Tom : 🏠 Je rentre').get_by_text('Répondre').click()
    expect(eric.locator('.sheet h2')).to_have_text('🏠 Tom rentre')
    eric.click('[data-act=homereply][data-v=with]')
    sync(tom)
    expect(tom.locator('.toast', has_text='Eric vient avec toi !')).to_be_visible()
    expect(tom.locator('#homebanner .tban')).to_contain_text('1 vient avec · 0 reste')
    expect(eric.locator('#homebanner .tban')).to_contain_text('Tom rentre')
    eric.screenshot(path=f'{OUT}/7b-je-rentre.png')
    eric.click('.sheet [data-act=close]')
    tom.click('[data-act=status][data-v="Je rentre"]')  # finalement il reste
    sync(eric)
    expect(eric.locator('#homebanner .tban')).to_have_count(0)
    step('"Je rentre" : réponse "Je viens avec" vue par Tom, puis annulé')

    # 8. Où êtes-vous ?
    eric.click('[data-act=ping]')
    expect(tom.locator('.toast', has_text='Eric demande où vous êtes')).to_be_visible()
    step('demande "Où êtes-vous ?" reçue')

    # 8b. Lieux taxi / parking + "Set top ici"
    tom.click('[data-act=places]')
    tom.click('[data-act=saveplace][data-v=taxi]')
    expect(tom.locator('.sheet .placebox', has_text='Dépose taxi')).to_contain_text('Enregistré par moi')
    tom.click('.sheet [data-act=close]')
    expect(tom.locator('.actions')).to_be_visible()  # la mise en page normale revient
    expect(eric.locator('.ff-place', has_text='Dépose taxi')).to_be_visible()
    eric.click('[data-act=places]')
    box = eric.locator('.sheet .placebox', has_text='Dépose taxi')
    expect(box).to_contain_text('Enregistré par Tom')
    href = box.locator('a').get_attribute('href')
    assert 'destination=12.953' in href and 'travelmode=walking' in href, href
    expect(eric.locator('.sheet .placebox', has_text='Parking')).to_contain_text('Pas encore enregistré')
    eric.screenshot(path=f'{OUT}/8b-taxi-parking.png')
    eric.click('.sheet [data-act=close]')
    tom.click('[data-act=hot]')
    sync(eric)
    expect(eric.locator('.toast', has_text='🔥 Tom : le set est top ici !')).to_be_visible()
    expect(eric.locator('.ff-hot', has_text='Set top ici · Tom')).to_be_visible()
    eric.screenshot(path=f'{OUT}/8c-set-top.png')
    tom.click('[data-act=hot]')
    sync(eric)
    expect(eric.locator('.ff-hot')).to_have_count(0)
    step('dépose taxi partagée avec itinéraire + "Set top ici" annoncé et retiré')

    # 9. Tournée : bandeau "commande en cours", qui la prend, où on se retrouve
    tom.click('[data-act=status][data-v="Au bar"]')
    expect(tom.locator('.sheet h2')).to_have_text('Tournée de moi')
    tom.click('[data-act=drink][data-v="Grande bière"]')
    expect(tom.locator('.sheet')).to_contain_text('Ma boisson : Grande bière')
    # par défaut, on se retrouve au prochain RDV (le vert)
    expect(tom.locator('.sheet .li', has_text='RDV de')).to_contain_text('(prochain)')
    tom.locator('[data-act=meet]', has_text='RDV').nth(1).click()
    expect(tom.locator('.sheet .li', has_text='RDV de')).to_contain_text('(ensuite)')
    expect(eric.locator('#tbanner .tban')).to_contain_text('Tournée de Tom · 1 boisson')
    expect(eric.locator('#tbanner .tban')).to_contain_text('On se retrouve : RDV de')
    expect(eric.locator('#tbanner .tban')).to_contain_text('(ensuite)')
    eric.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")
    eric.click('#tbanner .tban')
    eric.click('[data-act=dcat][data-v="Alcools"]')
    eric.click('[data-act=spirit][data-v="Vodka"]')
    eric.screenshot(path=f'{OUT}/5c-choix-alcool.png', full_page=True)
    eric.click('[data-act=drink][data-v="Vodka + Red Bull"]')
    expect(eric.locator('.sheet')).to_contain_text('Ma boisson : Vodka + Red Bull')
    expect(eric.locator('[data-act=meet]')).to_have_count(0)  # seul Tom choisit le lieu
    expect(tom.locator('.sheet .li', has_text='Vodka + Red Bull')).to_be_visible()
    expect(tom.locator('.sheet')).to_contain_text('À commander : 1 Grande bière · 1 Vodka + Red Bull')
    eric.screenshot(path=f'{OUT}/5b-tournee-ami.png')
    tom.screenshot(path=f'{OUT}/5-tournee.png')
    tom.click('[data-act=ordered]')
    expect(eric.locator('.toast', has_text='Tom arrive avec la commande ! On se retrouve : RDV de')).to_be_visible()
    expect(eric.locator('.sheet h2')).to_have_text('Tom arrive avec la commande')
    eric.click('.sheet [data-act=close]')
    expect(eric.locator('#tbanner .tban.coming')).to_contain_text('Tom arrive avec 2 boissons')
    expect(tom.locator('#tbanner .tban.coming')).to_contain_text("J'arrive avec 2 boissons")
    eric.screenshot(path=f'{OUT}/6-commande-arrive.png')
    step('tournée : bandeau commande en cours, lieu de rendez-vous, "Commandé, j\'arrive"')

    # 10. SOS : les autres répondent "J'arrive" ou "Je ne sais pas venir"
    eric.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")
    eric.click('[data-act=status][data-v="SOS"]')
    eric.click('[data-act=helpok]')
    expect(eric.locator('.sheet h2')).to_have_text('Ton SOS est envoyé')
    expect(tom.locator('.toast.urgent', has_text="SOS de Eric")).to_be_visible()
    expect(tom.locator('.sheet h2')).to_have_text('SOS de Eric')
    tom.screenshot(path=f'{OUT}/9-sos-recu.png')
    tom.click('[data-act=sosreply][data-v=come]')
    expect(eric.locator('.toast', has_text='Tom arrive !')).to_be_visible()
    expect(eric.locator('.sheet .li', has_text='Tom')).to_contain_text("J'arrive")
    expect(eric.locator('#sosbanner .tban')).to_contain_text('1 arrive · 0 ne sait pas venir')
    eric.screenshot(path=f'{OUT}/10-sos-envoye.png')
    tom.click('[data-act=sosreply][data-v=cant]')
    expect(eric.locator('.toast', has_text='Tom ne sait pas venir')).to_be_visible()
    expect(eric.locator('#sosbanner .tban')).to_contain_text('0 arrive · 1 ne sait pas venir')
    tom.click('.sheet [data-act=close]')
    expect(tom.locator('#sosbanner .tban')).to_contain_text('SOS de Eric')
    eric.click('[data-act=sosend]')
    expect(tom.locator('.toast', has_text='Eric va bien : SOS terminé')).to_be_visible()
    expect(tom.locator('#sosbanner .tban')).to_have_count(0)
    step('SOS : réponses "J\'arrive" / "Je ne sais pas venir" vues par Eric, puis SOS terminé')

    # 10b. Un ami qui refuse la localisation : il est prévenu, et les autres le voient dans la liste
    cg = browser.new_context(**{**PHONE, 'permissions': []})
    gui = cg.new_page()
    gui.on('pageerror', lambda e: errors.append(f'gui: {e}'))
    gui.goto(f'{BASE}?s={sid}&{MOCK}')
    gui.fill('#f-pseudo', 'Guillaume')
    gui.click('[data-act=color][data-v="#FF9F43"]')
    gui.click('[data-act=join]')
    gui.click('.sheet [data-act=close]')
    expect(gui.locator('.toast.urgent', has_text='Ta position est bloquée')).to_be_visible(timeout=15000)
    expect(gui.locator('#net')).to_contain_text('Position refusée')
    gui.click('[data-act=status][data-v="Je suis plein"]')
    sync(eric)
    eric.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")
    eric.click('#top-meta')
    expect(eric.locator('.sheet .li', has_text='Guillaume')).to_contain_text('position jamais reçue')
    expect(eric.locator('.sheet .li', has_text='Guillaume')).to_contain_text('Je suis plein')
    expect(eric.locator('.sheet .li', has_text='Tom')).to_contain_text('en ligne')
    eric.screenshot(path=f'{OUT}/8-liste-amis.png')
    eric.click('.sheet [data-act=close]')
    step('position refusée : alerte chez l\'ami + visible dans la liste des amis')

    first_time = eric.locator('.tile .h').first.inner_text()
    # 11. RDV raté (appli pas regardée à l'heure) : il reste affiché « C'est l'heure » 5 min à partir du moment où on le voit,
    # puis disparaît et libère une place (on avance l'horloge d'Eric de 21 min puis de 6 min)
    eric.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")
    eric.clock.fast_forward('21:00')
    eric.wait_for_timeout(1500)
    expect(eric.locator('.tile').first).to_have_class(re.compile(r'\bnow\b'))
    expect(eric.locator('.tile .h').first).to_have_text(first_time)
    step('RDV raté : toujours affiché "C\'est l\'heure" à la réouverture')
    eric.clock.fast_forward('06:00')
    eric.wait_for_timeout(1500)
    expect(eric.locator('.more')).to_have_count(0, timeout=70000)
    expect(eric.locator('.tile:not(.empty)')).to_have_count(3)
    expect(eric.locator('.tile .lab').first).to_have_text(re.compile('prochain', re.I))
    expect(eric.locator('.tile .h').first).not_to_have_text(first_time)
    expect(eric.locator('#tbanner .tban')).to_have_count(0)  # la livraison n'est plus affichée après 15 min
    step('RDV dépassé annulé, les suivants remontent (le 4e entre dans les dalles)')

    eric.screenshot(path=f'{OUT}/7-ecran-principal.png')

    # 12. Gérer la session : seul le créateur (Eric) peut retirer un ami ou clôturer
    tom.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")
    tom.click('#top-meta')
    expect(tom.locator('[data-act=closesession]')).to_have_count(0)
    expect(tom.locator('[data-act=rmmember]')).to_have_count(0)
    tom.click('.sheet [data-act=close]')
    eric.evaluate("document.querySelectorAll('.toast').forEach(t => t.remove())")
    eric.click('#top-meta')
    eric.locator('.li-wrap', has_text='Guillaume').locator('[data-act=rmmember]').click()
    expect(eric.locator('.sheet h2')).to_have_text('Retirer Guillaume de la session ?')
    eric.click('[data-act=rmok]')
    expect(eric.locator('.sheet .li-wrap', has_text='Guillaume')).to_have_count(0)
    sync(gui, tom)
    expect(gui.locator('[data-act=join]')).to_be_visible(timeout=15000)  # Guillaume revient à l'écran pour rejoindre
    expect(tom.locator('.ff-friend .lbl', has_text='Guillaume')).to_have_count(0)
    eric.screenshot(path=f'{OUT}/12-gerer-session.png')
    eric.click('[data-act=closesession]')
    eric.click('[data-act=closeok]')
    expect(eric.locator('h1')).to_have_text('Session clôturée')
    expect(tom.locator('h1')).to_have_text('Session clôturée')
    expect(tom.locator('.sub').nth(1)).to_contain_text('Clôturée par Eric')
    expect(tom.locator('[data-act=reopen]')).to_have_count(0)
    tom.screenshot(path=f'{OUT}/13-session-cloturee.png')
    eric.click('[data-act=reopen]')
    expect(eric.locator('[data-act=ping]')).to_be_visible()
    expect(tom.locator('[data-act=ping]')).to_be_visible(timeout=15000)
    step('gestion : retirer un ami et clôturer la session (créateur seulement), puis rouvrir')
    assert not errors, errors
    step('aucune erreur JavaScript')
    browser.close()

print(f'\n{len(ok)} étapes réussies')
