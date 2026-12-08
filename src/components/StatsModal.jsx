import { ChartColumn } from "lucide-react";
import Modal from "./Modal.jsx";
import { countLastDays, dayShort } from "../services/dates.js";
import { countByStatus, priorityOf, PRIORITIES } from "../services/tasks.js";

// Fenêtre "Mes statistiques" : uniquement des chiffres calculés à partir des données enregistrées.
function StatsModal({ open, onClose, tasks, favorites }) {
  const counts = countByStatus(tasks);
  const days = countLastDays(tasks.map((t) => t.completedAt), 14);
  const max = Math.max(1, ...days.map((d) => d.count));

  // Favoris par domaine (les 5 plus fréquents)
  const byDomain = {};
  favorites.forEach((f) => {
    byDomain[f.category] = (byDomain[f.category] || 0) + 1;
  });
  const domains = Object.entries(byDomain).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <Modal open={open} onClose={onClose} icon={<ChartColumn size={22} />} title="Mes statistiques" wide>
      <div className="stats-grid">
        <div className="stat-box"><strong>{tasks.length}</strong><span>tâches créées</span></div>
        <div className="stat-box ok"><strong>{counts.terminee}</strong><span>terminées</span></div>
        <div className="stat-box mid"><strong>{counts["en-cours"]}</strong><span>en cours</span></div>
        <div className="stat-box warn"><strong>{counts["a-faire"]}</strong><span>à faire</span></div>
      </div>

      <h3 className="stats-h">Tâches terminées sur 14 jours</h3>
      <div className="bars" role="img" aria-label="Tâches terminées par jour sur les 14 derniers jours">
        {days.map((d) => (
          <div key={d.day} className="bar-col" title={`${d.day} : ${d.count}`}>
            <span className="bar-val">{d.count > 0 ? d.count : ""}</span>
            <div className="bar" style={{ height: `${(d.count / max) * 100}%` }} />
            <span className="bar-lbl">{dayShort(d.day).charAt(0)}</span>
          </div>
        ))}
      </div>

      <div className="stats-two">
        <div>
          <h3 className="stats-h">Priorités</h3>
          {PRIORITIES.map((p) => {
            const n = tasks.filter((t) => priorityOf(t) === p.value).length;
            return (
              <div key={p.value} className="hbar-row">
                <span>{p.label}</span>
                <div className="hbar"><i className={`prio-${p.value}`} style={{ width: `${tasks.length ? (n / tasks.length) * 100 : 0}%` }} /></div>
                <b>{n}</b>
              </div>
            );
          })}
        </div>
        <div>
          <h3 className="stats-h">Favoris par domaine</h3>
          {domains.length === 0 ? (
            <p className="muted">Aucun favori pour l'instant.</p>
          ) : (
            domains.map(([name, n]) => (
              <div key={name} className="hbar-row">
                <span title={name}>{name}</span>
                <div className="hbar"><i style={{ width: `${(n / favorites.length) * 100}%` }} /></div>
                <b>{n}</b>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}

export default StatsModal;
