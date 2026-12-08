import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Trash2, Library } from "lucide-react";

import PageHeader from "../components/PageHeader.jsx";
import ResourceCard from "../components/ResourceCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";

// Module 2 — Page des favoris (/favoris)
// La liste vient des props (état détenu par App et sauvegardé dans localStorage).
// Retirer un favori met à jour l'état -> React ré-affiche la page immédiatement, sans rechargement.
function Favorites({ favorites, onToggleFavorite, onClear }) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="page-stack">
      <PageHeader
        badgeIcon={Star}
        badge="Ma bibliothèque"
        title="Mes favoris"
        subtitle={
          favorites.length > 0
            ? `${favorites.length} ressource(s) sauvegardée(s) dans ce navigateur, même après fermeture.`
            : "Vos ressources prioritaires, sauvegardées dans ce navigateur."
        }
      >
        {favorites.length > 0 && (
          <button className="btn-su btn-su-ghost-danger" onClick={() => setConfirmOpen(true)}>
            <Trash2 size={16} /> Tout supprimer
          </button>
        )}
      </PageHeader>

      {favorites.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Aucun favori pour le moment"
          text="Ajoutez des ressources depuis le catalogue pour les retrouver ici rapidement."
        >
          <Link to="/ressources" className="btn-su btn-su-primary"><Library size={16} /> Parcourir le catalogue</Link>
        </EmptyState>
      ) : (
        <div className="resource-grid">

            {favorites.map((fav, i) => (
              // Sur cette page, chaque élément est forcément un favori : isFavorite={true}
              <ResourceCard key={fav.id} index={i} resource={fav} isFavorite={true} onToggleFavorite={onToggleFavorite} />
            ))}

        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        tone="danger"
        icon={<Trash2 size={22} />}
        title="Supprimer tous les favoris ?"
        actions={
          <>
            <button className="btn-su btn-su-ghost" onClick={() => setConfirmOpen(false)}>Annuler</button>
            <button
              className="btn-su btn-su-danger"
              onClick={() => {
                onClear();
                setConfirmOpen(false);
              }}
            >
              Tout supprimer
            </button>
          </>
        }
      >
        <p>Les {favorites.length} ressource(s) seront retirées de vos favoris. Les ressources restent disponibles dans le catalogue.</p>
      </Modal>
    </div>
  );
}

export default Favorites;
