import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, CircleCheck, Hourglass, ListTodo, TriangleAlert, Trash2, CalendarPlus } from "lucide-react";

import PageHeader from "../components/PageHeader.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskItem from "../components/TaskItem.jsx";
import TaskFilter from "../components/TaskFilter.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";
import { CalendarIllustration } from "../components/Illustrations.jsx";
import WeekPlanner from "../components/WeekPlanner.jsx";
import { todayISO } from "../services/dates.js";
import { countByStatus, priorityOf } from "../services/tasks.js";

const PRIORITY_ORDER = { haute: 0, moyenne: 1, basse: 2 };

// Module 3 — Planification et suivi des révisions (/revisions)
function Revisions({ tasks, onAdd, onUpdate, onSetStatus, onDelete }) {
  // États LOCAUX : ils ne concernent que l'affichage de cette page.
  const [filter, setFilter] = useState("toutes");
  const [sortBy, setSortBy] = useState("echeance");
  const [editingTask, setEditingTask] = useState(null); // tâche en cours de modification
  const [taskToDelete, setTaskToDelete] = useState(null); // tâche à confirmer dans la modale
  const [searchParams, setSearchParams] = useSearchParams();

  // Lien /revisions?tache=ID (depuis l'Accueil) : on ouvre directement cette tâche en modification.
  useEffect(() => {
    const id = searchParams.get("tache");
    if (!id) return;
    const task = tasks.find((t) => t.id === id);
    if (task) setEditingTask(task);
    setSearchParams({}, { replace: true });
  }, [searchParams, tasks, setSearchParams]);

  function openTask(task) {
    setEditingTask(task);
    // Le contenu défile dans l'espace de travail : on y fait remonter le formulaire.
    document.querySelector(".workspace-body")?.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Valeurs DÉRIVÉES : calculées à chaque rendu à partir de "tasks" (pas de state en double).
  const counts = countByStatus(tasks);
  const lateCount = tasks.filter((t) => t.status !== "terminee" && t.dueDate < todayISO()).length;
  const tabCounts = { toutes: tasks.length, ...counts };

  const visibleTasks = tasks
    .filter((t) => filter === "toutes" || t.status === filter)
    // sort() modifie le tableau : le filter() précédent a déjà créé une copie, "tasks" reste intact.
    .sort((a, b) =>
      sortBy === "priorite"
        ? PRIORITY_ORDER[priorityOf(a)] - PRIORITY_ORDER[priorityOf(b)] || a.dueDate.localeCompare(b.dueDate)
        : a.dueDate.localeCompare(b.dueDate)
    );

  function handleUpdate(id, data) {
    onUpdate(id, data);
    setEditingTask(null);
  }

  function confirmDelete() {
    onDelete(taskToDelete.id);
    if (editingTask && editingTask.id === taskToDelete.id) setEditingTask(null);
    setTaskToDelete(null);
  }

  const summary = [
    { label: "Terminées", value: counts.terminee, icon: CircleCheck, tone: "green" },
    { label: "En cours", value: counts["en-cours"], icon: Hourglass, tone: "primary" },
    { label: "À faire", value: counts["a-faire"], icon: ListTodo, tone: "amber" },
    { label: "En retard", value: lateCount, icon: TriangleAlert, tone: "red" },
  ];

  return (
    <div className="page-stack">
      <PageHeader
        badgeIcon={CalendarDays}
        badge="Plan de révision"
        title="Planifier une révision"
        subtitle="Organisez vos sessions d'apprentissage et suivez votre progression."
        illustration={<CalendarIllustration />}
      />

      <div className="revisions-grid">
        <div className="revisions-form-col">
          {/* key : change quand on passe d'une tâche à une autre -> le formulaire se réinitialise */}
          <TaskForm
            key={editingTask ? editingTask.id : "new"}
            editingTask={editingTask}
            onAdd={onAdd}
            onUpdate={handleUpdate}
            onCancelEdit={() => setEditingTask(null)}
          />
        </div>

        <div className="revisions-list-col">
          <section className="panel">
            <ProgressBar done={counts.terminee} total={tasks.length} />
            <div className="summary-grid">
              {summary.map((s) => (
                <div key={s.label} className={`summary-item tone-${s.tone}`}>
                  <span className="summary-ico"><s.icon size={18} aria-hidden="true" /></span>
                  <motion.span
                    key={s.value}
                    className="summary-value"
                    initial={{ y: -6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                  >
                    {s.value}
                  </motion.span>
                  <span className="summary-label">{s.label}</span>
                </div>
              ))}
            </div>
          </section>

          <WeekPlanner tasks={tasks} onSetStatus={onSetStatus} showFullLink={false} onOpenTask={openTask} />

          <section className="panel">
            <div className="panel-head wrap">
              <h2>Mes tâches</h2>
              <label className="sort-inline">
                <span>Trier :</span>
                <select className="input-su select-su input-su-sm" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="echeance">Échéance</option>
                  <option value="priorite">Priorité</option>
                </select>
              </label>
            </div>

            <TaskFilter value={filter} counts={tabCounts} onChange={setFilter} />

            {visibleTasks.length === 0 ? (
              <EmptyState
                compact
                icon={tasks.length === 0 ? CalendarPlus : ListTodo}
                title={tasks.length === 0 ? "Aucune tâche planifiée" : "Aucune tâche dans ce filtre"}
                text={
                  tasks.length === 0
                    ? "Ajoutez votre première tâche de révision avec le formulaire."
                    : "Changez d'onglet pour voir vos autres tâches."
                }
              />
            ) : (
              <ul className="task-list">
                <AnimatePresence initial={false}>
                  {visibleTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      isEditing={editingTask?.id === task.id}
                      onSetStatus={onSetStatus}
                      onEdit={openTask}
                      onDelete={setTaskToDelete}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </section>
        </div>
      </div>

      <Modal
        open={taskToDelete !== null}
        onClose={() => setTaskToDelete(null)}
        tone="danger"
        icon={<Trash2 size={22} />}
        title="Supprimer cette tâche ?"
        actions={
          <>
            <button className="btn-su btn-su-ghost" onClick={() => setTaskToDelete(null)}>Annuler</button>
            <button className="btn-su btn-su-danger" onClick={confirmDelete}>Supprimer</button>
          </>
        }
      >
        <p>« {taskToDelete?.title} » sera définitivement supprimée de votre planning.</p>
      </Modal>
    </div>
  );
}

export default Revisions;
