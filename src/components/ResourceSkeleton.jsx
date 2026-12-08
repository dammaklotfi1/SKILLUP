// Cartes "squelettes" affichées pendant le chargement : elles ont la forme des vraies cartes,
// ce qui évite que la page "saute" quand les résultats arrivent.
function ResourceSkeleton({ count = 8 }) {
  // Array.from crée un tableau de "count" éléments pour pouvoir utiliser map().
  return (
    <div className="resource-grid" role="status" aria-label="Chargement des ressources">
      {Array.from({ length: count }, (_, i) => (
        <div className="res-card skeleton-card" key={i} aria-hidden="true">
          <div className="skel skel-cover" />
          <div className="res-body">
            <div className="skel skel-chip" />
            <div className="skel skel-line" />
            <div className="skel skel-line short" />
            <div className="skel skel-btns" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default ResourceSkeleton;
