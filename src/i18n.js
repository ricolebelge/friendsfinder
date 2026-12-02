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
  invite_aria: 'Inviter des amis', lang_aria: 'Langue', now_label: 'Maintenant', banner_pin: 'Touche la carte pour placer le pin', center_aria: 'Me centrer sur la carte',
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
  ping_sent: "Demande envoyée : les positions arrivent dès que chacun ouvre l'appli",
  max_rdv: "Déjà {n} RDV prévus : attends qu'un RDV soit passé ou supprime-en un", max_rdv_short: 'Déjà {n} RDV prévus', rdv_set: 'RDV posé à {h}',
  no_pos_hot: "Position inconnue : impossible d'indiquer où tu es", hot_sent: 'Tout le monde sait que le set est top ici !',
  no_pos_place: 'Position inconnue : active la localisation pour enregistrer ce lieu', place_saved: '{p} : enregistré à ta position',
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
  new_rdv_title: 'Nouveau RDV', new_rdv_note: 'Le pin blanc est placé sur ta position : touche la carte pour le déplacer.',
  rdv_at_pre: 'RDV à ', rdv_at_post: ', rangé automatiquement par horaire.', landmark: 'Repère (facultatif)', landmark_ph: 'Ex. : bar à gauche de la grande scène', confirm_rdv: 'Valider le RDV',
  rdv_at_title: 'RDV à {h}', no_landmark: 'Pas de repère', proposed_by: 'proposé par {n}',
  ans_go: "J'y serai", ans_late: 'En retard', ans_no: 'Je passe', nobody_answered: "Personne n'a encore répondu.",
  tour_title: 'Tournée', no_tour: 'Pas de tournée en cours.', open_tour: 'Je vais au bar : ouvrir une tournée', to_order: 'À commander :', nobody_ordered: "Personne n'a encore commandé.",
  meet_title: 'On se retrouve', meet_rdv_chip: 'RDV {h}', tour_open_note: 'Commande en cours · se ferme seule dans {m} min',
  ordered_btn: "Commandé, j'arrive avec la commande", cancel_tour: 'Annuler la tournée', coming_title_me: "J'arrive avec la commande", coming_title: '{n} arrive avec la commande', ordered_at: 'Commandé à {h}',
  lang_title: 'Langue', online_now: 'en ligne', offline_short: 'hors ligne', offline_seen: 'hors ligne · vu il y a {a}', pos_ago: 'position : il y a {a}',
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
  invite_aria: 'Invite friends', lang_aria: 'Language', now_label: 'Now', banner_pin: 'Tap the map to place the pin', center_aria: 'Centre the map on me',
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
  ping_sent: 'Request sent: locations arrive as soon as each person opens the app',
  max_rdv: 'Already {n} meetups planned: wait for one to pass or delete one', max_rdv_short: 'Already {n} meetups planned', rdv_set: 'Meetup set for {h}',
  no_pos_hot: "Location unknown: can't show where you are", hot_sent: 'Everyone knows the set is great here!',
  no_pos_place: 'Location unknown: turn on location to save this place', place_saved: '{p}: saved at your location',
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
  new_rdv_title: 'New meetup', new_rdv_note: 'The white pin is on your location: tap the map to move it.',
  rdv_at_pre: 'Meetup at ', rdv_at_post: ', sorted by time automatically.', landmark: 'Landmark (optional)', landmark_ph: 'e.g. bar left of the main stage', confirm_rdv: 'Confirm meetup',
  rdv_at_title: 'Meetup at {h}', no_landmark: 'No landmark', proposed_by: 'suggested by {n}',
  ans_go: "I'll be there", ans_late: 'Running late', ans_no: 'Skip', nobody_answered: 'Nobody has answered yet.',
  tour_title: 'Round', no_tour: 'No round in progress.', open_tour: "I'm going to the bar: start a round", to_order: 'To order:', nobody_ordered: 'Nobody has ordered yet.',
  meet_title: 'Meet at', meet_rdv_chip: 'Meetup {h}', tour_open_note: 'Order in progress · closes automatically in {m} min',
  ordered_btn: "Ordered, I'm coming with the drinks", cancel_tour: 'Cancel the round', coming_title_me: "I'm coming with the order", coming_title: '{n} is coming with the order', ordered_at: 'Ordered at {h}',
  lang_title: 'Language', online_now: 'online', offline_short: 'offline', offline_seen: 'offline · seen {a} ago', pos_ago: 'location: {a} ago',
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
  invite_aria: 'Invitar amigos', lang_aria: 'Idioma', now_label: 'Ahora', banner_pin: 'Toca el mapa para colocar el pin', center_aria: 'Centrar el mapa en mí',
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
  ping_sent: 'Petición enviada: las ubicaciones llegan cuando cada uno abre la app',
  max_rdv: 'Ya hay {n} quedadas: espera a que pase una o elimina una', max_rdv_short: 'Ya hay {n} quedadas', rdv_set: 'Quedada creada a las {h}',
  no_pos_hot: 'Ubicación desconocida: no se puede indicar dónde estás', hot_sent: '¡Todos saben que el set está brutal aquí!',
  no_pos_place: 'Ubicación desconocida: activa la ubicación para guardar este lugar', place_saved: '{p}: guardado en tu ubicación',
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
  new_rdv_title: 'Nueva quedada', new_rdv_note: 'El pin blanco está en tu ubicación: toca el mapa para moverlo.',
  rdv_at_pre: 'Quedada a las ', rdv_at_post: ', ordenada por hora automáticamente.', landmark: 'Referencia (opcional)', landmark_ph: 'p. ej. barra a la izquierda del escenario principal', confirm_rdv: 'Confirmar quedada',
  rdv_at_title: 'Quedada a las {h}', no_landmark: 'Sin referencia', proposed_by: 'propuesta por {n}',
  ans_go: 'Allí estaré', ans_late: 'Llego tarde', ans_no: 'Paso', nobody_answered: 'Nadie ha respondido aún.',
  tour_title: 'Ronda', no_tour: 'No hay ronda en curso.', open_tour: 'Voy a la barra: abrir una ronda', to_order: 'Para pedir:', nobody_ordered: 'Nadie ha pedido aún.',
  meet_title: 'Nos vemos en', meet_rdv_chip: 'Quedada {h}', tour_open_note: 'Pedido en curso · se cierra solo en {m} min',
  ordered_btn: 'Pedido hecho, voy con las bebidas', cancel_tour: 'Cancelar la ronda', coming_title_me: 'Voy con el pedido', coming_title: '{n} llega con el pedido', ordered_at: 'Pedido a las {h}',
  lang_title: 'Idioma', online_now: 'en línea', offline_short: 'desconectado', offline_seen: 'desconectado · visto hace {a}', pos_ago: 'ubicación: hace {a}',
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
  en: [['Petite bière', 'Small beer'], ['Grande bière', 'Large beer'], ['Eau pétillante', 'Sparkling water'], ['Eau plate', 'Still water'], ['Rhum', 'Rum'], [' sec', ' neat']],
  es: [['Petite bière', 'Cerveza pequeña'], ['Grande bière', 'Cerveza grande'], ['Eau pétillante', 'Agua con gas'], ['Eau plate', 'Agua sin gas'], ['Rhum', 'Ron'], [' sec', ' solo']]
};
export function trDrink(d) {
  if (!d) return d;
  let out = d;
  for (const [a, b] of DRINK_WORDS[LANG] || []) out = out.split(a).join(b);
  return out;
}
