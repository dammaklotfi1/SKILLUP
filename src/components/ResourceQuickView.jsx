import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Star, ExternalLink, ArrowRight, User, CalendarDays } from "lucide-react";

import Modal from "./Modal.jsx";
import Loader from "./Loader.jsx";
import ErrorMessage from "./ErrorMessage.jsx";
import { getResourceDetails, getCoverUrl } from "../services/openLibrary.js";

// Aperçu d'une ressource dans une fenêtre (sans quitter le catalogue).
// Les détails complets sont chargés à l'ouverture ; la page /ressources/:id reste disponible.
function ResourceQuickView({ resource, onClose, isFavorite, onToggleFavorite }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [coverFailed, setCoverFailed] = useState(false);
  const id = resource ? resource.id : null;

  useEffect(() => {
    if (!id) return;
    let ignore = false;
    setLoading(true);
    setError(null);
    setDetails(null);
    setCoverFailed(false);
    getResourceDetails(id)
      .then((data) => {
        if (!ignore) setDetails(data);
      })
      .catch(() => {
        if (!ignore) setError("Impossible de charger les détails de cette ressource.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  const shown = details || resource;
  const favorite = resource ? isFavorite(resource.id) : false;
  const cover = shown ? getCoverUrl(shown.coverId, "M") : null;

  return (
    <Modal open={Boolean(resource)} onClose={onClose} icon={<BookOpen size={22} />} title={shown ? shown.title : ""} wide>
      {shown && (
        <div className="qv">
          <div className="qv-cover">
            <span className="res-cover-placeholder" aria-hidden="true">{shown.title.charAt(0)}</span>
            {cover && !coverFailed && <img src={cover} alt={`Couverture de ${shown.title}`} onError={() => setCoverFailed(true)} />}
          </div>
          <div className="qv-body">
            <span className="res-chip">{shown.category}</span>
            <div className="details-meta">
              <span><User size={15} aria-hidden="true" /> {shown.author}</span>
              {shown.year && <span><CalendarDays size={15} aria-hidden="true" /> {shown.year}</span>}
            </div>
            {loading && <Loader message="Chargement de la description..." />}
            {error && <ErrorMessage message={error} />}
            {details && <p className="qv-desc">{details.description}</p>}
            {details && details.subjects.length > 0 && (
              <div className="subject-list">
                {details.subjects.slice(0, 8).map((s) => <span key={s} className="subject-chip">{s}</span>)}
              </div>
            )}
            <div className="qv-actions">
              <button className={`btn-su fav-btn ${favorite ? "is-on" : ""}`} onClick={() => onToggleFavorite(shown)} aria-pressed={favorite}>
                <Star size={16} fill={favorite ? "currentColor" : "none"} /> {favorite ? "Favori" : "Ajouter aux favoris"}
              </button>
              <Link to={`/ressources/${shown.id}`} className="btn-su btn-su-primary">
                Page complète <ArrowRight size={16} />
              </Link>
              {details && (
                <a href={details.link} target="_blank" rel="noreferrer" className="btn-su btn-su-ghost">
                  Open Library <ExternalLink size={15} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default ResourceQuickView;
