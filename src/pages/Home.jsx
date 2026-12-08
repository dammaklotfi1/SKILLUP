import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Library, GraduationCap, Star, CalendarCheck, Trophy, ChartColumn, ArrowRight, X, Search,
} from "lucide-react";

import MapMarkers, { PLACES, cameraFor, homeCamera, frameGeometry } from "../components/world/MapMarkers.jsx";
import ProgressRing from "../components/ProgressRing.jsx";
import Sparkline from "../components/Sparkline.jsx";
import TodayTasks from "../components/TodayTasks.jsx";
import ResourceCarousel from "../components/ResourceCarousel.jsx";
import WeekPlanner from "../components/WeekPlanner.jsx";
import StatsModal from "../components/StatsModal.jsx";
import { getCatalogCount, searchResources, getCoverUrl, CATEGORIES } from "../services/openLibrary.js";
import { todayISO, countLast7Days, countLastDays, deadlineLabel } from "../services/dates.js";
import { countByStatus } from "../services/tasks.js";

const DOMAINS = CATEGORIES.filter((c) => c.value !== "");
const FOCUS_ZOOM = 1.45;

// Zone de l'écran laissée libre par les panneaux (barre latérale, colonne de droite, bas de page).
// Mesurée dans le DOM : elle s'adapte à toutes les tailles d'écran.
function freeArea() {
  const main = document.querySelector(".shell-main");
  const side = document.querySelector(".home-side");
  const dock = document.querySelector(".home-dock");
  const bar = document.querySelector(".topbar");
  if (!main || !side || !dock || !bar) return null;
  const s = side.getBoundingClientRect();
  const d = dock.getBoundingClientRect();
  const left = main.getBoundingClientRect().left;
  const top = bar.getBoundingClientRect().bottom;
  // Panneaux empilés sous la carte (écran étroit) : la carte a toute la largeur jusqu'au premier panneau.
  if (s.left < window.innerWidth / 2) return { left, right: window.innerWidth, top, bottom: Math.min(window.innerHeight, s.top) };
  return { left, right: s.left, top, bottom: d.top };
}

function homeView() {
  return homeCamera(freeArea());
}

