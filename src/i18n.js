// Traductions de l'interface : français (référence), anglais, espagnol.
// Une valeur peut être un texte avec des {variables} ou une fonction (pour les pluriels).

const s = (n) => (n > 1 ? 's' : '');

const fr = {
  close: 'Fermer', cancel: 'Annuler', see: 'Voir', see_map: 'Voir sur la carte', reply: 'Répondre', me: 'Moi', me_lc: 'moi', delete: 'Supprimer',
  time_now: "C'est l'heure !", in_lt1: "dans moins d'1 min", in_min: 'dans {m} min', in_h: 'dans {h} h {m}', now_short: 'maintenant', lt1: "moins d'1 min",
  create_sub: "Crée la session de ton groupe, puis partage le lien d'invitation.", session_name: 'Nom de la session', your_nick: 'Ton pseudo', ex: 'Ex. : {n}',
  your_color: 'Ta pastille de couleur', create_btn: 'Créer la session', invites_you: "{n} t'invite dans la session", invitation: 'Invitation à la session',
  n_connected: (n) => `${n} ami${s(n)} déjà connecté${s(n)}`,
  privacy_note: "Ta position n'est partagée qu'avec cette session, et seulement quand l'appli est ouverte.", join_btn: 'Rejoindre',
  err_name: 'Donne un nom à la session.', err_nick: 'Choisis un pseudo.', err_color: 'Choisis une couleur.',
  t_hot: '{n} : le set est top ici !', t_rdv: '{n} propose un RDV à {h}', t_ping: '{n} demande où vous êtes : ta position est envoyée',
  t_sos: 'SOS de {n} !', t_sos_end: '{n} va bien : SOS terminé', t_sos_come: '{n} arrive !', t_sos_cant: '{n} ne sait pas venir',
  t_bar: '{n} va au bar', my_drink: 'Ma boisson', t_tour_cancel: '{n} a annulé la tournée', t_tour_coming: '{n} arrive avec la commande ! On se retrouve : {m}',
  invite_aria: 'Inviter des amis', lang_aria: 'Langue', now_label: 'Maintenant', banner_pin: 'Touche la carte pour placer le pin', center_aria: 'Me centrer sur la carte', sync_aria: 'Synchro : envoyer ma position et voir celles des amis',
  where_btn: 'Où êtes-vous ?', new_rdv_btn: '+ Poser un RDV', tile_empty: 'Poser un RDV',
  top_meta: (n, on) => `${n} ami${s(n)} · ${on} en ligne`,
  rank0: 'Prochain', rank1: 'Ensuite', rank2: 'Dernière chance', later: 'Plus tard', pin_n: 'Pin {n}',
  coming_n: (n) => `${n} vien${n > 1 ? 'nent' : 't'}`, late_n: '{n} en retard',
  more_rdv: (n) => `+ ${n} autre${s(n)} RDV plus tard · voir tous les RDV`,
  hot_btn: 'Set top ici', taxi_btn: 'Taxi / Parking',
  offline: 'Hors réseau : les envois partiront au retour du réseau', online_ready: 'En ligne · carte hors ligne prête', online: 'En ligne',
  hot_marker: 'Set top ici · {n} · {a}', place_taxi: 'Dépose taxi', place_parking: 'Parking',
  geo_unavailable: 'Position indisponible sur ce téléphone',
  geo_blocked: "Ta position est bloquée : tes amis ne te voient pas sur la carte. Autorise la localisation pour ce site dans ton navigateur (icône à gauche de l'adresse) et dans les réglages du téléphone, puis recharge la page.",
  geo_denied: 'Position refusée : touche ici pour réessayer', geo_searching: 'Recherche de la position...',
  sos_ended_me: 'SOS terminé, tout le monde est prévenu', ordered_me: 'Bien joué, tout le monde est prévenu',
  go_btn: '🧭 Me guider', go_group_btn: '🧭 Me guider vers le groupe', go_to: 'Vers {n}', go_group_short: 'le groupe', go_group: (n) => `le groupe (${n} ami${s(n)})`,
  go_pos_age: "Position d'il y a {a}", go_fixed: 'Point fixe sur la carte', go_eta: "≈ {m} min à pied · à vol d'oiseau",
  go_hint: 'Tiens le téléphone à plat devant toi et avance dans le sens de la flèche.', go_hint_nocompass: 'Pas de boussole : la flèche suit la carte (nord en haut). Suis la ligne sur la carte.',
  go_live: 'Positions mises à jour toutes seules pendant le guidage.', go_arrived: 'Tu y es ! Regarde autour de toi 👀', go_stop: 'Arrêter le guidage',
  go_wait_me: 'En attente de ta position…', go_no_target: "Pas encore de position pour {n} : demande-lui d'ouvrir l'appli.", go_no_group: "Personne n'a encore envoyé sa position.",
  go_banner: 'Le groupe est à {d}', go_banner_sub: (n) => `${n} ami${s(n)} ensemble · touche pour être guidé`, go_banner_btn: 'Me guider', go_hide: 'Masquer',
  t_seek: '{n} te cherche : ta position est envoyée', t_seek_group: '{n} cherche le groupe : ta position est envoyée', go_rdv: 'RDV de {h}', go_sos: 'SOS de {n}',
  ping_sent: "Demande envoyée : touche ↻ dans un instant pour voir les positions",
  max_rdv: "Déjà {n} RDV prévus : attends qu'un RDV soit passé ou supprime-en un", max_rdv_short: 'Déjà {n} RDV prévus', rdv_set: 'RDV posé à {h}',
  no_pos_hot: "Position inconnue : impossible d'indiquer où tu es", hot_sent: 'Tout le monde sait que le set est top ici !',
  no_pos_place: 'Position inconnue : active la localisation pour enregistrer ce lieu', place_saved: '{p} : enregistré, visible par tout le groupe',
  sos_counts: (c, k) => `${c} arrive${c > 1 ? 'nt' : ''} · ${k} ne ${k > 1 ? 'savent' : 'sait'} pas venir`,
  sos_mine_banner: 'Ton SOS est en cours', sos_from: 'SOS de {n}',
  meet_rdv: 'RDV de {h} ({r})', meet_me: 'Là où je suis', meet_at: 'Là où est {n}',
  tour_of_me: 'Tournée de moi', tour_of: 'Tournée de {n}', drinks_n: (n) => `${n} boisson${s(n)}`,
  coming_me: "J'arrive avec {d}", coming_x: '{n} arrive avec {d}', meet_label: 'On se retrouve : {m}',
  cat_beers: 'Bières', cat_softs: 'Softs', cat_spirits: 'Alcools', spirit_q: '{s} : sec ou avec quel soft ?', neat: 'Sec', change_spirit: "Changer d'alcool",
  my_drink_is: 'Ma boisson : {d}', none: 'aucune', remove: 'Retirer',
  share_text: 'Rejoins-nous sur Friendsfinder', copied: 'Lien copié', copy_fail: 'Copie impossible : sélectionne le lien à la main',
  invite_title_first: 'Session créée !', invite_title: 'Inviter des amis',
  invite_note: "Envoie ce lien à tes amis (WhatsApp, SMS...). Ils choisissent un pseudo et une couleur, et c'est parti.",
  share: 'Partager', copy: 'Copier',
  home_tip: "Astuce : ajoute l'appli à l'écran d'accueil (menu Partager puis « Sur l'écran d'accueil » sur iPhone) pour l'ouvrir en un tap.",
  members_title: 'Les amis', pos_sent: 'position envoyée', pos_waiting: 'position en attente', seen_now: "vu à l'instant", seen_ago: 'vu il y a {a}', never_pos: 'position jamais reçue',
  never_pos_note: "« Position jamais reçue » : la personne doit autoriser la localisation pour ce site (navigateur et réglages du téléphone), puis rouvrir l'appli.",
  not_saved: 'Pas encore enregistré.', save_here: 'Enregistrer ma position ici', saved_by: 'Enregistré par {n} à {h}', walk_there: 'Y aller à pied', replace_pos: 'Remplacer par ma position',
  places_note: "Enregistre l'endroit où le taxi vous a déposés ou où est garée la voiture, pour tout le groupe. « Y aller à pied » ouvre l'itinéraire dans Google Maps.",
  all_rdv: 'Tous les RDV', no_rdv: 'Aucun RDV prévu.',
  sos_sent_title: 'Ton SOS est envoyé', sos_sent_note: 'Envoyé il y a {a} avec ta position. Tes amis répondent ici.', waiting_replies: 'En attente des réponses...',
  im_ok: 'Je vais bien, arrêter le SOS', sos_from_note: "Il y a {a} · réponds pour qu'il sache qui vient.", im_coming: "J'arrive", cant_come: 'Je ne sais pas venir', cant_come_short: 'Ne sait pas venir',
  sos_q: 'Lancer un SOS ?', sos_q_note: 'Tout le groupe reçoit une alerte avec ta position.', send_sos: 'Envoyer le SOS',
  rdv_exact: 'Ou à une heure précise', tomorrow_at: '{h} (demain)', in_days_at: '{h} (dans {n} jours)',
  new_rdv_title: 'Nouveau RDV', new_rdv_note: 'Le pin blanc est placé sur ta position : touche la carte pour le déplacer.',
  rdv_at_pre: 'RDV à ', rdv_at_post: ', rangé automatiquement par horaire.', landmark: 'Repère (facultatif)', landmark_ph: 'Ex. : bar à gauche de la grande scène', confirm_rdv: 'Valider le RDV',
  rdv_at_title: 'RDV à {h}', no_landmark: 'Pas de repère', proposed_by: 'proposé par {n}',
  ans_go: "J'y serai", ans_late: 'En retard', ans_no: 'Je passe', nobody_answered: "Personne n'a encore répondu.",
  tour_title: 'Tournée', no_tour: 'Pas de tournée en cours.', open_tour: 'Je vais au bar : ouvrir une tournée', to_order: 'À commander :', nobody_ordered: "Personne n'a encore commandé.",
  meet_title: 'On se retrouve', meet_rdv_chip: 'RDV {h}', tour_open_note: 'Commande en cours · se ferme seule dans {m} min',
  ordered_btn: "Commandé, j'arrive avec la commande", cancel_tour: 'Annuler la tournée', coming_title_me: "J'arrive avec la commande", coming_title: '{n} arrive avec la commande', ordered_at: 'Commandé à {h}',
  lang_title: 'Langue', home_title_x: '{n} rentre', home_me_title: 'Tu rentres', home_with: 'Je viens avec', home_stay: 'Je reste',
  home_counts: (w, st) => `${w} vien${w > 1 ? 'nent' : 't'} avec · ${st} reste${st > 1 ? 'nt' : ''}`,
  home_note: 'Il y a {a} · dis-lui si tu pars avec.', home_me_note: 'Tes amis te disent s\'ils partent avec toi.', home_cancel: 'Finalement je reste',
  home_reply_with: '🏠 {n} vient avec toi !', home_reply_stay: '{n} reste', create_code: 'Code de création', ask_rico: 'Pas de code ? Demande-le à Rico.', err_code: 'Code incorrect. Demande-le à Rico.', back: 'Retour', home_sub: 'Retrouve tes amis en festival : carte, RDV, tournées et SOS.', home_join: 'Rejoindre une session', home_join_sub: "Un ami t'a envoyé un lien ou un code", home_create: 'Créer une session', home_create_sub: 'Code nécessaire : demande-le à Rico', join_note: 'Colle le lien reçu de tes amis (WhatsApp, SMS...) ou tape le code de la session.', link_ph: 'Lien ou code', link_label: "Lien d'invitation ou code", code_label: 'Code de la session :', close_session: 'Clôturer la session', close_q: 'Clôturer la session ?', close_note: 'Tout le monde voit que la session est terminée : plus de positions, RDV ni alertes. Tu pourras la rouvrir.', closed_title: 'Session clôturée', closed_note: 'Clôturée par {n} ({d}).', remove_member: 'Retirer', rm_q: 'Retirer {n} de la session ?', rm_note: "Il disparaît de la carte et de la liste. S'il rouvre l'appli, il pourra rejoindre à nouveau.", places_pin_note: 'Le pin blanc est sur ta position : touche la carte pour le déplacer, puis enregistre.', save_pin: 'Enregistrer au pin', replace_pin: 'Déplacer au pin', bat_label: 'batterie {p} %', charging: 'en charge', claim_title: 'Tu étais déjà dans la session ?', claim_note: 'Nouveau téléphone ou autre navigateur : touche ton nom pour reprendre ta place.', claim_btn: "C'est moi", paste_title: "Déjà invité ? Colle le lien d'invitation", paste_err: "Ce n'est pas un lien d'invitation Friendsfinder.", ended_title: 'Session terminée', ended_note: 'Aucune activité depuis plus de 24 h (dernière : {d}).', new_session: 'Créer une nouvelle session', reopen: 'Rouvrir cette session', change_session: 'Changer de session', recent_sessions: 'Mes sessions récentes', guide_title: "Mode d'emploi", guide_link: 'Comment ça marche ?', guide_aria: "Mode d'emploi", got_it: "C'est parti !", online_now: 'en ligne', offline_short: 'hors ligne', offline_seen: 'hors ligne · vu il y a {a}', pos_ago: 'position : il y a {a}',
  'st:Je suis plein': 'Je suis plein', "st:J'ai faim": "J'ai faim", 'st:Fatigué': 'Fatigué', 'st:Au bar': 'Au bar', 'st:Toilettes': 'Toilettes', 'st:Batterie faible': 'Batterie faible', 'st:Je rentre': 'Je rentre', 'st:SOS': 'SOS'
};

