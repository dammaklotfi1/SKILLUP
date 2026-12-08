import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight, Check, ArrowRight, CalendarClock } from "lucide-react";

import {
  todayISO, startOfWeek, weekDays, addDays, dayShort, dayNumber, weekLabel, formatDate, deadlineLabel,
} from "../services/dates.js";
import { priorityOf } from "../services/tasks.js";

// Planning de la semaine : 7 jours, navigation semaine précédente / suivante,
// sélection d'un jour et liste des tâches dont l'échéance tombe ce jour-là.
// Utilisé sur l'Accueil ET sur la page Révisions (même composant, mêmes props).
function WeekPlanner({ tasks, onSetStatus, showFullLink = true, onOpenTask }) {
  const navigate = useNavigate();
  const today = todayISO();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today));
  const [selected, setSelected] = useState(today);

  const days = weekDays(weekStart);
  const dayTasks = tasks
    .filter((t) => t.dueDate === selected)
    .sort((a, b) => (a.status === "terminee") - (b.status === "terminee"));
  const nextOpen = tasks
    .filter((t) => t.status !== "terminee" && t.dueDate > selected)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  // delta = -1 (semaine précédente), +1 (suivante) ou 0 (revenir à aujourd'hui)
  function changeWeek(delta) {
    if (delta === 0) {
      setWeekStart(startOfWeek(today));
      setSelected(today);
      return;
    }
    const next = addDays(weekStart, delta * 7);
    setWeekStart(next);
    setSelected(next);
  }

  function openTask(task) {
    if (onOpenTask) onOpenTask(task);
    else navigate(`/revisions?tache=${task.id}`);
  }

  return (
    <section className="glass panel-pad planner" aria-labelledby="planner-title">
      <div className="panel-head">
        <h2 id="planner-title"><CalendarDays size={19} aria-hidden="true" /> Planning de révision</h2>
        {showFullLink && <Link to="/revisions" className="link-su">Tout voir <ArrowRight size={15} /></Link>}
      </div>

      <div className="week-nav">
        <button className="icon-btn sm" onClick={() => changeWeek(-1)} aria-label="Semaine précédente"><ChevronLeft size={18} /></button>
        <button className="week-label" onClick={() => changeWeek(0)} title="Revenir à aujourd'hui">{weekLabel(weekStart)}</button>
        <button className="icon-btn sm" onClick={() => changeWeek(1)} aria-label="Semaine suivante"><ChevronRight size={18} /></button>
      </div>

      <div className="week-days" role="listbox" aria-label="Jours de la semaine">
        {days.map((d) => {
          const count = tasks.filter((t) => t.dueDate === d).length;
          const open = tasks.filter((t) => t.dueDate === d && t.status !== "terminee").length;
          const isSel = d === selected;
          return (
            <button
              key={d}
              role="option"
              aria-selected={isSel}
              className={`day-cell ${isSel ? "is-selected" : ""} ${d === today ? "is-today" : ""}`}
              onClick={() => setSelected(d)}
              aria-label={`${formatDate(d)} : ${count} tâche(s)`}
            >
              {isSel && <motion.span layoutId="day-sel" className="day-sel-bg" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="day-name">{dayShort(d)}</span>
              <span className="day-num">{dayNumber(d)}</span>
              <span className="day-dots" aria-hidden="true">
                {count > 0 && <i className={open > 0 ? (d < today ? "late" : "open") : "done"} />}
                {count > 1 && <i className={open > 1 ? "open" : "done"} />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="day-tasks">
        <AnimatePresence mode="popLayout" initial={false}>
          {dayTasks.length === 0 ? (
            <motion.div key={`empty-${selected}`} className="day-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span>Rien de prévu le {formatDate(selected)}.</span>
              {nextOpen && (
                <button className="link-su" onClick={() => openTask(nextOpen)}>
                  <CalendarClock size={14} /> Prochaine : {nextOpen.title} ({deadlineLabel(nextOpen.dueDate).toLowerCase()})
                </button>
              )}
            </motion.div>
          ) : (
            dayTasks.map((t) => {
              const done = t.status === "terminee";
              return (
                <motion.div
                  key={t.id}
                  layout
                  className={`day-task prio-line-${priorityOf(t)} ${done ? "is-done" : ""}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                >
                  <button
                    className={`round-check ${done ? "is-done" : ""}`}
                    onClick={() => onSetStatus(t.id, done ? "en-cours" : "terminee")}
                    aria-label={done ? `Rouvrir ${t.title}` : `Terminer ${t.title}`}
                    aria-pressed={done}
                  >
                    {done && <Check size={13} strokeWidth={3} aria-hidden="true" />}
                  </button>
                  <button className={`today-title ${done ? "is-done" : ""}`} onClick={() => openTask(t)}>{t.title}</button>
                  <span className={`pill-due ${done ? "is-done" : t.dueDate < today ? "is-late" : ""}`}>
                    {done ? "Terminée" : deadlineLabel(t.dueDate)}
                  </span>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default WeekPlanner;
