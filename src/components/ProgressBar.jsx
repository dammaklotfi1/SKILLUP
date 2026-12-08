import { motion } from "framer-motion";

// Barre de progression : le pourcentage est CALCULÉ à partir des props (état dérivé),
// il n'est pas stocké dans un state séparé -> toujours synchronisé avec la liste des tâches.
// La largeur est animée par Framer Motion à chaque changement.
function ProgressBar({ done, total, showLabel = true }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className="progress-su-wrap">
      {showLabel && (
        <div className="progress-su-head">
          <span>Progression</span>
          <strong>{percent}%</strong>
        </div>
      )}
      <div
        className="progress-su"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progression des révisions"
      >
        <motion.div
          className="progress-su-fill"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      {showLabel && (
        <div className="progress-su-foot">{done} sur {total} tâche(s) terminée(s)</div>
      )}
    </div>
  );
}

export default ProgressBar;
