import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Eye } from "lucide-react";
import { getCoverUrl } from "../services/openLibrary.js";

// Carte d'une ressource. Elle affiche ses props et prévient le parent quand on clique
// sur le bouton favori (callback onToggleFavorite) : elle ne modifie pas les favoris elle-même.
// onQuickView (facultatif) : si fourni, le bouton « Détails » ouvre un aperçu au lieu de changer de page.
function ResourceCard({ resource, isFavorite, onToggleFavorite, onQuickView, index = 0 }) {
  const cover = getCoverUrl(resource.coverId, "M");
  // État local d'affichage : l'image est-elle chargée ? a-t-elle échoué ?
  const [coverLoaded, setCoverLoaded] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  const meta = [resource.year, resource.editions ? `${resource.editions} éd.` : null].filter(Boolean).join(" · ");

  return (
    <motion.article
      className="res-card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 11) * 0.03 }}
      layout="position"
    >
      <Link to={`/ressources/${resource.id}`} className="res-cover" aria-label={`Détails : ${resource.title}`}>
        {/* La lettre reste visible tant que la couverture n'est pas arrivée (ou si elle n'existe pas) */}
        {!coverLoaded && <span className="res-cover-placeholder" aria-hidden="true">{resource.title.charAt(0)}</span>}
        {cover && !coverFailed && (
          <img
            src={cover}
            alt={`Couverture de ${resource.title}`}
            loading="lazy"
            className={coverLoaded ? "is-loaded" : ""}
            onLoad={() => setCoverLoaded(true)}
            onError={() => setCoverFailed(true)}
          />
        )}
      </Link>

      <div className="res-body">
        <span className="res-chip" title={resource.category}>{resource.category}</span>
        <h3 className="res-title" title={resource.title}>{resource.title}</h3>
        <p className="res-author">{resource.author}</p>
        {meta && <p className="res-meta">{meta}</p>}

        <div className="res-actions">
          {onQuickView ? (
            <button type="button" className="btn-su btn-su-outline btn-su-sm" onClick={() => onQuickView(resource)}>
              <Eye size={15} aria-hidden="true" /> Détails
            </button>
          ) : (
            <Link to={`/ressources/${resource.id}`} className="btn-su btn-su-outline btn-su-sm">
              <Eye size={15} aria-hidden="true" /> Détails
            </Link>
          )}
          <motion.button
            type="button"
            className={`btn-su btn-su-sm fav-btn ${isFavorite ? "is-on" : ""}`}
            onClick={() => onToggleFavorite(resource)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Retirer ${resource.title} des favoris` : `Ajouter ${resource.title} aux favoris`}
            whileTap={{ scale: 0.9 }}
          >
            <motion.span
              key={isFavorite ? "on" : "off"}
              initial={{ scale: 0.6, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              className="fav-ico"
            >
              <Star size={15} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
            </motion.span>
            {isFavorite ? "Favori" : "Ajouter"}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

export default ResourceCard;
