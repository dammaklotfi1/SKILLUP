import { useState } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { CATEGORIES, SORTS } from "../services/openLibrary.js";

// Formulaire de recherche CONTRÔLÉ : la valeur du champ est pilotée par l'état "text".
// - onSearch(motCle)        : appelé à la soumission du formulaire
// - onCategoryChange(dom.)  : appelé dès que l'utilisateur change de domaine
// - onSortChange(tri)       : appelé dès que l'utilisateur change le tri
// - onClear()               : remet tous les filtres à zéro
function SearchBar({ initialKeyword, category, sort, onSearch, onCategoryChange, onSortChange, onClear }) {
  const [text, setText] = useState(initialKeyword);
  const [error, setError] = useState("");
  const hasFilters = initialKeyword || category || sort;

  function handleSubmit(e) {
    e.preventDefault(); // empêche le rechargement de la page
    const keyword = text.trim();
    if (keyword.length === 1) {
      setError("Saisissez au moins 2 caractères.");
      return;
    }
    setError("");
    onSearch(keyword);
  }

  return (
    <form className="filter-bar" onSubmit={handleSubmit} noValidate>
      <div className="fb-field fb-search">
        <label htmlFor="keyword" className="visually-hidden">Mot-clé</label>
        <Search size={18} className="fb-icon" aria-hidden="true" />
        <input
          id="keyword"
          type="search"
          className={`input-su with-icon ${error ? "is-invalid" : ""}`}
          placeholder="Rechercher par titre, sujet, auteur..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "keyword-error" : undefined}
        />
        {error && <span id="keyword-error" className="field-error">{error}</span>}
      </div>

      <div className="fb-field">
        <label htmlFor="category" className="fb-label">Domaine</label>
        <select id="category" className="input-su select-su" value={category} onChange={(e) => onCategoryChange(e.target.value)}>
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
      </div>

      <div className="fb-field">
        <label htmlFor="sort" className="fb-label">Trier par</label>
        <select id="sort" className="input-su select-su" value={sort} onChange={(e) => onSortChange(e.target.value)}>
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="fb-actions">
        <button type="submit" className="btn-su btn-su-primary">
          <SlidersHorizontal size={16} aria-hidden="true" /> Rechercher
        </button>
        {hasFilters && (
          <button type="button" className="btn-su btn-su-ghost" onClick={onClear}>
            <X size={16} aria-hidden="true" /> Effacer
          </button>
        )}
      </div>

      {/* Catégories en raccourci : même état que la liste "Domaine" */}
      <div className="cat-chips" role="group" aria-label="Catégories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            type="button"
            className={`cat-chip ${category === cat.value ? "is-on" : ""}`}
            aria-pressed={category === cat.value}
            onClick={() => onCategoryChange(cat.value)}
          >
            {cat.value === "" ? "Tout" : cat.label}
          </button>
        ))}
      </div>
    </form>
  );
}

export default SearchBar;
