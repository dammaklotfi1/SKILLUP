import axios from "axios";

// Service d'accès à l'API publique Open Library (https://openlibrary.org/developers/api)
// Tous les appels réseau du Module 1 sont regroupés ici : les pages ne connaissent pas les URL.

const api = axios.create({
  baseURL: "https://openlibrary.org",
  timeout: 15000, // au-delà de 15 s on considère que le service ne répond pas
});

export const PAGE_SIZE = 24;

// Domaines proposés dans le filtre catégoriel.
// value = sujet Open Library envoyé à l'API, label = texte affiché à l'étudiant.
export const CATEGORIES = [
  { value: "", label: "Tous les domaines" },
  { value: "programming", label: "Programmation" },
  { value: "web development", label: "Développement Web" },
  { value: "javascript", label: "JavaScript" },
  { value: "databases", label: "Bases de données" },
  { value: "artificial intelligence", label: "Intelligence Artificielle" },
  { value: "computer networks", label: "Réseaux" },
  { value: "mathematics", label: "Mathématiques" },
];

// Tris réellement supportés par l'API (paramètre "sort" de /search.json).
export const SORTS = [
  { value: "", label: "Pertinence" },
  { value: "new", label: "Plus récents" },
  { value: "old", label: "Plus anciens" },
  { value: "title", label: "Titre (A → Z)" },
];

export function getCategoryLabel(value) {
  const found = CATEGORIES.find((c) => c.value === value);
  return found ? found.label : value;
}

// URL de la couverture d'un livre (taille S, M ou L). null si pas de couverture.
// default=false : si l'image n'existe pas, le serveur renvoie une erreur 404 (gérée par onError)
// au lieu d'une image vide.
export function getCoverUrl(coverId, size = "M") {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg?default=false` : null;
}

// Transforme un résultat brut de l'API en objet "ressource" simple et stable.
// "/works/OL45883W" -> id "OL45883W"
function toResource(doc, category) {
  return {
    id: doc.key.replace("/works/", ""),
    title: doc.title,
    author: doc.author_name ? doc.author_name.join(", ") : "Auteur inconnu",
    year: doc.first_publish_year || null,
    editions: doc.edition_count || null,
    coverId: doc.cover_i || null,
    category: category
      ? getCategoryLabel(category)
      : doc.subject && doc.subject.length > 0
        ? doc.subject[0]
        : "Général",
  };
}

// Recherche de ressources par mot-clé, domaine et tri, page par page.
// Renvoie { items, total } : total = nombre de résultats annoncé par l'API (numFound).
// signal : permet d'annuler la requête si l'utilisateur relance une recherche (voir Resources.jsx).
export async function searchResources({ keyword, category, sort, page = 1 }, signal) {
  const params = {
    fields: "key,title,author_name,first_publish_year,cover_i,subject,edition_count",
    limit: PAGE_SIZE,
    page,
  };
  if (keyword) params.q = keyword;
  if (category) params.subject = category;
  if (sort) params.sort = sort;
  // L'API exige au moins un critère : on propose un mot-clé par défaut.
  if (!keyword && !category) params.q = "programming";

  const response = await api.get("/search.json", { params, signal });
  // Axios convertit automatiquement le JSON : response.data est déjà un objet JS.
  return {
    items: response.data.docs.map((doc) => toResource(doc, category)),
    total: response.data.numFound,
  };
}

// Nombre réel de ressources disponibles dans le catalogue par défaut (affiché sur l'Accueil).
export async function getCatalogCount(signal) {
  const response = await api.get("/search.json", {
    params: { q: "programming", fields: "key", limit: 1 },
    signal,
  });
  return response.data.numFound;
}

// Détails complets d'une ressource (route /ressources/:id).
export async function getResourceDetails(id) {
  const { data: work } = await api.get(`/works/${id}.json`);

  // Les auteurs ne sont fournis que sous forme de clés : on récupère leurs noms en parallèle.
  const authorKeys = (work.authors || []).map((a) => a.author.key);
  const authorResponses = await Promise.all(
    authorKeys.map((key) => api.get(`${key}.json`).catch(() => null))
  );
  const authors = authorResponses
    .filter((res) => res !== null)
    .map((res) => res.data.name);

  // La description peut être une chaîne OU un objet { type, value }.
  let description = "Aucune description disponible pour cette ressource.";
  if (typeof work.description === "string") description = work.description;
  else if (work.description && work.description.value) description = work.description.value;

  return {
    id,
    title: work.title,
    author: authors.length > 0 ? authors.join(", ") : "Auteur inconnu",
    description,
    subjects: (work.subjects || []).slice(0, 12),
    year: work.first_publish_date || null,
    coverId: work.covers && work.covers.length > 0 ? work.covers[0] : null,
    category: work.subjects && work.subjects.length > 0 ? work.subjects[0] : "Général",
    link: `https://openlibrary.org/works/${id}`,
  };
}
