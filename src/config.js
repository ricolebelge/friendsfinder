// Configuration Firebase du projet "friendsfinder".
// Ces valeurs ne sont pas secrètes : elles identifient le projet, la sécurité
// est assurée par les règles Firestore (voir firestore.rules).
export const firebaseConfig = {
  apiKey: 'AIzaSyA1rhZ_IKqIf5CJoAXggFdjvHI6tMtCbjo',
  authDomain: 'friendsfinder-b431f.firebaseapp.com',
  projectId: 'friendsfinder-b431f',
  storageBucket: 'friendsfinder-b431f.firebasestorage.app',
  messagingSenderId: '864749067830',
  appId: '1:864749067830:web:2ff9e9fb15920395e64297'
};

// Centre du site du festival : Wisdom Valley, Pattaya (Plus Code 7P43X22C+V93).
// Heure du festival : Thaïlande, UTC+7 toute l'année (pas d'heure d'été).
// Toutes les heures affichées et saisies le sont à l'heure du festival, même si un
// téléphone est resté à l'heure de Belgique.
export const FESTIVAL_UTC_OFFSET_MIN = 7 * 60;

export const VENUE = { lat: 12.95214, lng: 101.02092, zoom: 16 };

// Zone préchargée pour l'usage hors réseau (environ 1,5 km autour du site).
export const OFFLINE_BBOX = { south: 12.944, west: 101.012, north: 12.960, east: 101.030 };
export const OFFLINE_ZOOMS = [15, 16, 17];

export const RULES = {
  shownRdv: 3, // 3 dalles affichées : les 3 prochains RDV
  maxRdv: 12, // nombre maximum de RDV à venir
  rdvDelays: [15, 30, 45, 60], // minutes
  rdvGraceMin: 5, // un RDV reste affiché "C'est l'heure" 5 min puis disparaît
  sendMinIntervalMs: 2 * 60 * 1000, // au plus un envoi toutes les 2 min en mouvement
  sendMinDistanceM: 30, // et seulement si on a bougé d'au moins 30 m
  heartbeatMs: 5 * 60 * 1000, // sinon un rafraîchissement toutes les 5 min si l'appli est ouverte
  statusTtlMin: 45, // un statut s'efface après 45 min
  tourneeTtlMin: 15, // une tournée se ferme seule après 15 min
  pingTtlMin: 10, // une demande "Où êtes-vous ?" est valable 10 min
  presenceMs: 2 * 60 * 1000, // l'appli ouverte signale sa présence toutes les 2 min
  onlineWindowMs: 5 * 60 * 1000, // sans signal depuis 5 min, l'ami passe hors ligne
  sessionIdleMs: 24 * 60 * 60 * 1000 // une session sans aucune activité depuis 24 h est terminée
};