const en = {
  close: 'Close', cancel: 'Cancel', see: 'View', see_map: 'Show on map', reply: 'Reply', me: 'Me', me_lc: 'me', delete: 'Delete',
  time_now: "It's time!", in_lt1: 'in under 1 min', in_min: 'in {m} min', in_h: 'in {h} h {m}', now_short: 'now', lt1: 'under 1 min',
  create_sub: "Create your group's session, then share the invite link.", session_name: 'Session name', your_nick: 'Your nickname', ex: 'e.g. {n}',
  your_color: 'Your colour dot', create_btn: 'Create session', invites_you: '{n} invites you to the session', invitation: 'Session invitation',
  n_connected: (n) => `${n} friend${s(n)} already connected`,
  privacy_note: 'Your location is only shared with this session, and only while the app is open.', join_btn: 'Join',
  err_name: 'Give the session a name.', err_nick: 'Pick a nickname.', err_color: 'Pick a colour.',
  t_hot: '{n}: the set is awesome here!', t_rdv: '{n} suggests a meetup at {h}', t_ping: '{n} asks where everyone is: your location was sent',
  t_sos: 'SOS from {n}!', t_sos_end: "{n} is OK: SOS ended", t_sos_come: '{n} is coming!', t_sos_cant: "{n} can't come",
  t_bar: '{n} is going to the bar', my_drink: 'My drink', t_tour_cancel: '{n} cancelled the round', t_tour_coming: '{n} is coming with the order! Meet at: {m}',
  invite_aria: 'Invite friends', lang_aria: 'Language', now_label: 'Now', banner_pin: 'Tap the map to place the pin', center_aria: 'Centre the map on me', sync_aria: 'Sync: send my location and see my friends',
  where_btn: 'Where are you?', new_rdv_btn: '+ Set a meetup', tile_empty: 'Set a meetup',
  top_meta: (n, on) => `${n} friend${s(n)} · ${on} online`,
  rank0: 'Next', rank1: 'Then', rank2: 'Last chance', later: 'Later', pin_n: 'Pin {n}',
  coming_n: (n) => `${n} coming`, late_n: '{n} late',
  more_rdv: (n) => `+ ${n} more later · see all meetups`,
  hot_btn: 'Great set here', taxi_btn: 'Taxi / Parking',
  offline: 'Offline: updates will be sent when the network is back', online_ready: 'Online · offline map ready', online: 'Online',
  hot_marker: 'Great set here · {n} · {a}', place_taxi: 'Taxi drop-off', place_parking: 'Car park',
  geo_unavailable: 'Location not available on this phone',
  geo_blocked: "Your location is blocked: your friends can't see you on the map. Allow location for this site in your browser (icon left of the address) and in your phone settings, then reload the page.",
  geo_denied: 'Location denied: tap here to retry', geo_searching: 'Finding your location...',
  sos_ended_me: 'SOS ended, everyone has been told', ordered_me: 'Nice one, everyone has been told',
  go_btn: '🧭 Guide me', go_group_btn: '🧭 Guide me to the group', go_to: 'To {n}', go_group_short: 'the group', go_group: (n) => `the group (${n} friend${s(n)})`,
  go_pos_age: 'Location from {a} ago', go_fixed: 'Fixed spot on the map', go_eta: '≈ {m} min walk · as the crow flies',
  go_hint: 'Hold the phone flat in front of you and walk where the arrow points.', go_hint_nocompass: 'No compass: the arrow follows the map (north up). Follow the line on the map.',
  go_live: 'Locations update on their own while guiding.', go_arrived: "You're there! Look around 👀", go_stop: 'Stop guiding',
  go_wait_me: 'Waiting for your location…', go_no_target: 'No location yet for {n}: ask them to open the app.', go_no_group: 'Nobody has sent their location yet.',
  go_banner: 'The group is {d} away', go_banner_sub: (n) => `${n} friend${s(n)} together · tap to be guided`, go_banner_btn: 'Guide me', go_hide: 'Hide',
  t_seek: '{n} is looking for you: your location was sent', t_seek_group: '{n} is looking for the group: your location was sent', go_rdv: '{h} meetup', go_sos: "{n}'s SOS",
  ping_sent: 'Request sent: tap ↻ in a moment to see the locations',
  max_rdv: 'Already {n} meetups planned: wait for one to pass or delete one', max_rdv_short: 'Already {n} meetups planned', rdv_set: 'Meetup set for {h}',
  no_pos_hot: "Location unknown: can't show where you are", hot_sent: 'Everyone knows the set is great here!',
  no_pos_place: 'Location unknown: turn on location to save this place', place_saved: '{p}: saved, visible to the whole group',
  sos_counts: (c, k) => `${c} coming · ${k} can't come`,
  sos_mine_banner: 'Your SOS is active', sos_from: 'SOS from {n}',
  meet_rdv: 'Meetup at {h} ({r})', meet_me: 'Where I am', meet_at: 'Where {n} is',
  tour_of_me: 'My round', tour_of: "{n}'s round", drinks_n: (n) => `${n} drink${s(n)}`,
  coming_me: "I'm coming with {d}", coming_x: '{n} is coming with {d}', meet_label: 'Meet at: {m}',
  cat_beers: 'Beers', cat_softs: 'Soft drinks', cat_spirits: 'Spirits', spirit_q: '{s}: neat or with which mixer?', neat: 'Neat', change_spirit: 'Change spirit',
  my_drink_is: 'My drink: {d}', none: 'none', remove: 'Remove',
  share_text: 'Join us on Friendsfinder', copied: 'Link copied', copy_fail: "Couldn't copy: select the link manually",
  invite_title_first: 'Session created!', invite_title: 'Invite friends',
  invite_note: 'Send this link to your friends (WhatsApp, SMS...). They pick a nickname and a colour, and off you go.',
  share: 'Share', copy: 'Copy',
  home_tip: 'Tip: add the app to your home screen (Share menu, then "Add to Home Screen" on iPhone) to open it in one tap.',
  members_title: 'Friends', pos_sent: 'location sent', pos_waiting: 'waiting for location', seen_now: 'seen just now', seen_ago: 'seen {a} ago', never_pos: 'location never received',
  never_pos_note: '"Location never received": the person must allow location for this site (browser and phone settings), then reopen the app.',
  not_saved: 'Not saved yet.', save_here: 'Save my location here', saved_by: 'Saved by {n} at {h}', walk_there: 'Walk there', replace_pos: 'Replace with my location',
  places_note: 'Save where the taxi dropped you off or where the car is parked, for the whole group. "Walk there" opens directions in Google Maps.',
  all_rdv: 'All meetups', no_rdv: 'No meetups planned.',
  sos_sent_title: 'Your SOS has been sent', sos_sent_note: 'Sent {a} ago with your location. Your friends answer here.', waiting_replies: 'Waiting for replies...',
  im_ok: "I'm OK, stop the SOS", sos_from_note: "{a} ago · reply so they know who's coming.", im_coming: "I'm coming", cant_come: "I can't come", cant_come_short: "Can't come",
  sos_q: 'Send an SOS?', sos_q_note: 'The whole group gets an alert with your location.', send_sos: 'Send SOS',
  rdv_exact: 'Or at a set time', tomorrow_at: '{h} (tomorrow)', in_days_at: '{h} (in {n} days)',
  new_rdv_title: 'New meetup', new_rdv_note: 'The white pin is on your location: tap the map to move it.',
  rdv_at_pre: 'Meetup at ', rdv_at_post: ', sorted by time automatically.', landmark: 'Landmark (optional)', landmark_ph: 'e.g. bar left of the main stage', confirm_rdv: 'Confirm meetup',
  rdv_at_title: 'Meetup at {h}', no_landmark: 'No landmark', proposed_by: 'suggested by {n}',
  ans_go: "I'll be there", ans_late: 'Running late', ans_no: 'Skip', nobody_answered: 'Nobody has answered yet.',
  tour_title: 'Round', no_tour: 'No round in progress.', open_tour: "I'm going to the bar: start a round", to_order: 'To order:', nobody_ordered: 'Nobody has ordered yet.',
  meet_title: 'Meet at', meet_rdv_chip: 'Meetup {h}', tour_open_note: 'Order in progress · closes automatically in {m} min',
  ordered_btn: "Ordered, I'm coming with the drinks", cancel_tour: 'Cancel the round', coming_title_me: "I'm coming with the order", coming_title: '{n} is coming with the order', ordered_at: 'Ordered at {h}',
  lang_title: 'Language', home_title_x: '{n} is heading home', home_me_title: "You're heading home", home_with: "I'm coming along", home_stay: "I'm staying",
  home_counts: (w, st) => `${w} coming along · ${st} staying`,
  home_note: "{a} ago · let them know if you're leaving too.", home_me_note: "Your friends tell you if they're leaving with you.", home_cancel: "Actually, I'm staying",
  home_reply_with: '🏠 {n} is coming with you!', home_reply_stay: '{n} is staying', create_code: 'Creation code', ask_rico: 'No code? Ask Rico.', err_code: 'Wrong code. Ask Rico for it.', back: 'Back', home_sub: 'Find your friends at the festival: map, meetups, rounds and SOS.', home_join: 'Join a session', home_join_sub: 'A friend sent you a link or a code', home_create: 'Create a session', home_create_sub: 'Code needed: ask Rico', join_note: 'Paste the link your friends sent you (WhatsApp, SMS...) or type the session code.', link_ph: 'Link or code', link_label: 'Invite link or code', code_label: 'Session code:', close_session: 'Close the session', close_q: 'Close the session?', close_note: 'Everyone sees that the session has ended: no more locations, meetups or alerts. You can reopen it.', closed_title: 'Session closed', closed_note: 'Closed by {n} ({d}).', remove_member: 'Remove', rm_q: 'Remove {n} from the session?', rm_note: 'They disappear from the map and the list. If they reopen the app, they can join again.', places_pin_note: 'The white pin is on your location: tap the map to move it, then save.', save_pin: 'Save at the pin', replace_pin: 'Move to the pin', bat_label: 'battery {p}%', charging: 'charging', claim_title: 'Already in the session?', claim_note: 'New phone or another browser: tap your name to take your place back.', claim_btn: "That's me", paste_title: 'Already invited? Paste the invite link', paste_err: "That's not a Friendsfinder invite link.", ended_title: 'Session ended', ended_note: 'No activity for more than 24 h (last: {d}).', new_session: 'Create a new session', reopen: 'Reopen this session', change_session: 'Switch session', recent_sessions: 'My recent sessions', guide_title: 'How it works', guide_link: 'How does it work?', guide_aria: 'How it works', got_it: "Let's go!", online_now: 'online', offline_short: 'offline', offline_seen: 'offline · seen {a} ago', pos_ago: 'location: {a} ago',
  'st:Je suis plein': "I'm wasted", "st:J'ai faim": "I'm hungry", 'st:Fatigué': 'Tired', 'st:Au bar': 'At the bar', 'st:Toilettes': 'Toilets', 'st:Batterie faible': 'Low battery', 'st:Je rentre': 'Heading home', 'st:SOS': 'SOS'
};

