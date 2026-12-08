import { Link } from "react-router-dom";
import { Compass, House } from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";

// Route "*" : affichée pour toute URL inconnue.
function NotFound() {
  return (
    <EmptyState icon={Compass} title="Page introuvable (404)" text="L'adresse demandée n'existe pas dans SkillUp.">
      <Link to="/" className="btn-su btn-su-primary"><House size={16} /> Retour à l'accueil</Link>
    </EmptyState>
  );
}

export default NotFound;
