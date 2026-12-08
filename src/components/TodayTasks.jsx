import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheckBig, Check, ArrowRight, CalendarPlus } from "lucide-react";
import { todayISO, deadlineLabel } from "../services/dates.js";

// Carte "Mes tâches" de l'Accueil : les prochaines tâches à faire, avec une case pour les terminer.
// Un clic sur le titre ouvre la tâche dans la page Révisions (/revisions?tache=id).
function TodayTasks({ tasks, onSetStatus }) {
  const navigate = useNavigate();
  const today = todayISO();

  // Tâches en cours / à faire, triées par échéance, puis les terminées du jour pour garder une trace.
  const open = tasks
    .filter((t) => t.status !== "terminee")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const doneToday = tasks.filter((t) => t.status === "terminee" && t.completedAt && t.completedAt.slice(0, 10) === today);
  const list = [...doneToday, ...open].slice(0, 4);

  return (
    <section className="glass panel-pad tasks-card" aria-labelledby="today-tasks-title">
      <div className="panel-head">
        <h2 id="today-tasks-title"><CircleCheckBig size={19} className="ico-success" aria-hidden="true" /> Mes tâches</h2>
        <Link to="/revisions" className="link-su">Tout voir <ArrowRight size={15} /></Link>
      </div>

      {list.length === 0 ? (
        <div className="mini-empty">
          <CalendarPlus size={20} aria-hidden="true" />
          <span>Aucune tâche en attente.</span>
          <Link to="/revisions" className="link-su">Planifier</Link>
        </div>
      ) : (
        <ul className="today-list">
          <AnimatePresence initial={false}>
            {list.map((t) => {
              const done = t.status === "terminee";
              const late = !done && t.dueDate < today;
              return (
                <motion.li key={t.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <button
                    type="button"
                    className={`round-check ${done ? "is-done" : ""}`}
                    onClick={() => onSetStatus(t.id, done ? "en-cours" : "terminee")}
                    aria-label={done ? `Rouvrir ${t.title}` : `Terminer ${t.title}`}
                    aria-pressed={done}
                  >
                    {done && <Check size={13} strokeWidth={3} aria-hidden="true" />}
                  </button>
                  <button
                    type="button"
                    className={`today-title ${done ? "is-done" : ""}`}
                    onClick={() => navigate(`/revisions?tache=${t.id}`)}
                  >
                    {t.title}
                  </button>
                  {!done && (
                    <span className={`pill-due ${late ? "is-late" : t.dueDate === today ? "is-today" : ""}`}>
                      {deadlineLabel(t.dueDate)}
                    </span>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

export default TodayTasks;