const es = {
  close: 'Cerrar', cancel: 'Cancelar', see: 'Ver', see_map: 'Ver en el mapa', reply: 'Responder', me: 'Yo', me_lc: 'mí', delete: 'Eliminar',
  time_now: '¡Es la hora!', in_lt1: 'en menos de 1 min', in_min: 'en {m} min', in_h: 'en {h} h {m}', now_short: 'ahora', lt1: 'menos de 1 min',
  create_sub: 'Crea la sesión de tu grupo y comparte el enlace de invitación.', session_name: 'Nombre de la sesión', your_nick: 'Tu apodo', ex: 'p. ej. {n}',
  your_color: 'Tu color', create_btn: 'Crear sesión', invites_you: '{n} te invita a la sesión', invitation: 'Invitación a la sesión',
  n_connected: (n) => `${n} amigo${s(n)} ya conectado${s(n)}`,
  privacy_note: 'Tu ubicación solo se comparte con esta sesión y solo cuando la app está abierta.', join_btn: 'Unirse',
  err_name: 'Ponle un nombre a la sesión.', err_nick: 'Elige un apodo.', err_color: 'Elige un color.',
  t_hot: '{n}: ¡el set está brutal aquí!', t_rdv: '{n} propone una quedada a las {h}', t_ping: '{n} pregunta dónde estáis: se ha enviado tu ubicación',
  t_sos: '¡SOS de {n}!', t_sos_end: '{n} está bien: SOS terminado', t_sos_come: '¡{n} va para allá!', t_sos_cant: '{n} no puede ir',
  t_bar: '{n} va a la barra', my_drink: 'Mi bebida', t_tour_cancel: '{n} canceló la ronda', t_tour_coming: '¡{n} llega con el pedido! Nos vemos en: {m}',
  invite_aria: 'Invitar amigos', lang_aria: 'Idioma', now_label: 'Ahora', banner_pin: 'Toca el mapa para colocar el pin', center_aria: 'Centrar el mapa en mí', sync_aria: 'Sincronizar: enviar mi ubicación y ver la de mis amigos',
  where_btn: '¿Dónde estáis?', new_rdv_btn: '+ Crear quedada', tile_empty: 'Crear quedada',
  top_meta: (n, on) => `${n} amigo${s(n)} · ${on} en línea`,
  rank0: 'Próxima', rank1: 'Después', rank2: 'Última oportunidad', later: 'Más tarde', pin_n: 'Pin {n}',
  coming_n: (n) => `${n} ${n > 1 ? 'vienen' : 'viene'}`, late_n: '{n} con retraso',
  more_rdv: (n) => `+ ${n} más tarde · ver todas las quedadas`,
  hot_btn: 'Set brutal aquí', taxi_btn: 'Taxi / Parking',
  offline: 'Sin red: se enviará cuando vuelva la red', online_ready: 'En línea · mapa sin conexión listo', online: 'En línea',
  hot_marker: 'Set brutal aquí · {n} · {a}', place_taxi: 'Bajada del taxi', place_parking: 'Parking',
  geo_unavailable: 'Ubicación no disponible en este teléfono',
  geo_blocked: 'Tu ubicación está bloqueada: tus amigos no te ven en el mapa. Permite la ubicación para este sitio en tu navegador (icono a la izquierda de la dirección) y en los ajustes del teléfono, y recarga la página.',
  geo_denied: 'Ubicación denegada: toca aquí para reintentar', geo_searching: 'Buscando tu ubicación...',
  sos_ended_me: 'SOS terminado, todos avisados', ordered_me: '¡Bien! Todos avisados',
  go_btn: '🧭 Guíame', go_group_btn: '🧭 Guíame hasta el grupo', go_to: 'Hacia {n}', go_group_short: 'el grupo', go_group: (n) => `el grupo (${n} amigo${s(n)})`,
  go_pos_age: 'Ubicación de hace {a}', go_fixed: 'Punto fijo en el mapa', go_eta: '≈ {m} min a pie · en línea recta',
  go_hint: 'Sujeta el móvil en horizontal delante de ti y camina hacia donde apunta la flecha.', go_hint_nocompass: 'Sin brújula: la flecha sigue el mapa (norte arriba). Sigue la línea del mapa.',
  go_live: 'Las ubicaciones se actualizan solas durante el guiado.', go_arrived: '¡Ya estás! Mira a tu alrededor 👀', go_stop: 'Parar el guiado',
  go_wait_me: 'Esperando tu ubicación…', go_no_target: 'Aún no hay ubicación de {n}: pídele que abra la app.', go_no_group: 'Nadie ha enviado su ubicación todavía.',
  go_banner: 'El grupo está a {d}', go_banner_sub: (n) => `${n} amigo${s(n)} juntos · toca para que te guíe`, go_banner_btn: 'Guíame', go_hide: 'Ocultar',
  t_seek: '{n} te está buscando: se ha enviado tu ubicación', t_seek_group: '{n} busca al grupo: se ha enviado tu ubicación', go_rdv: 'Quedada de las {h}', go_sos: 'SOS de {n}',
  ping_sent: 'Petición enviada: toca ↻ en un momento para ver las ubicaciones',
  max_rdv: 'Ya hay {n} quedadas: espera a que pase una o elimina una', max_rdv_short: 'Ya hay {n} quedadas', rdv_set: 'Quedada creada a las {h}',
  no_pos_hot: 'Ubicación desconocida: no se puede indicar dónde estás', hot_sent: '¡Todos saben que el set está brutal aquí!',
  no_pos_place: 'Ubicación desconocida: activa la ubicación para guardar este lugar', place_saved: '{p}: guardado, visible para todo el grupo',
  sos_counts: (c, k) => `${c} ${c > 1 ? 'vienen' : 'viene'} · ${k} no ${k > 1 ? 'pueden' : 'puede'} ir`,
  sos_mine_banner: 'Tu SOS está activo', sos_from: 'SOS de {n}',
  meet_rdv: 'Quedada de las {h} ({r})', meet_me: 'Donde estoy', meet_at: 'Donde está {n}',
  tour_of_me: 'Mi ronda', tour_of: 'Ronda de {n}', drinks_n: (n) => `${n} bebida${s(n)}`,
  coming_me: 'Voy con {d}', coming_x: '{n} llega con {d}', meet_label: 'Nos vemos en: {m}',
  cat_beers: 'Cervezas', cat_softs: 'Refrescos', cat_spirits: 'Licores', spirit_q: '{s}: ¿solo o con qué refresco?', neat: 'Solo', change_spirit: 'Cambiar licor',
  my_drink_is: 'Mi bebida: {d}', none: 'ninguna', remove: 'Quitar',
  share_text: 'Únete a nosotros en Friendsfinder', copied: 'Enlace copiado', copy_fail: 'No se pudo copiar: selecciona el enlace a mano',
  invite_title_first: '¡Sesión creada!', invite_title: 'Invitar amigos',
  invite_note: 'Envía este enlace a tus amigos (WhatsApp, SMS...). Eligen un apodo y un color, ¡y listo!',
  share: 'Compartir', copy: 'Copiar',
  home_tip: 'Consejo: añade la app a la pantalla de inicio (menú Compartir y luego «Añadir a pantalla de inicio» en iPhone) para abrirla con un toque.',
  members_title: 'Amigos', pos_sent: 'ubicación enviada', pos_waiting: 'esperando ubicación', seen_now: 'visto ahora mismo', seen_ago: 'visto hace {a}', never_pos: 'ubicación nunca recibida',
  never_pos_note: '«Ubicación nunca recibida»: la persona debe permitir la ubicación para este sitio (navegador y ajustes del teléfono) y volver a abrir la app.',
  not_saved: 'Aún no guardado.', save_here: 'Guardar mi ubicación aquí', saved_by: 'Guardado por {n} a las {h}', walk_there: 'Ir a pie', replace_pos: 'Reemplazar por mi ubicación',
  places_note: 'Guarda dónde os dejó el taxi o dónde está aparcado el coche, para todo el grupo. «Ir a pie» abre la ruta en Google Maps.',
  all_rdv: 'Todas las quedadas', no_rdv: 'No hay quedadas.',
  sos_sent_title: 'Tu SOS se ha enviado', sos_sent_note: 'Enviado hace {a} con tu ubicación. Tus amigos responden aquí.', waiting_replies: 'Esperando respuestas...',
  im_ok: 'Estoy bien, parar el SOS', sos_from_note: 'Hace {a} · responde para que sepa quién va.', im_coming: 'Voy', cant_come: 'No puedo ir', cant_come_short: 'No puede ir',
  sos_q: '¿Enviar un SOS?', sos_q_note: 'Todo el grupo recibe una alerta con tu ubicación.', send_sos: 'Enviar SOS',
  rdv_exact: 'O a una hora exacta', tomorrow_at: '{h} (mañana)', in_days_at: '{h} (dentro de {n} días)',
  new_rdv_title: 'Nueva quedada', new_rdv_note: 'El pin blanco está en tu ubicación: toca el mapa para moverlo.',
  rdv_at_pre: 'Quedada a las ', rdv_at_post: ', ordenada por hora automáticamente.', landmark: 'Referencia (opcional)', landmark_ph: 'p. ej. barra a la izquierda del escenario principal', confirm_rdv: 'Confirmar quedada',
  rdv_at_title: 'Quedada a las {h}', no_landmark: 'Sin referencia', proposed_by: 'propuesta por {n}',
  ans_go: 'Allí estaré', ans_late: 'Llego tarde', ans_no: 'Paso', nobody_answered: 'Nadie ha respondido aún.',
  tour_title: 'Ronda', no_tour: 'No hay ronda en curso.', open_tour: 'Voy a la barra: abrir una ronda', to_order: 'Para pedir:', nobody_ordered: 'Nadie ha pedido aún.',
  meet_title: 'Nos vemos en', meet_rdv_chip: 'Quedada {h}', tour_open_note: 'Pedido en curso · se cierra solo en {m} min',
  ordered_btn: 'Pedido hecho, voy con las bebidas', cancel_tour: 'Cancelar la ronda', coming_title_me: 'Voy con el pedido', coming_title: '{n} llega con el pedido', ordered_at: 'Pedido a las {h}',
  lang_title: 'Idioma', home_title_x: '{n} se va a casa', home_me_title: 'Te vas a casa', home_with: 'Me voy contigo', home_stay: 'Me quedo',
  home_counts: (w, st) => `${w} ${w > 1 ? 'van' : 'va'} contigo · ${st} se ${st > 1 ? 'quedan' : 'queda'}`,
  home_note: 'Hace {a} · dile si te vas con él.', home_me_note: 'Tus amigos te dicen si se van contigo.', home_cancel: 'Al final me quedo',
  home_reply_with: '🏠 ¡{n} se va contigo!', home_reply_stay: '{n} se queda', create_code: 'Código de creación', ask_rico: '¿Sin código? Pídeselo a Rico.', err_code: 'Código incorrecto. Pídeselo a Rico.', back: 'Volver', home_sub: 'Encuentra a tus amigos en el festival: mapa, quedadas, rondas y SOS.', home_join: 'Unirse a una sesión', home_join_sub: 'Un amigo te ha enviado un enlace o un código', home_create: 'Crear una sesión', home_create_sub: 'Se necesita un código: pídeselo a Rico', join_note: 'Pega el enlace que te enviaron tus amigos (WhatsApp, SMS...) o escribe el código de la sesión.', link_ph: 'Enlace o código', link_label: 'Enlace de invitación o código', code_label: 'Código de la sesión:', close_session: 'Cerrar la sesión', close_q: '¿Cerrar la sesión?', close_note: 'Todos ven que la sesión ha terminado: sin ubicaciones, quedadas ni alertas. Podrás reabrirla.', closed_title: 'Sesión cerrada', closed_note: 'Cerrada por {n} ({d}).', remove_member: 'Quitar', rm_q: '¿Quitar a {n} de la sesión?', rm_note: 'Desaparece del mapa y de la lista. Si vuelve a abrir la app, podrá unirse de nuevo.', places_pin_note: 'El pin blanco está en tu ubicación: toca el mapa para moverlo y guarda.', save_pin: 'Guardar en el pin', replace_pin: 'Mover al pin', bat_label: 'batería {p} %', charging: 'cargando', claim_title: '¿Ya estabas en la sesión?', claim_note: 'Nuevo teléfono u otro navegador: toca tu nombre para recuperar tu sitio.', claim_btn: 'Soy yo', paste_title: '¿Ya invitado? Pega el enlace de invitación', paste_err: 'No es un enlace de invitación de Friendsfinder.', ended_title: 'Sesión terminada', ended_note: 'Sin actividad desde hace más de 24 h (última: {d}).', new_session: 'Crear una sesión nueva', reopen: 'Reabrir esta sesión', change_session: 'Cambiar de sesión', recent_sessions: 'Mis sesiones recientes', guide_title: 'Cómo funciona', guide_link: '¿Cómo funciona?', guide_aria: 'Cómo funciona', got_it: '¡Vamos!', online_now: 'en línea', offline_short: 'desconectado', offline_seen: 'desconectado · visto hace {a}', pos_ago: 'ubicación: hace {a}',
  'st:Je suis plein': 'Voy pedo', "st:J'ai faim": 'Tengo hambre', 'st:Fatigué': 'Cansado', 'st:Au bar': 'En la barra', 'st:Toilettes': 'Baño', 'st:Batterie faible': 'Batería baja', 'st:Je rentre': 'Me voy a casa', 'st:SOS': 'SOS'
};

