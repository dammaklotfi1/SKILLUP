import { useState } from "react";
import { Settings as SettingsIcon, UserRound, Database, Save, Check, Trash2 } from "lucide-react";

import PageHeader from "../components/PageHeader.jsx";
import Modal from "../components/Modal.jsx";

// Page Paramètres (/parametres) : nom affiché et gestion des données locales.
function Settings({ profile, onProfileChange, favoritesCount, tasksCount, onClearFavorites, onClearTasks }) {
  const [name, setName] = useState(profile.name);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [toClear, setToClear] = useState(null); // null | "favoris" | "taches"

  function handleSubmit(e) {
    e.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      setError("Le nom doit contenir au moins 2 caractères.");
      return;
    }
    setError("");
    onProfileChange({ ...profile, name: clean });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function confirmClear() {
    if (toClear === "favoris") onClearFavorites();
    if (toClear === "taches") onClearTasks();
    setToClear(null);
  }

  return (
    <div className="page-stack">
      <PageHeader badgeIcon={SettingsIcon} badge="Préférences" title="Paramètres" subtitle="Personnalisez SkillUp et gérez les données enregistrées dans ce navigateur." />

      <div className="settings-grid">
        <form className="panel" onSubmit={handleSubmit} noValidate>
          <div className="panel-head"><h2><UserRound size={18} aria-hidden="true" /> Profil</h2></div>
          <div className="field-su">
            <label htmlFor="profile-name">Nom affiché</label>
            <input
              id="profile-name"
              className={`input-su ${error ? "is-invalid" : ""}`}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSaved(false);
              }}
            />
            {error && <span className="field-error">{error}</span>}
            <span className="field-help">Affiché dans la barre du haut et sur l'accueil.</span>
          </div>
          <button type="submit" className="btn-su btn-su-primary">
            {saved ? <><Check size={16} /> Enregistré</> : <><Save size={16} /> Enregistrer</>}
          </button>
        </form>

        <section className="panel">
          <div className="panel-head"><h2><Database size={18} aria-hidden="true" /> Données locales</h2></div>
          <p className="muted">
            Vos favoris et vos tâches sont stockés uniquement dans ce navigateur (localStorage) : rien n'est envoyé sur Internet.
          </p>
          <div className="data-row">
            <div><strong>Favoris</strong><span>{favoritesCount} élément(s)</span></div>
            <button className="btn-su btn-su-ghost-danger" onClick={() => setToClear("favoris")} disabled={favoritesCount === 0}>
              <Trash2 size={16} /> Effacer
            </button>
          </div>
          <div className="data-row">
            <div><strong>Tâches de révision</strong><span>{tasksCount} élément(s)</span></div>
            <button className="btn-su btn-su-ghost-danger" onClick={() => setToClear("taches")} disabled={tasksCount === 0}>
              <Trash2 size={16} /> Effacer
            </button>
          </div>
        </section>
      </div>

      <Modal
        open={toClear !== null}
        onClose={() => setToClear(null)}
        tone="danger"
        icon={<Trash2 size={22} />}
        title={toClear === "taches" ? "Effacer toutes les tâches ?" : "Effacer tous les favoris ?"}
        actions={
          <>
            <button className="btn-su btn-su-ghost" onClick={() => setToClear(null)}>Annuler</button>
            <button className="btn-su btn-su-danger" onClick={confirmClear}>Effacer</button>
          </>
        }
      >
        <p>Cette action est définitive : les données seront supprimées de ce navigateur.</p>
      </Modal>
    </div>
  );
}

export default Settings;
