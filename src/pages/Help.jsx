import { CircleHelp, Keyboard, Library, Star, CalendarCheck, Sparkles } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

const GUIDES = [
  { icon: Library, title: "Trouver une ressource", text: "Tapez un mot-clé dans Ressources (ou dans la barre de recherche en haut), choisissez un domaine et un tri, puis « Charger plus » pour voir la suite." },
  { icon: Star, title: "Garder ses favoris", text: "Cliquez sur « Ajouter » sur une carte. Vos favoris restent enregistrés dans ce navigateur, même après fermeture." },
  { icon: CalendarCheck, title: "Planifier ses révisions", text: "Créez une tâche avec une date limite et une priorité. Cochez-la quand elle est terminée ; la progression se met à jour." },
  { icon: Sparkles, title: "Poser une question à l'IA", text: "Dans Assistant IA, écrivez votre question ou choisissez une suggestion. La réponse est une explication courte avec un exemple." },
];

// Page Aide (/aide) : mode d'emploi et raccourcis clavier.
function Help() {
  return (
    <div className="page-stack">
      <PageHeader badgeIcon={CircleHelp} badge="Centre d'aide" title="Aide" subtitle="Comment utiliser SkillUp en quelques minutes." />

      <div className="help-grid">
        {GUIDES.map((g) => (
          <section key={g.title} className="panel help-card">
            <span className="quick-icon"><g.icon size={20} aria-hidden="true" /></span>
            <h2>{g.title}</h2>
            <p>{g.text}</p>
          </section>
        ))}
      </div>

      <section className="panel">
        <div className="panel-head"><h2><Keyboard size={18} aria-hidden="true" /> Raccourcis clavier</h2></div>
        <ul className="shortcut-list">
          <li><span>Rechercher une ressource</span><span><kbd>{IS_MAC ? "⌘" : "Ctrl"}</kbd> + <kbd>K</kbd></span></li>
          <li><span>Fermer un menu ou une fenêtre</span><kbd>Échap</kbd></li>
          <li><span>Naviguer entre les éléments</span><kbd>Tab</kbd></li>
        </ul>
      </section>
    </div>
  );
}

export default Help;
