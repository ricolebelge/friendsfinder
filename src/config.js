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

// Événements : chaque festival garde sa configuration pour les prochaines éditions.
// L'événement est choisi à la construction (VITE_EVENT), par défaut belgium.
// Toutes les heures affichées et saisies le sont à l'heure du festival (utcOffsetMin),
// même si un téléphone est resté à l'heure d'un autre pays.
export const EVENTS = {
  // Tomorrowland Thaïlande, Wisdom Valley, Pattaya (Plus Code 7P43X22C+V93), 11-13 décembre 2026.
  // Thaïlande : UTC+7 toute l'année. Zone hors ligne : environ 1,5 km autour du site.
  thailand: {
    sessionName: 'TML Thaïlande',
    utcOffsetMin: 7 * 60,
    venue: { lat: 12.95214, lng: 101.02092, zoom: 16 },
    offlineBbox: { south: 12.944, west: 101.012, north: 12.960, east: 101.030 }
  },
  // Tomorrowland Belgique (TML Summer), De Schorre à Boom, 16-18 et 23-25 juillet 2027.
  // Belgique en juillet = heure d'été, UTC+2. Zone hors ligne : de Boom et sa gare jusqu'à
  // Reet, Bosstraat, Terhagen et De Hoek (zone montrée par Eric).
  belgium: {
    sessionName: 'TML Summer',
    utcOffsetMin: 2 * 60,
    venue: { lat: 51.0885, lng: 4.3825, zoom: 16 },
    offlineBbox: { south: 51.074, west: 4.360, north: 51.106, east: 4.420 }
  }
};

// Versions publiées (voir .github/workflows/deploy.yml) :
//   /friendsfinder/summer/  TML Summer (belgium), branche main
//   /friendsfinder/thb/     Thaïlande (thailand), branche main
//   /friendsfinder/qa/      Dev/QA (belgium), branche dev
// VITE_LABEL s'affiche à côté du titre (ex. « QA ») ; VITE_STORAGE_NS sépare le
// stockage du téléphone entre versions (même domaine github.io pour toutes).
export const ACTIVE_EVENT = import.meta.env.VITE_EVENT || 'belgium';
export const EVENT = EVENTS[ACTIVE_EVENT];
if (!EVENT) throw new Error(`Événement inconnu : ${ACTIVE_EVENT} (attendu : ${Object.keys(EVENTS).join(', ')})`);
export const VERSION_LABEL = import.meta.env.VITE_LABEL || '';
export const STORAGE_NS = import.meta.env.VITE_STORAGE_NS || '';

export const FESTIVAL_UTC_OFFSET_MIN = EVENT.utcOffsetMin;
export const VENUE = EVENT.venue;
export const OFFLINE_BBOX = EVENT.offlineBbox;
export const OFFLINE_ZOOMS = [15, 16, 17];

export const RULES = {
  shownRdv: 3, // 3 dalles affichées : les 3 prochains RDV
  maxRdv: 12, // nombre maximum de RDV à venir
  rdvDelays: [15, 30, 45, 60], // minutes
  rdvGraceMin: 5, // un RDV reste affiché "C'est l'heure" 5 min (à partir du moment où on le voit) puis disparaît
  rdvKeepMin: 120, // un RDV passé est gardé 2 h pour ceux qui ouvrent l'appli en retard, puis supprimé
  statusTtlMin: 45, // un statut s'efface après 45 min
  tourneeTtlMin: 15, // une tournée se ferme seule après 15 min
  pingTtlMin: 10, // une demande "Où êtes-vous ?" est valable 10 min
  // Position et présence ne partent qu'à la demande (bouton Synchro, ouverture de l'appli) : économie de batterie.
  onlineWindowMs: 15 * 60 * 1000, // sans synchro depuis 15 min, l'ami passe hors ligne
  sessionIdleMs: 24 * 60 * 60 * 1000 // une session sans aucune activité depuis 24 h est terminée
};

