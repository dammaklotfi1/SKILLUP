import { TriangleAlert, RotateCcw } from "lucide-react";

// Message d'erreur réutilisable. onRetry est optionnel : le bouton n'apparaît que s'il est fourni.
function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-su" role="alert">
      <span className="error-ico"><TriangleAlert size={20} aria-hidden="true" /></span>
      <span className="error-text">{message}</span>
      {onRetry && (
        <button className="btn-su btn-su-ghost-danger" onClick={onRetry}>
          <RotateCcw size={16} /> Réessayer
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
