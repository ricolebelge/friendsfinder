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

// Festival : Tomorrowland Belgique 2027, De Schorre à Boom, 16-18 et 23-25 juillet 2027.
// (Avant : Tomorrowland Thaïlande, Wisdom Valley, 12.95214 / 101.02092, UTC+7.)
// Heure du festival : Belgique en juillet = heure d'été, UTC+2.
// Toutes les heures affichées et saisies le sont à l'heure du festival, même si un
// téléphone est resté à l'heure d'un autre pays.
export const FESTIVAL_UTC_OFFSET_MIN = 2 * 60;

// Centre du domaine De Schorre (scène principale).
export const VENUE = { lat: 51.0885, lng: 4.3825, zoom: 16 };

// Zone préchargée pour l'usage hors réseau : De Schorre et les alentours
// jusqu'à Reet, Bosstraat, Terhagen et De Hoek (zone montrée par Eric), plus Boom et sa gare.
export const OFFLINE_BBOX = { south: 51.074, west: 4.360, north: 51.106, east: 4.420 };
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

