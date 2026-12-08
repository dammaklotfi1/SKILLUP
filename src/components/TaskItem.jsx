import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Check, Pencil, Trash2, Flag, CalendarClock } from "lucide-react";
import { todayISO, formatDate, deadlineLabel } from "../services/dates.js";
import { STATUSES, priorityOf, priorityLabel } from "../services/tasks.js";

// Une tâche de la liste. Le composant ne modifie rien lui-même :
// il appelle les callbacks reçus du parent avec l'id de la tâche.
// forwardRef : nécessaire pour que AnimatePresence (Framer Motion) anime sa sortie.
const TaskItem = forwardRef(function TaskItem({ task, onSetStatus, onEdit, onDelete, isEditing }, ref) {
  const done = task.status === "terminee";
  const overdue = !done && task.dueDate < todayISO();
  const priority = priorityOf(task);

  return (
    <motion.li
      ref={ref}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
      transition={{ duration: 0.25 }}
      className={`task-row ${done ? "is-done" : ""} ${overdue ? "is-late" : ""} ${isEditing ? "is-editing" : ""}`}
    >
      {/* Case ronde : terminer / rouvrir la tâche */}
      <motion.button
        type="button"
        className="task-check"
        onClick={() => onSetStatus(task.id, done ? "en-cours" : "terminee")}
        aria-label={done ? `Rouvrir ${task.title}` : `Marquer ${task.title} comme terminée`}
        aria-pressed={done}
        whileTap={{ scale: 0.85 }}
      >
        {done && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 18 }}>
            <Check size={14} strokeWidth={3} aria-hidden="true" />
          </motion.span>
        )}
      </motion.button>

      <div className="task-main">
        <div className="task-title-line">
          <span className="task-title-su">{task.title}</span>
          <span className={`prio-badge prio-${priority}`} title={`Priorité ${priorityLabel(priority).toLowerCase()}`}>
            <Flag size={12} aria-hidden="true" /> {priorityLabel(priority)}
          </span>
        </div>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          <span className={`deadline-pill ${overdue ? "is-late" : ""} ${done ? "is-done" : ""}`}>
            <CalendarClock size={13} aria-hidden="true" />
            {formatDate(task.dueDate)}
            {!done && <span className="deadline-rel">· {deadlineLabel(task.dueDate)}</span>}
          </span>
          <label className="visually-hidden" htmlFor={`status-${task.id}`}>Statut de {task.title}</label>
          <select
            id={`status-${task.id}`}
            className={`status-select status-${task.status}`}
            value={task.status}
            onChange={(e) => onSetStatus(task.id, e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="task-actions">
        <button className="icon-btn" onClick={() => onEdit(task)} aria-label={`Modifier ${task.title}`} title="Modifier">
          <Pencil size={17} />
        </button>
        <button className="icon-btn danger" onClick={() => onDelete(task)} aria-label={`Supprimer ${task.title}`} title="Supprimer">
          <Trash2 size={17} />
        </button>
      </div>
    </motion.li>
  );
});

export default TaskItem;
