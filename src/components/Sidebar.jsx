import { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  House, Library, Star, CalendarCheck, Sparkles, Settings, CircleHelp,
  Crown, ArrowRight, PanelLeftClose, PanelLeftOpen, X, Play,
} from "lucide-react";

import Modal from "./Modal.jsx";

// Liens de navigation : parcourus avec map() au lieu de répéter le même JSX.
const MAIN_LINKS = [
  { to: "/", label: "Accueil", icon: House, end: true },
  { to: "/ressources", label: "Ressources", icon: Library },
  { to: "/favoris", label: "Favoris", icon: Star, counter: true },
  { to: "/revisions", label: "Révisions", icon: CalendarCheck },
  { to: "/assistant", label: "Assistant IA", icon: Sparkles, tag: "BETA" },
];
const SECONDARY_LINKS = [
  { to: "/parametres", label: "Paramètres", icon: Settings },
  { to: "/aide", label: "Aide", icon: CircleHelp },
];

function NavItem({ link, collapsed, favoritesCount }) {
  const Icon = link.icon;
  return (
    <NavLink
      to={link.to}
      end={link.end}
      className={({ isActive }) => "side-link" + (isActive ? " active" : "")}
      title={collapsed ? link.label : undefined}
      aria-label={link.label}
    >
      {({ isActive }) => (
        <>
          {/* Indicateur animé : le même layoutId "glisse" d'un lien à l'autre */}
          {isActive && (
            <motion.span
              layoutId="side-active"
              className="side-active-bg"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            />
          )}
          <Icon className="side-icon" size={20} strokeWidth={2} aria-hidden="true" />
          <span className="side-label">{link.label}</span>
          {link.tag && <span className="side-tag">{link.tag}</span>}
          {link.counter && favoritesCount > 0 && (
            <span className="side-count" aria-label={`${favoritesCount} favoris`}>{favoritesCount}</span>
          )}
        </>
      )}
    </NavLink>
  );
}

function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile, favoritesCount }) {
  const [premiumOpen, setPremiumOpen] = useState(false);

  // Échap ferme le tiroir mobile.
  useEffect(() => {
    if (!mobileOpen) return;
    function onKey(e) {
      if (e.key === "Escape") onCloseMobile();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Fond sombre derrière le tiroir mobile : un clic le ferme */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="side-backdrop"
            onClick={onCloseMobile}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      <aside className={`sidebar ${mobileOpen ? "is-open" : ""}`} aria-label="Navigation principale">
        <div className="side-top">
          <Link to="/" className="side-brand" aria-label="SkillUp, accueil">
            <span className="brand-logo"><Play size={16} fill="currentColor" aria-hidden="true" /></span>
            <span className="side-label brand-name">SkillUp</span>
          </Link>
          <button className="icon-btn side-close" onClick={onCloseMobile} aria-label="Fermer le menu">
            <X size={20} />
          </button>
        </div>

        <nav className="side-nav">
          {MAIN_LINKS.map((link) => (
            <NavItem key={link.to} link={link} collapsed={collapsed} favoritesCount={favoritesCount} />
          ))}
          <div className="side-sep" />
          {SECONDARY_LINKS.map((link) => (
            <NavItem key={link.to} link={link} collapsed={collapsed} />
          ))}
        </nav>

        <div className="side-bottom">
          <div className="premium-card">
            <div className="premium-head">
              <Crown size={18} aria-hidden="true" />
              <span className="side-label">Pass Premium</span>
            </div>
            <p className="side-label">Débloquez tout le potentiel de SkillUp.</p>
            <button
              className="premium-btn"
              onClick={() => setPremiumOpen(true)}
              title={collapsed ? "Pass Premium" : undefined}
              aria-label="Découvrir le Pass Premium"
            >
              {/* En mode compact (CSS), seule la couronne est visible */}
              <Crown size={18} className="compact-only" aria-hidden="true" />
              <span className="side-label">Passer Premium</span>
              <ArrowRight size={15} className="side-label" aria-hidden="true" />
            </button>
          </div>

          <button
            className="side-collapse"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Déplier la barre latérale" : "Réduire la barre latérale"}
            aria-pressed={collapsed}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            <span className="side-label">Réduire</span>
          </button>
        </div>
      </aside>

      <Modal
        open={premiumOpen}
        onClose={() => setPremiumOpen(false)}
        icon={<Crown size={22} />}
        title="Pass Premium : bientôt disponible"
        actions={
          <button className="btn-su btn-su-primary" onClick={() => setPremiumOpen(false)}>
            Compris
          </button>
        }
      >
        <p>
          SkillUp est aujourd'hui entièrement gratuit et vos données restent dans ce navigateur.
          Le Pass Premium est une évolution prévue du projet :
        </p>
        <ul className="modal-list">
          <li>synchronisation des favoris et des tâches entre appareils (compte en ligne) ;</li>
          <li>statistiques de révision sur plusieurs mois ;</li>
          <li>historique des questions posées à l'assistant IA.</li>
        </ul>
      </Modal>
    </>
  );
}

export default Sidebar;
