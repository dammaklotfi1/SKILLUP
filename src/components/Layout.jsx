import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate, useOutlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Maximize2, Minimize2 } from "lucide-react";

import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";
import WorldBackground from "./world/WorldBackground.jsx";
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from "../services/storage.js";

export const DEFAULT_CAMERA = { zoom: 1, x: 0, y: 0, focus: null };

// Titre affiché dans la barre de l'espace de travail, selon l'URL.
function workspaceTitle(pathname) {
  if (pathname.startsWith("/ressources/")) return "Détails de la ressource";
  const titles = {
    "/ressources": "Bibliothèque de ressources",
    "/favoris": "Mes favoris",
    "/revisions": "Espace de révision",
    "/assistant": "Assistant IA",
    "/parametres": "Paramètres",
    "/aide": "Aide",
  };
  return titles[pathname] || "Page introuvable";
}

// ============================================================================
// Mise en page en 3 couches :
//   1. WorldBackground : photo plein écran (toujours présente, jamais rechargée)
//   2. Sidebar + Topbar : navigation flottante
//   3. Contenu : l'Accueil (carte) OU un "espace de travail" flottant pour les autres pages
// <Outlet /> (ici useOutlet) est l'emplacement où React Router affiche la page de la route enfant.
// ============================================================================
function Layout({ favoritesCount, tasks, profile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  const [collapsed, setCollapsed] = useState(() => loadFromStorage(STORAGE_KEYS.SIDEBAR, false));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [wide, setWide] = useState(false); // espace de travail agrandi

  // Caméra de la carte : pilotée par l'Accueil (zoom, lieu ciblé), remise à zéro ailleurs.
  const [camera, setCamera] = useState(DEFAULT_CAMERA);
  // Élément DOM qui accueille les marqueurs (dans le repère de la photo) : cible du portail.
  const [markersHost, setMarkersHost] = useState(null);

  const resetCamera = useCallback(() => {
    setCamera(DEFAULT_CAMERA);
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SIDEBAR, collapsed);
  }, [collapsed]);

  // Changement de page : on ferme le tiroir mobile, on remonte en haut, la caméra revient au départ.
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
    if (location.pathname !== "/") resetCamera();
  }, [location.pathname, resetCamera]);

  // Données partagées avec la page affichée (lues avec useOutletContext dans Home).
  const outlet = useOutlet({ camera, setCamera, resetCamera, markersHost });

  return (
    <div className={`shell ${collapsed ? "is-collapsed" : ""} ${isHome ? "is-map" : "is-workspace"}`}>
      <a href="#contenu" className="skip-link">Aller au contenu</a>

      <WorldBackground
        mode={isHome ? "map" : "dim"}
        camera={camera}
        setMarkersHost={setMarkersHost}
      />

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        favoritesCount={favoritesCount}
      />

      <div className="shell-main">
        <Topbar onOpenMenu={() => setMobileOpen(true)} tasks={tasks} profile={profile} />

        <main id="contenu" className="shell-content">
          {/* AnimatePresence : l'ancienne page glisse hors de l'écran avant que la nouvelle arrive */}
          <AnimatePresence mode="wait" initial={false}>
            {isHome ? (
              <motion.div
                key="home"
                className="home-layer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {outlet}
              </motion.div>
            ) : (
              <motion.section
                key={location.pathname}
                className={`workspace ${wide ? "is-wide" : ""}`}
                aria-label={workspaceTitle(location.pathname)}
                initial={{ opacity: 0, x: 48 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 32 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="workspace-bar">
                  <button className="btn-su btn-su-ghost btn-su-sm" onClick={() => navigate("/")}>
                    <ArrowLeft size={16} aria-hidden="true" /> Carte
                  </button>
                  <span className="workspace-title">{workspaceTitle(location.pathname)}</span>
                  <button
                    className="icon-btn sm glass-btn workspace-expand"
                    onClick={() => setWide((w) => !w)}
                    aria-pressed={wide}
                    aria-label={wide ? "Réduire l'espace de travail" : "Agrandir l'espace de travail"}
                  >
                    {wide ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                  </button>
                </div>
                <div className="workspace-body">{outlet}</div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default Layout;
