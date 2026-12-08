import { LoaderCircle } from "lucide-react";

// Indicateur de chargement réutilisable.
// role="status" permet aux lecteurs d'écran d'annoncer le chargement (accessibilité).
function Loader({ message = "Chargement..." }) {
  return (
    <div className="loader-su" role="status">
      <LoaderCircle size={30} className="spin" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export default Loader;
