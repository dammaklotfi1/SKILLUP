
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Bell, ChevronDown, Menu, Settings, CircleHelp, Star,
  CalendarClock, TriangleAlert, CircleCheck,
} from "lucide-react";

import { todayISO, deadlineLabel, daysUntil } from "../services/dates.js";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

const dropdownMotion = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -6, scale: 0.98 },
  transition: { duration: 0.16 },
};

// Initiales pour l'avatar : "Lotfi Dammak" -> "LD"
function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
}

function Topbar({ onOpenMenu, tasks, profile }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(""); // recherche globale (champ contrôlé)
  const [openMenu, setOpenMenu] = useState(null); // null | "notif" | "profile"
  const searchRef = useRef(null);
  const menusRef = useRef(null);

  // Raccourci clavier Ctrl+K (⌘K sur Mac) : place le curseur dans la recherche globale.
  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") setOpenMenu(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Un clic en dehors des menus les ferme.
  useEffect(() => {
    if (!openMenu) return;
    function onClick(e) {
      if (menusRef.current && !menusRef.current.contains(e.target)) setOpenMenu(null);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [openMenu]);

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/ressources?q=${encodeURIComponent(q)}` : "/ressources");
    searchRef.current?.blur();
  }

  function toggle(menu) {
    setOpenMenu((current) => (current === menu ? null : menu));
  }

  // Notifications calculées à partir des vraies tâches : en retard ou à rendre dans les 3 jours.
  const today = todayISO();
  const notifications = tasks
    .filter((t) => t.status !== "terminee" && daysUntil(t.dueDate) <= 3)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const lateCount = notifications.filter((t) => t.dueDate < today).length;

  return (
    <header className="topbar">
      <button className="icon-btn topbar-menu" onClick={onOpenMenu} aria-label="Ouvrir le menu">
        <Menu size={22} />
      </button>

      <form className="global-search" onSubmit={handleSearch} role="search">
        <Search size={18} className="gs-icon" aria-hidden="true" />
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher une ressource, un cours..."
          aria-label="Rechercher une ressource"
        />
        <kbd className="gs-kbd" aria-hidden="true">{IS_MAC ? "⌘" : "Ctrl"} K</kbd>
      </form>

      <div className="topbar-actions" ref={menusRef}>
        {/* ----- Notifications ----- */}
        <div className="menu-wrap">
          <button
            className="icon-btn bell-btn"
            onClick={() => toggle("notif")}
            aria-label={`Notifications (${notifications.length})`}
            aria-expanded={openMenu === "notif"}
          >
            <Bell size={20} />
            {notifications.length > 0 && <span className={`bell-dot ${lateCount ? "is-late" : ""}`} />}
          </button>

          <AnimatePresence>
            {openMenu === "notif" && (
              <motion.div className="dropdown-su notif-menu" {...dropdownMotion}>
                <div className="dd-head">
                  <strong>Notifications</strong>
                  <span>{notifications.length} échéance(s)</span>
                </div>
                {notifications.length === 0 ? (
                  <div className="dd-empty">
                    <CircleCheck size={22} />
                    <span>Tout est à jour : aucune tâche urgente.</span>
                  </div>
                ) : (
                  <ul className="dd-list">
                    {notifications.slice(0, 6).map((t) => {
                      const late = t.dueDate < today;
                      return (
                        <li key={t.id}>
                          <Link to="/revisions" className="dd-item" onClick={() => setOpenMenu(null)}>
                            <span className={`dd-ico ${late ? "is-late" : ""}`}>
                              {late ? <TriangleAlert size={16} /> : <CalendarClock size={16} />}
                            </span>
                            <span className="dd-text">
                              <span className="dd-title">{t.title}</span>
                              <span className={`dd-sub ${late ? "text-late" : ""}`}>{deadlineLabel(t.dueDate)}</span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <Link to="/revisions" className="dd-footer" onClick={() => setOpenMenu(null)}>
                  Voir toutes les révisions
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ----- Profil ----- */}
        <div className="menu-wrap">
          <button
            className="profile-btn"
            onClick={() => toggle("profile")}
            aria-expanded={openMenu === "profile"}
            aria-label="Menu du profil"
          >
            <span className="avatar">{initials(profile.name)}</span>
            <span className="profile-name">{profile.name}</span>
            <ChevronDown size={16} className={`chev ${openMenu === "profile" ? "is-open" : ""}`} />
          </button>

          <AnimatePresence>
            {openMenu === "profile" && (
              <motion.div className="dropdown-su profile-menu" {...dropdownMotion}>
                <div className="dd-profile">
                  <span className="avatar lg">{initials(profile.name)}</span>
                  <div>
                    <strong>{profile.name}</strong>
                    <span>Étudiant · 3ème GLSI</span>
                  </div>
                </div>
                <Link to="/favoris" className="dd-link" onClick={() => setOpenMenu(null)}>
                  <Star size={17} /> Mes favoris
                </Link>
                <Link to="/parametres" className="dd-link" onClick={() => setOpenMenu(null)}>
                  <Settings size={17} /> Paramètres
                </Link>
                <Link to="/aide" className="dd-link" onClick={() => setOpenMenu(null)}>
                  <CircleHelp size={17} /> Aide et raccourcis
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
