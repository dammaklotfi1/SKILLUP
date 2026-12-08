import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, Star, ArrowRight } from "lucide-react";
import { getCoverUrl } from "../services/openLibrary.js";

// Une carte du carrousel : couverture, type, titre, auteur, domaine et bouton favori.
function CarouselCard({ resource, isFavorite, onToggleFavorite, onOpen }) {
  const cover = getCoverUrl(resource.coverId, "M");
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <motion.article className="car-card" whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
      <button type="button" className="car-cover" onClick={() => onOpen(resource)} aria-label={`Ouvrir ${resource.title}`}>
        {!loaded && <span className="res-cover-placeholder" aria-hidden="true">{resource.title.charAt(0)}</span>}
        {cover && !failed && (
          <img
            src={cover}
            alt=""
            loading="lazy"
            draggable="false"
            className={loaded ? "is-loaded" : ""}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        )}
        <span className="car-type">{isFavorite ? "Favori" : "Livre"}</span>
      </button>
      <motion.button
        type="button"
        className={`car-fav ${isFavorite ? "is-on" : ""}`}
        onClick={() => onToggleFavorite(resource)}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `Retirer ${resource.title} des favoris` : `Ajouter ${resource.title} aux favoris`}
        whileTap={{ scale: 0.8 }}
      >
        <Star size={15} fill={isFavorite ? "currentColor" : "none"} />
      </motion.button>
      <div className="car-body">
        <span className="car-cat" title={resource.category}>{resource.category}</span>
        <h3 className="car-title" title={resource.title}>{resource.title}</h3>
        <p className="car-author">{resource.author}</p>
      </div>
    </motion.article>
  );
}

// Carrousel horizontal : défilement à la molette / au doigt, glisser à la souris et flèches.
function ResourceCarousel({ items, loading, isFavorite, onToggleFavorite }) {
  const navigate = useNavigate();
  const trackRef = useRef(null);
  // Informations de glisser-déposer (useRef : pas besoin de re-rendre pendant le geste)
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  // Pendant le glisser : défilement immédiat (pas d'animation ni d'aimantation)
  const [dragging, setDragging] = useState(false);

  function scrollByCards(dir) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" });
  }

  function onPointerDown(e) {
    if (e.pointerType !== "mouse") return; // le tactile défile nativement
    drag.current = { active: true, startX: e.clientX, startScroll: trackRef.current.scrollLeft, moved: false };
    setDragging(true);
  }
  function onPointerMove(e) {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) d.moved = true;
    trackRef.current.scrollLeft = d.startScroll - dx;
  }
  function endDrag() {
    drag.current.active = false;
    setDragging(false);
  }
  // Après un glisser, on annule le clic pour ne pas ouvrir une ressource par erreur.
  function onClickCapture(e) {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  }

  return (
    <section className="glass panel-pad carousel" aria-labelledby="carousel-title">
      <div className="panel-head">
        <h2 id="carousel-title"><BookOpen size={19} aria-hidden="true" /> Mes ressources</h2>
        <Link to="/favoris" className="link-su">Tout voir <ArrowRight size={15} /></Link>
      </div>

      <div className="car-wrap">
        <button className="car-arrow left" onClick={() => scrollByCards(-1)} aria-label="Ressources précédentes"><ChevronLeft size={20} /></button>
        <div
          ref={trackRef}
          className={`car-track ${dragging ? "is-dragging" : ""}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={onClickCapture}
        >
          {loading && items.length === 0
            ? Array.from({ length: 5 }, (_, i) => <div key={i} className="car-card skel-card"><div className="skel car-skel" /></div>)
            : items.map((r) => (
                <CarouselCard
                  key={r.id}
                  resource={r}
                  isFavorite={isFavorite(r.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpen={(res) => navigate(`/ressources/${res.id}`)}
                />
              ))}
        </div>
        <button className="car-arrow right" onClick={() => scrollByCards(1)} aria-label="Ressources suivantes"><ChevronRight size={20} /></button>
      </div>
    </section>
  );
}

export default ResourceCarousel;
