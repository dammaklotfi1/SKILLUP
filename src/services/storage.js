// Service de persistance locale (localStorage)
// localStorage ne stocke que des chaînes de caractères :
//  - on convertit en JSON avec JSON.stringify() pour écrire
//  - on reconvertit avec JSON.parse() pour lire

export const STORAGE_KEYS = {
  FAVORITES: "skillup_favorites",
  TASKS: "skillup_tasks",
  PROFILE: "skillup_profile",
  SIDEBAR: "skillup_sidebar_collapsed",
};

// Lit une valeur. Si la clé n'existe pas ou si le JSON est corrompu,
// on renvoie la valeur par défaut au lieu de faire planter l'application.
export function loadFromStorage(key, defaultValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : defaultValue;
  } catch {
    return defaultValue;
  }
}

// Écrit une valeur (tableau, objet...) sous forme de texte JSON.
export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage plein ou désactivé (navigation privée) : on ignore sans bloquer l'interface.
  }
}
