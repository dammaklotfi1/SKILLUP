import { motion } from "framer-motion";

const FILTERS = [
  { value: "toutes", label: "Toutes" },
  { value: "a-faire", label: "À faire" },
  { value: "en-cours", label: "En cours" },
  { value: "terminee", label: "Terminées" },
];

// Onglets de filtre. "counts" affiche le nombre de tâches de chaque catégorie.
// L'indicateur blanc glisse d'un onglet à l'autre grâce au layoutId de Framer Motion.
function TaskFilter({ value, counts, onChange }) {
  return (
    <div className="tabs-su" role="tablist" aria-label="Filtrer les tâches">
      {FILTERS.map((f) => {
        const active = value === f.value;
        return (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`tab-su ${active ? "is-active" : ""}`}
            onClick={() => onChange(f.value)}
          >
            {active && (
              <motion.span layoutId="tab-indicator" className="tab-indicator" transition={{ type: "spring", stiffness: 450, damping: 35 }} />
            )}
            <span className="tab-label">{f.label}</span>
            <span className="tab-count">{counts[f.value]}</span>
          </button>
        );
      })}
    </div>
  );
}

export default TaskFilter;
