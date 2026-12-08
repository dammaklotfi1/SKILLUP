import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Star, ExternalLink, User, CalendarDays } from "lucide-react";

import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { getResourceDetails, getCoverUrl } from "../services/openLibrary.js";

// Module 1 — Vue détaillée d'une ressource (route dynamique /ressources/:id)
function ResourceDetails({ isFavorite, onToggleFavorite }) {
  const { id } = useParams(); // récupère ":id" depuis l'URL, ex. /ressources/OL45883W -> "OL45883W"
  const navigate = useNavigate();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    let ignore = false; // évite de mettre à jour l'état si on a déjà quitté / changé de ressource

    async function load() {
      setLoading(true);
      setError(null);
      setCoverFailed(false);
      try {
        const data = await getResourceDetails(id);
        if (!ignore) setResource(data);
      } catch (err) {
        if (!ignore) {
          setError(
            err.response && err.response.status === 404
              ? "Cette ressource n'existe pas ou a été supprimée."
              : "Impossible de charger les détails. Vérifiez votre connexion."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [id, retry]); // nouvel id dans l'URL -> nouvelle requête

  if (loading) return <Loader message="Chargement des détails..." />;

  if (error) {
    return (
      <div className="page-stack">
        <ErrorMessage message={error} onRetry={() => setRetry((r) => r + 1)} />
        <div><Link to="/ressources" className="btn-su btn-su-outline"><ArrowLeft size={16} /> Retour au catalogue</Link></div>
      </div>
    );
  }

  const cover = getCoverUrl(resource.coverId, "L");
  const favorite = isFavorite(resource.id);

  return (
    <article className="page-stack">
      {/* navigate(-1) = bouton "Précédent" du navigateur : on garde la recherche précédente */}
      <div>
        <button className="btn-su btn-su-ghost" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Retour
        </button>
      </div>

      <div className="details-su panel">
        <motion.div
          className="details-cover-su"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          {cover && !coverFailed ? (
            <img src={cover} alt={`Couverture de ${resource.title}`} onError={() => setCoverFailed(true)} />
          ) : (
            <div className="res-cover-placeholder big">{resource.title.charAt(0)}</div>
          )}
        </motion.div>

        <div className="details-body">
          <span className="res-chip">{resource.category}</span>
          <h1 className="details-title">{resource.title}</h1>
          <div className="details-meta">
            <span><User size={16} aria-hidden="true" /> {resource.author}</span>
            {resource.year && <span><CalendarDays size={16} aria-hidden="true" /> {resource.year}</span>}
          </div>

          <div className="details-actions">
            <motion.button
              className={`btn-su fav-btn btn-su-lg ${favorite ? "is-on" : ""}`}
              onClick={() => onToggleFavorite(resource)}
              aria-pressed={favorite}
              whileTap={{ scale: 0.95 }}
            >
              <Star size={17} fill={favorite ? "currentColor" : "none"} aria-hidden="true" />
              {favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            </motion.button>
            <a className="btn-su btn-su-outline btn-su-lg" href={resource.link} target="_blank" rel="noreferrer">
              Voir sur Open Library <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>

          <h2 className="details-h2">Description</h2>
          <p className="details-desc">{resource.description}</p>

          {resource.subjects.length > 0 && (
            <>
              <h2 className="details-h2">Sujets</h2>
              <div className="subject-list">
                {resource.subjects.map((subject) => (
                  <span key={subject} className="subject-chip">{subject}</span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default ResourceDetails;