// Module 5 — Accueil (/) : la carte du campus est l'écran d'accueil.
// Toutes les valeurs affichées viennent des props (favoris, tâches) ou de l'API Open Library.
function Home({ favorites, tasks, isFavorite, onToggleFavorite, onSetStatus }) {
  const navigate = useNavigate();
  // Fournis par Layout via <Outlet context> : caméra de la carte et emplacement des marqueurs.
  const { setCamera, resetCamera, markersHost } = useOutletContext();

  const [catalogCount, setCatalogCount] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [statsOpen, setStatsOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");

  // Au montage ([]) : nombre réel de ressources + quelques ressources pour le carrousel.
  useEffect(() => {
    const controller = new AbortController();
    getCatalogCount(controller.signal).then(setCatalogCount).catch(() => {});
    searchResources({ keyword: "", category: "", sort: "", page: 1 }, controller.signal)
      .then((data) => setSuggestions(data.items))
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSuggestions(false);
      });
    return () => controller.abort();
  }, []);

  // Vue de départ de la carte : les lieux sont centrés dans la zone laissée libre par les panneaux.
  // Recalculée au chargement et quand la fenêtre change de taille (si aucun lieu n'est ouvert).
  useEffect(() => {
    if (selectedId) return;
    setCamera(homeView());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    function onResize() {
      setCamera(homeView());
    }
  }, [selectedId, setCamera]);

  // Échap ferme le panneau du lieu.
  useEffect(() => {
    if (!selectedId) return;
    function onKey(e) {
      if (e.key === "Escape") closePlace();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function selectPlace(id) {
    if (!id) {
      closePlace();
      return;
    }
    setSelectedId(id);
    // Le lieu est amené un peu à droite du centre (le panneau s'ouvre à gauche), puis zoomé.
    const portrait = frameGeometry().portrait;
    // Étiquette à gauche du lieu : on décale davantage vers la droite pour qu'elle ne passe pas sous le panneau.
    const targetX = portrait ? 50 : PLACES[id].side === "left" ? 70 : 58;
    setCamera(cameraFor(PLACES[id], FOCUS_ZOOM, targetX, portrait ? 88 : 52)); // téléphone : sous le panneau
  }

  function closePlace() {
    setSelectedId(null);
    resetCamera();
    setCamera(homeView());
  }

  // ---------- Valeurs dérivées ----------
  const counts = countByStatus(tasks);
  const percent = tasks.length === 0 ? 0 : Math.round((counts.terminee / tasks.length) * 100);
  const today = todayISO();
  const lateCount = tasks.filter((t) => t.status !== "terminee" && t.dueDate < today).length;
  const openTasks = tasks.filter((t) => t.status !== "terminee").sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const favWeek = countLast7Days(favorites.map((f) => f.addedAt)).reduce((a, b) => a + b, 0);
  const doneTrend = countLastDays(tasks.map((t) => t.completedAt), 14).map((d) => d.count);

  const favIds = new Set(favorites.map((f) => f.id));
  const carouselItems = [...[...favorites].reverse(), ...suggestions.filter((s) => !favIds.has(s.id))].slice(0, 14);
  const catalogText = catalogCount !== null ? `${catalogCount.toLocaleString("fr-FR")} ressources` : "Catalogue Open Library";

  // Les lieux de la carte, avec leurs vraies données et un aperçu propre à chacun.
  const locations = [
    {
      id: "courses",
      icon: GraduationCap,
      title: "Mes cours",
      info: `${DOMAINS.length} domaines d'étude`,
      hint: "Parcours par domaine",
      description: "Chaque domaine est un parcours de ressources filtrées. Choisissez-en un pour commencer.",
      preview: (
        <div className="lp-chips">
          {DOMAINS.map((d) => (
            <Link key={d.value} to={`/ressources?domaine=${encodeURIComponent(d.value)}`} className="chip-link">{d.label}</Link>
          ))}
        </div>
      ),
      to: "/ressources",
      actionLabel: "Voir tous les domaines",
    },
    {
      id: "favorites",
      icon: Star,
      title: "Favoris",
      info: `${favorites.length} élément(s)`,
      hint: `${favWeek} ajouté(s) cette semaine`,
      description: "Vos ressources sauvegardées dans ce navigateur, disponibles même après fermeture.",
      preview:
        favorites.length === 0 ? (
          <p className="lp-empty">Aucun favori pour l'instant.</p>
        ) : (
          <ul className="lp-list">
            {[...favorites].reverse().slice(0, 3).map((f) => (
              <li key={f.id}>
                <Link to={`/ressources/${f.id}`} className="lp-fav">
                  <span className="lp-cover">{f.coverId ? <img src={getCoverUrl(f.coverId, "S")} alt="" /> : f.title.charAt(0)}</span>
                  <span className="lp-fav-text"><b>{f.title}</b><small>{f.author}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        ),
      to: "/favoris",
      actionLabel: "Ouvrir mes favoris",
    },
    {
      id: "library",
      icon: Library,
      title: "Bibliothèque",
      info: catalogText,
      hint: "Recherche, domaines, tri",
      description: "Toutes les ressources pédagogiques du catalogue Open Library.",
      preview: (
        <form
          className="lp-search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = quickSearch.trim();
            navigate(q ? `/ressources?q=${encodeURIComponent(q)}` : "/ressources");
          }}
        >
          <Search size={16} aria-hidden="true" />
          <input
            className="input-su"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Rechercher un livre..."
            aria-label="Rechercher dans la bibliothèque"
          />
        </form>
      ),
      to: "/ressources",
      actionLabel: "Explorer la bibliothèque",
    },
    {
      id: "revision",
      icon: CalendarCheck,
      title: "Révisions",
      info: `${counts["a-faire"] + counts["en-cours"]} tâche(s) à faire`,
      hint: lateCount ? `${lateCount} en retard` : "Planning de la semaine",
      description: "Planifiez vos sessions, suivez les échéances et cochez ce qui est terminé.",
      preview:
        openTasks.length === 0 ? (
          <p className="lp-empty">Aucune tâche en attente.</p>
        ) : (
          <ul className="lp-list">
            {openTasks.slice(0, 3).map((t) => (
              <li key={t.id}>
                <button className="lp-task" onClick={() => navigate(`/revisions?tache=${t.id}`)}>
                  <span>{t.title}</span>
                  <span className={`pill-due ${t.dueDate < today ? "is-late" : t.dueDate === today ? "is-today" : ""}`}>{deadlineLabel(t.dueDate)}</span>
                </button>
              </li>
            ))}
          </ul>
        ),
      to: "/revisions",
      actionLabel: "Ouvrir l'espace de révision",
    },
    {
      id: "progress",
      icon: Trophy,
      title: "Progression",
      info: `${percent}% accompli`,
      hint: `${counts.terminee} tâche(s) terminée(s)`,
      description: "Vos tâches terminées et votre activité des 14 derniers jours.",
      preview: (
        <div className="lp-progress">
          <ProgressRing percent={percent} size={96} stroke={9} />
          <ul className="legend">
            <li><i className="dot-ok" /> Terminées <b>{counts.terminee}</b></li>
            <li><i className="dot-mid" /> En cours <b>{counts["en-cours"]}</b></li>
            <li><i className="dot-warn" /> À faire <b>{counts["a-faire"]}</b></li>
          </ul>
        </div>
      ),
      onAction: () => setStatsOpen(true),
      actionLabel: "Voir mes statistiques",
    },
  ];
  const selected = locations.find((l) => l.id === selectedId) || null;

  function explore(loc) {
    if (loc.onAction) loc.onAction();
    else navigate(loc.to);
  }

  return (
    <>
      <div className="home-map">
        {/* ---------- Panneau du lieu sélectionné (s'ouvre quand on clique un marqueur) ---------- */}
        <div className="home-hero">
          <AnimatePresence initial={false}>
            {selected && (
              <motion.aside
                key={selected.id}
                className="location-panel"
                style={{ "--c": PLACES[selected.id].color }}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                aria-label={selected.title}
              >
                <button className="icon-btn sm lp-close" onClick={closePlace} aria-label="Fermer et revenir à la carte">
                  <X size={17} />
                </button>
                <div className="lp-head">
                  <span className="lp-ico"><selected.icon size={21} aria-hidden="true" /></span>
                  <div>
                    <h2>{selected.title}</h2>
                    <span>{selected.info}</span>
                  </div>
                </div>
                <p className="lp-desc">{selected.description}</p>
                {selected.preview}
                <div className="lp-actions">
                  <button className="btn-su btn-su-primary" onClick={() => explore(selected)}>
                    {selected.actionLabel} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button className="btn-su btn-su-ghost" onClick={closePlace}>Retour à la carte</button>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>

        {/* ---------- Colonne de droite ---------- */}
        <aside className="home-side" aria-label="Aperçu de l'étudiant">
          <motion.section
            className="float-panel progress-card"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            aria-labelledby="progress-title"
          >
            <div className="panel-head">
              <h2 id="progress-title"><ChartColumn size={19} aria-hidden="true" /> Ma progression</h2>
              <button className="link-su" onClick={() => setStatsOpen(true)}>Détails <ArrowRight size={15} /></button>
            </div>
            <div className="progress-body">
              <ProgressRing percent={percent} size={104} stroke={10} />
              <ul className="legend">
                <li><i className="dot-ok" /> Terminées <b>{counts.terminee}</b></li>
                <li><i className="dot-mid" /> En cours <b>{counts["en-cours"]}</b></li>
                <li><i className="dot-warn" /> À faire <b>{counts["a-faire"]}</b></li>
              </ul>
            </div>
            {doneTrend.some((n) => n > 0) && (
              <div className="trend" title="Tâches terminées sur 14 jours">
                <Sparkline data={doneTrend} color="#65E6B5" />
              </div>
            )}
          </motion.section>
          <TodayTasks tasks={tasks} onSetStatus={onSetStatus} />
        </aside>

        {/* Marqueurs rendus DANS l'arrière-plan (même repère que la photo) grâce à un portail */}
        {markersHost && createPortal(<MapMarkers locations={locations} selectedId={selectedId} onSelect={selectPlace} />, markersHost)}

        {/* ---------- Bas de l'écran : ressources et planning (tout tient sur un écran) ---------- */}
        <div className="home-dock">
          <ResourceCarousel items={carouselItems} loading={loadingSuggestions} isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} />
          <WeekPlanner tasks={tasks} onSetStatus={onSetStatus} />
        </div>
      </div>

      <StatsModal open={statsOpen} onClose={() => setStatsOpen(false)} tasks={tasks} favorites={favorites} />
    </>
  );
}

export default Home;
