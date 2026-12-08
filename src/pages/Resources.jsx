import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { BookOpen, SearchX, ChevronDown, LoaderCircle } from "lucide-react";

import PageHeader from "../components/PageHeader.jsx";
import SearchBar from "../components/SearchBar.jsx";
import ResourceCard from "../components/ResourceCard.jsx";
import ResourceSkeleton from "../components/ResourceSkeleton.jsx";
import ResourceQuickView from "../components/ResourceQuickView.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { BookIllustration } from "../components/Illustrations.jsx";
import { searchResources, getCategoryLabel, SORTS } from "../services/openLibrary.js";

// Module 1 — Catalogue de ressources (/ressources)
function Resources({ isFavorite, onToggleFavorite }) {
  // Les critères de recherche sont stockés dans l'URL (?q=react&domaine=programming&tri=new) :
  // si l'étudiant ouvre une ressource puis revient en arrière, sa recherche est conservée.
  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get("q") || "";
  const category = searchParams.get("domaine") || "";
  const sort = searchParams.get("tri") || "";

  // Les états classiques d'un appel API : données, chargement, erreur (+ pagination).
  const [resources, setResources] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [moreError, setMoreError] = useState(null);
  const [retry, setRetry] = useState(0); // incrémenté par le bouton "Réessayer"
  const [quickView, setQuickView] = useState(null); // ressource affichée dans la fenêtre d'aperçu

  // Identifie la recherche en cours : sert à ignorer une page "Charger plus" arrivée trop tard.
  const currentQuery = `${keyword}|${category}|${sort}`;
  const queryRef = useRef(currentQuery);
  useEffect(() => {
    queryRef.current = currentQuery;
  }, [currentQuery]);

  // L'appel API est un effet de bord : il se fait dans useEffect, jamais directement dans le rendu.
  // Il se relance automatiquement quand un critère ou retry change (tableau de dépendances).
  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      setMoreError(null);
      try {
        const data = await searchResources({ keyword, category, sort, page: 1 }, controller.signal);
        setResources(data.items);
        setTotal(data.total);
        setPage(1);
      } catch (err) {
        if (axios.isCancel(err)) return; // requête annulée volontairement : pas une erreur
        setError("Impossible de charger les ressources. Vérifiez votre connexion Internet.");
        setResources([]);
        setTotal(0);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();

    // Fonction de nettoyage : si les critères changent avant la fin de la requête,
    // on annule l'ancienne pour éviter d'afficher des résultats périmés.
    return () => controller.abort();
  }, [keyword, category, sort, retry]);

  // Pagination : déclenchée par un clic (événement), donc pas dans un useEffect.
  async function loadMore() {
    const requestedFor = currentQuery;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const data = await searchResources({ keyword, category, sort, page: page + 1 });
      if (queryRef.current !== requestedFor) return; // l'utilisateur a changé de recherche entre-temps
      // On ajoute sans doublon (immutabilité : nouveau tableau)
      setResources((prev) => {
        const known = new Set(prev.map((r) => r.id));
        return [...prev, ...data.items.filter((r) => !known.has(r.id))];
      });
      setPage((p) => p + 1);
    } catch {
      setMoreError("Impossible de charger la suite. Réessayez.");
    } finally {
      setLoadingMore(false);
    }
  }

  function updateParams(next) {
    const merged = { q: keyword, domaine: category, tri: sort, ...next };
    const params = {};
    Object.entries(merged).forEach(([key, value]) => {
      if (value) params[key] = value;
    });
    setSearchParams(params);
  }

  const sortLabel = SORTS.find((s) => s.value === sort)?.label;
  const canLoadMore = !loading && !error && resources.length > 0 && resources.length < total;

  return (
    <div className="page-stack">
      <PageHeader
        badgeIcon={BookOpen}
        badge="Ressources pédagogiques"
        title="Catalogue de ressources"
        subtitle="Découvrez des ressources pédagogiques pour développer vos compétences."
        illustration={<BookIllustration />}
      />

      {/* key={keyword} : si le mot-clé de l'URL change (Précédent, recherche globale), le champ est réinitialisé */}
      <SearchBar
        key={keyword}
        initialKeyword={keyword}
        category={category}
        sort={sort}
        onSearch={(kw) => updateParams({ q: kw })}
        onCategoryChange={(cat) => updateParams({ domaine: cat })}
        onSortChange={(s) => updateParams({ tri: s })}
        onClear={() => setSearchParams({})}
      />

      {/* Rendu conditionnel selon l'état de la requête */}
      {loading && <ResourceSkeleton count={8} />}

      {!loading && error && <ErrorMessage message={error} onRetry={() => setRetry((r) => r + 1)} />}

      {!loading && !error && resources.length === 0 && (
        <EmptyState
          icon={SearchX}
          title="Aucun résultat"
          text={`Aucune ressource ne correspond à « ${keyword || "tous"} »${
            category ? ` dans le domaine ${getCategoryLabel(category)}` : ""
          }. Essayez un autre mot-clé ou un autre domaine.`}
        >
          <button className="btn-su btn-su-soft" onClick={() => setSearchParams({})}>
            Réinitialiser la recherche
          </button>
        </EmptyState>
      )}

      {!loading && !error && resources.length > 0 && (
        <>
          <div className="results-meta">
            <span>
              <strong>{total.toLocaleString("fr-FR")}</strong> ressource(s)
              {keyword && <> pour « <strong>{keyword}</strong> »</>}
            </span>
            {category && <span className="meta-chip">{getCategoryLabel(category)}</span>}
            {sort && <span className="meta-chip">{sortLabel}</span>}
            <span className="meta-count">{resources.length} affichée(s)</span>
          </div>

          <div className="resource-grid">
            {resources.map((res, i) => (
              // key unique et stable : l'identifiant Open Library (jamais l'index du tableau)
              <ResourceCard
                key={res.id}
                index={i % 24}
                resource={res}
                isFavorite={isFavorite(res.id)}
                onToggleFavorite={onToggleFavorite}
                onQuickView={setQuickView}
              />
            ))}
          </div>

          {moreError && <ErrorMessage message={moreError} />}

          {canLoadMore && (
            <div className="load-more">
              <button className="btn-su btn-su-outline btn-su-lg" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? (
                  <><LoaderCircle size={17} className="spin" aria-hidden="true" /> Chargement...</>
                ) : (
                  <><ChevronDown size={17} aria-hidden="true" /> Charger plus de ressources</>
                )}
              </button>
            </div>
          )}
        </>
      )}

      <ResourceQuickView
        resource={quickView}
        onClose={() => setQuickView(null)}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
      />
    </div>
  );
}

export default Resources;