const DICTS = { fr, en, es };
export const LANGS = [['fr', '🇫🇷', 'Français'], ['en', '🇬🇧', 'English'], ['es', '🇪🇸', 'Español']];

function detect() {
  try {
    const saved = JSON.parse(localStorage.getItem('ff:lang'));
    if (saved && DICTS[saved]) return saved;
  } catch { /* stockage indisponible */ }
  const nav = (navigator.language || 'fr').toLowerCase();
  if (nav.startsWith('fr')) return 'fr';
  if (nav.startsWith('es')) return 'es';
  return 'en';
}

export let LANG = detect();
document.documentElement.lang = LANG;

export function setLang(l) {
  try { localStorage.setItem('ff:lang', JSON.stringify(l)); } catch { /* stockage indisponible */ }
}

export function tr(key, ...args) {
  const v = (DICTS[LANG] && DICTS[LANG][key]) ?? fr[key] ?? key;
  if (typeof v === 'function') return v(...args);
  const vars = args[0] || {};
  return String(v).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

// Les statuts et les boissons sont enregistrés en français : on les traduit à l'affichage.
export const trStatus = (st) => (st ? tr('st:' + st) : '');
const DRINK_WORDS = {
  en: [['Coca Zéro', 'Coca Zero'], ['Petite bière', 'Small beer'], ['Grande bière', 'Large beer'], ['Eau pétillante', 'Sparkling water'], ['Eau plate', 'Still water'], ['Rhum', 'Rum'], [' sec', ' neat']],
  es: [['Coca Zéro', 'Coca Zero'], ['Petite bière', 'Cerveza pequeña'], ['Grande bière', 'Cerveza grande'], ['Eau pétillante', 'Agua con gas'], ['Eau plate', 'Agua sin gas'], ['Rhum', 'Ron'], [' sec', ' solo']]
};
export function trDrink(d) {
  if (!d) return d;
  let out = d;
  for (const [a, b] of DRINK_WORDS[LANG] || []) out = out.split(a).join(b);
  return out;
}

// Mode d'emploi : [titre, texte] par section.
const GUIDES = {
  fr: [
    ['Bienvenue !', "Friendsfinder aide votre groupe à se retrouver au festival : où sont les amis, où et quand on se rejoint, qui va au bar, et de l'aide en cas de souci."],
    ["Installer l'appli", "Ouvre le lien d'invitation dans Safari (iPhone) ou Chrome (Android), pas dans WhatsApp. Ajoute-la ensuite à l'écran d'accueil : iPhone, bouton Partager puis « Sur l'écran d'accueil » ; Android, menu ⋮ puis « Ajouter à l'écran d'accueil ». Accepte la localisation, sinon tes amis ne te voient pas."],
    ['La carte', "Chaque ami est une pastille de couleur avec l'âge de sa position. Grisé = hors ligne (appli fermée). Pour économiser la batterie, rien ne se met à jour tout seul : touche ↻ (Synchro) pour envoyer ta position et voir celles des amis, avec l'âge de la dernière synchro. L'appli se synchronise aussi à chaque ouverture. Le bouton en bas à droite recentre la carte sur toi. Touche « X amis · Y en ligne » en haut pour la liste des amis."],
    ['Où êtes-vous ?', "Demande à tout le groupe d'envoyer sa position : ceux qui ont l'appli ouverte l'envoient tout de suite, les autres dès qu'ils l'ouvrent. Touche ↻ ensuite pour voir les positions."],
    ['🧭 Me guider', "Tu ne trouves pas le groupe ? Touche le bandeau « Le groupe est à … », la pastille d'un ami sur la carte, ou 🧭 dans la liste des amis, un RDV ou un SOS. Une flèche te montre la direction et la distance, et une ligne relie ta position à la cible. Pendant le guidage, ta position et celle des amis se mettent à jour toutes seules ; touche « Arrêter le guidage » une fois arrivé."],
    ['Les RDV', "« + Poser un RDV » : le pin est placé sur ta position (touche la carte pour le déplacer), choisis dans 15, 30, 45 min, 1 h ou une heure précise (heure de Thaïlande) et ajoute un repère. Les 3 prochains RDV s'affichent en haut : vert = le prochain, jaune = ensuite, rouge = dernière chance. Touche une dalle pour répondre J'y serai, En retard ou Je passe. Un RDV passé disparaît tout seul."],
    ['Les statuts', "Un tap sur 🤮 Je suis plein, 🍔 J'ai faim, 😴 Fatigué, 🚻 Toilettes, 🪫 Batterie faible ou 🏠 Je rentre prévient tout le monde (appui long pour voir le nom). Re-touche pour l'enlever ; il s'efface seul après 45 min."],
    ['🔥 Set top ici', "Tu kiffes le set ? Touche 🔥 : tes amis sont prévenus et voient l'endroit sur la carte pendant 30 min."],
    ['🍺 La tournée', "Touche 🍺 (Au bar) : une tournée s'ouvre. Chacun choisit sa boisson (bières, softs, alcools sec ou avec un soft), toi tu vois le récap à commander et tu choisis où vous vous retrouvez. Une fois commandé, touche « Commandé, j'arrive avec la commande » : tout le monde est prévenu."],
    ['🚕 Taxi / Parking', "Touche 🚕 et enregistre l'endroit où le taxi vous a déposés ou où est la voiture. Tout le groupe le voit sur la carte, et « Y aller à pied » ouvre l'itinéraire Google Maps pour la fin de soirée."],
    ['🆘 SOS', "En cas de problème, touche 🆘 puis confirme : tout le groupe reçoit une alerte avec ta position. Chacun répond « J'arrive » ou « Je ne sais pas venir », et tu vois qui vient. Touche « Je vais bien, arrêter le SOS » quand c'est réglé."],
    ['Bon à savoir', "Les alertes (SOS, Où êtes-vous ?, tournée) arrivent en direct mais seulement appli ouverte ; les RDV, statuts et positions arrivent à la synchro (↻ ou ouverture de l'appli) : jette un œil régulièrement. Un RDV raté reste affiché quand tu rouvres l'appli. Ta position n'est partagée qu'avec ta session et seulement appli ouverte. La carte du festival marche même sans réseau, et tout ce que tu envoies part dès que le réseau revient. Le drapeau en haut change la langue."]
  ],
  en: [
    ['Welcome!', 'Friendsfinder helps your group find each other at the festival: where your friends are, where and when to meet, who is going to the bar, and help if something goes wrong.'],
    ['Install the app', 'Open the invite link in Safari (iPhone) or Chrome (Android), not inside WhatsApp. Then add it to your home screen: iPhone, Share button then "Add to Home Screen"; Android, ⋮ menu then "Add to Home screen". Allow location, otherwise your friends can\'t see you.'],
    ['The map', 'Each friend is a coloured dot showing how old their location is. Greyed out = offline (app closed). To save battery, nothing updates on its own: tap ↻ (Sync) to send your location and see where your friends are, with the age of the last sync. The app also syncs every time you open it. The button at the bottom right centres the map on you. Tap "X friends · Y online" at the top for the friends list.'],
    ['Where are you?', 'Asks the whole group to send their location: those with the app open send it right away, the others as soon as they open it. Then tap ↻ to see the locations.'],
    ['🧭 Guide me', "Can't find the group? Tap the \"The group is … away\" banner, a friend's dot on the map, or 🧭 in the friends list, a meetup or an SOS. An arrow shows you the direction and distance, and a line joins you to the target. While guiding, your location and your friends' update on their own; tap \"Stop guiding\" once you're there."],
    ['Meetups', '"+ Set a meetup": the pin is placed on your location (tap the map to move it), pick 15, 30, 45 min, 1 h or a set time (Thailand time) and add a landmark. The next 3 meetups show at the top: green = next, yellow = then, red = last chance. Tap a tile to answer I\'ll be there, Running late or Skip. Past meetups disappear on their own.'],
    ['Statuses', 'One tap on 🤮 I\'m wasted, 🍔 I\'m hungry, 😴 Tired, 🚻 Toilets, 🪫 Low battery or 🏠 Heading home tells everyone (long press to see the name). Tap again to remove it; it clears itself after 45 min.'],
    ['🔥 Great set here', 'Loving the set? Tap 🔥: your friends get a heads-up and see the spot on the map for 30 min.'],
    ['🍺 The round', 'Tap 🍺 (At the bar) to start a round. Everyone picks a drink (beers, soft drinks, spirits neat or with a mixer), you see the order summary and choose where to meet. Once ordered, tap "Ordered, I\'m coming with the drinks": everyone is told.'],
    ['🚕 Taxi / Parking', 'Tap 🚕 and save where the taxi dropped you off or where the car is. The whole group sees it on the map, and "Walk there" opens Google Maps directions for the end of the night.'],
    ['🆘 SOS', 'If something is wrong, tap 🆘 and confirm: the whole group gets an alert with your location. Everyone answers "I\'m coming" or "I can\'t come", and you see who is on the way. Tap "I\'m OK, stop the SOS" when it\'s sorted.'],
    ['Good to know', 'Alerts (SOS, Where are you?, rounds) arrive live but only while the app is open; meetups, statuses and locations arrive when you sync (↻ or opening the app): check it regularly. A meetup you missed still shows when you reopen the app. Your location is only shared with your session and only while the app is open. The festival map works without network, and anything you send goes out as soon as the network is back. The flag at the top changes the language.']
  ],
  es: [
    ['¡Bienvenido!', 'Friendsfinder ayuda a tu grupo a encontrarse en el festival: dónde están tus amigos, dónde y cuándo quedar, quién va a la barra, y ayuda si algo va mal.'],
    ['Instalar la app', 'Abre el enlace de invitación en Safari (iPhone) o Chrome (Android), no dentro de WhatsApp. Luego añádela a la pantalla de inicio: iPhone, botón Compartir y «Añadir a pantalla de inicio»; Android, menú ⋮ y «Añadir a pantalla de inicio». Acepta la ubicación, si no tus amigos no te ven.'],
    ['El mapa', 'Cada amigo es un punto de color con la antigüedad de su ubicación. En gris = desconectado (app cerrada). Para ahorrar batería, nada se actualiza solo: toca ↻ (Sincronizar) para enviar tu ubicación y ver la de tus amigos, con la antigüedad de la última sincronización. La app también se sincroniza cada vez que la abres. El botón de abajo a la derecha centra el mapa en ti. Toca «X amigos · Y en línea» arriba para ver la lista de amigos.'],
    ['¿Dónde estáis?', 'Pide a todo el grupo que envíe su ubicación: quien tenga la app abierta la envía enseguida, los demás en cuanto la abran. Después toca ↻ para ver las ubicaciones.'],
    ['🧭 Guíame', '¿No encuentras al grupo? Toca el aviso «El grupo está a …», el punto de un amigo en el mapa, o 🧭 en la lista de amigos, una quedada o un SOS. Una flecha te indica la dirección y la distancia, y una línea te une al objetivo. Durante el guiado, tu ubicación y la de tus amigos se actualizan solas; toca «Parar el guiado» al llegar.'],
    ['Las quedadas', '«+ Crear quedada»: el pin se coloca en tu ubicación (toca el mapa para moverlo), elige 15, 30, 45 min, 1 h o una hora exacta (hora de Tailandia) y añade una referencia. Las 3 próximas quedadas aparecen arriba: verde = la próxima, amarillo = después, rojo = última oportunidad. Toca una para responder Allí estaré, Llego tarde o Paso. Las quedadas pasadas desaparecen solas.'],
    ['Los estados', 'Un toque en 🤮 Voy pedo, 🍔 Tengo hambre, 😴 Cansado, 🚻 Baño, 🪫 Batería baja o 🏠 Me voy a casa avisa a todos (pulsación larga para ver el nombre). Vuelve a tocar para quitarlo; se borra solo a los 45 min.'],
    ['🔥 Set brutal aquí', '¿Te encanta el set? Toca 🔥: tus amigos reciben el aviso y ven el sitio en el mapa durante 30 min.'],
    ['🍺 La ronda', 'Toca 🍺 (En la barra) para abrir una ronda. Cada uno elige su bebida (cervezas, refrescos, licores solos o con refresco), tú ves el resumen del pedido y eliges dónde os veis. Cuando hayas pedido, toca «Pedido hecho, voy con las bebidas»: todos reciben el aviso.'],
    ['🚕 Taxi / Parking', 'Toca 🚕 y guarda dónde os dejó el taxi o dónde está el coche. Todo el grupo lo ve en el mapa, e «Ir a pie» abre la ruta en Google Maps para el final de la noche.'],
    ['🆘 SOS', 'Si algo va mal, toca 🆘 y confirma: todo el grupo recibe una alerta con tu ubicación. Cada uno responde «Voy» o «No puedo ir», y ves quién va. Toca «Estoy bien, parar el SOS» cuando esté resuelto.'],
    ['Bueno saber', 'Las alertas (SOS, ¿Dónde estáis?, rondas) llegan al momento pero solo con la app abierta; las quedadas, estados y ubicaciones llegan al sincronizar (↻ o al abrir la app): mírala de vez en cuando. Una quedada que te perdiste sigue visible al volver a abrir la app. Tu ubicación solo se comparte con tu sesión y solo con la app abierta. El mapa del festival funciona sin red, y lo que envíes sale en cuanto vuelve la red. La bandera de arriba cambia el idioma.']
  ]
};
export const guide = () => GUIDES[LANG] || GUIDES.fr;
