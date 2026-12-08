import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Save, X } from "lucide-react";
import { todayISO } from "../services/dates.js";
import { STATUSES, PRIORITIES } from "../services/tasks.js";

// Valeurs initiales du formulaire : un seul objet d'état pour tous les champs.
const EMPTY_FORM = { title: "", description: "", dueDate: "", status: "a-faire", priority: "moyenne" };

// Règles de validation : renvoie un objet { champ: "message d'erreur" }.
// original : la tâche modifiée (en mode édition) -> on accepte de garder sa date d'origine.
function validate(form, original) {
  const errors = {};
  if (form.title.trim() === "") errors.title = "Le titre est obligatoire.";
  else if (form.title.trim().length < 3) errors.title = "Le titre doit contenir au moins 3 caractères.";

  if (form.description.length > 300) errors.description = "300 caractères maximum.";

  const keepsOriginalDate = original && form.dueDate === original.dueDate;
  if (form.dueDate === "") errors.dueDate = "La date limite est obligatoire.";
  else if (form.dueDate < todayISO() && !keepsOriginalDate) errors.dueDate = "La date limite ne peut pas être dans le passé.";

  return errors;
}

// Formulaire d'ajout ET de modification d'une tâche.
// editingTask : null en mode ajout, la tâche à modifier sinon.
// Le parent passe key={editingTask?.id} : React recrée le formulaire avec les bonnes valeurs.
function TaskForm({ editingTask, onAdd, onUpdate, onCancelEdit }) {
  const [form, setForm] = useState(() =>
    editingTask
      ? {
          title: editingTask.title,
          description: editingTask.description || "",
          dueDate: editingTask.dueDate,
          status: editingTask.status,
          priority: editingTask.priority || "moyenne",
        }
      : EMPTY_FORM
  );
  const [errors, setErrors] = useState({});
  const isEditing = Boolean(editingTask);

  // Un seul gestionnaire pour tous les champs grâce à l'attribut name + propriété calculée [name].
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // On efface l'erreur du champ dès que l'utilisateur le corrige.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const foundErrors = validate(form, editingTask);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return; // formulaire invalide : on s'arrête

    const data = {
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate,
      status: form.status,
      priority: form.priority,
    };
    if (isEditing) {
      onUpdate(editingTask.id, data);
    } else {
      onAdd(data);
      setForm(EMPTY_FORM); // réinitialisation après ajout
    }
  }

  return (
    <form className={`panel task-form-su ${isEditing ? "is-editing" : ""}`} onSubmit={handleSubmit} noValidate>
      <div className="panel-head">
        <h2>{isEditing ? "Modifier la tâche" : "Nouvelle tâche"}</h2>
        {isEditing && (
          <button type="button" className="icon-btn" onClick={onCancelEdit} aria-label="Annuler la modification">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="field-su">
        <label htmlFor="title">Titre <span className="req">*</span></label>
        <input
          id="title"
          name="title"
          className={`input-su ${errors.title ? "is-invalid" : ""}`}
          placeholder="Ex. Réviser les hooks React"
          value={form.title}
          onChange={handleChange}
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </div>

      <div className="field-su">
        <label htmlFor="description">Description <span className="opt">(facultative)</span></label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className={`input-su ${errors.description ? "is-invalid" : ""}`}
          placeholder="Chapitre à revoir, exercices..."
          value={form.description}
          onChange={handleChange}
        />
        <span className="field-count">{form.description.length}/300</span>
        {errors.description && <span className="field-error">{errors.description}</span>}
      </div>

      <div className="field-row">
        <div className="field-su">
          <label htmlFor="dueDate">Date limite <span className="req">*</span></label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            min={isEditing ? undefined : todayISO()}
            className={`input-su ${errors.dueDate ? "is-invalid" : ""}`}
            value={form.dueDate}
            onChange={handleChange}
            aria-invalid={Boolean(errors.dueDate)}
          />
          {errors.dueDate && <span className="field-error">{errors.dueDate}</span>}
        </div>
        <div className="field-su">
          <label htmlFor="status">Statut</label>
          <select id="status" name="status" className="input-su select-su" value={form.status} onChange={handleChange}>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="field-su">
        <legend>Priorité</legend>
        <div className="segmented">
          {PRIORITIES.map((p) => (
            <label key={p.value} className={`seg-opt prio-${p.value} ${form.priority === p.value ? "is-on" : ""}`}>
              <input
                type="radio"
                name="priority"
                value={p.value}
                checked={form.priority === p.value}
                onChange={handleChange}
              />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>

      <motion.button type="submit" className="btn-su btn-su-primary btn-su-block" whileTap={{ scale: 0.98 }}>
        {isEditing ? <><Save size={17} /> Enregistrer les modifications</> : <><Plus size={17} /> Ajouter la tâche</>}
      </motion.button>
    </form>
  );
}

export default TaskForm;
