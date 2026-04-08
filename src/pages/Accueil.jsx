import { useEffect, useState } from "react";
import { getAnnonces } from "../utils/api";
import AnnonceCard from "../components/AnnonceCard";
import ExportBar from "../components/ExportBar";
import Pagination from "../components/Pagination";
import { Loader, ErrorMessage } from "../components/Loader";

const PAGE_SIZE = 9;   // how many annonces per page 


const CATEGORIES = ["tube", "pvc"];

export default function Accueil() {
  const [allAnnonces, setAllAnnonces] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [page, setPage]           = useState(1);

  const [catFilter, setCatFilter] = useState("all");

  // Fetch all annonces 
  useEffect(() => {
    setLoading(true);
    setError(null);
    getAnnonces()
      .then((r) => setAllAnnonces(Array.isArray(r) ? r : []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Filter by category then sort by score descending
  const filtered = allAnnonces
    .filter((a) => catFilter === "all" || a.category === catFilter)
    .slice()
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  const total      = filtered.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const annonces   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const wilayas = [...new Set(filtered.map((a) => a.localisation).filter(Boolean))].length;

  const handleCatFilter = (cat) => { setCatFilter(cat); setPage(1); };
  const handleReset = () => { setCatFilter("all"); setPage(1); };

  const hasFilter = catFilter !== "all";

  return (
    <div className="page">
      <header className="page-hero">
        <div className="hero-label">SYSTÈME ACTIF — ALGÉRIE MARCHÉS</div>
        <h1 className="hero-title">
          <span className="hero-accent"> Appels d'Offres </span>
        </h1>
        <p className="hero-sub">
          Historique des annonces scrapées. Utilisez la Recherche pour lancer un nouveau scraping.
        </p>
        <div className="hero-stats">
          <div className="stat-pill">
            <span className="stat-num">{total}</span>
            <span className="stat-label">Totale</span>
          </div>
          <div className="stat-pill">
            <span className="stat-num">{wilayas}</span>
            <span className="stat-label">Wilayas</span>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title"> Historique des Annonces</h2>
          <div className="hist-controls">
            <div className="cat-filters">
              <button
                className={`cat-btn${catFilter === "all" ? " cat-btn--active" : ""}`}
                onClick={() => handleCatFilter("all")}
              >
                Tous
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`cat-btn cat-btn--${cat}${catFilter === cat ? " cat-btn--active cat-btn--active-" + cat : ""}`}
                  onClick={() => handleCatFilter(cat)}
                >
                  ⬡ {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!loading && !error && filtered.length > 0 && (
          <ExportBar data={filtered} />
        )}

        {hasFilter && !loading && (
          <div className="results-bar">
            <span className="results-count">
              {total} résultat{total !== 1 ? "s" : ""}
              {catFilter !== "all" ? ` · ${catFilter}` : ""}
            </span>
            <button className="filter-reset-btn" onClick={handleReset}>
              ✕ Réinitialiser
            </button>
          </div>
        )}

        {loading && <Loader message="Chargement des annonces…" />}
        {error   && <ErrorMessage message={error} onRetry={() => { setLoading(true); setError(null); getAnnonces().then((r) => setAllAnnonces(Array.isArray(r) ? r : [])).catch((e) => setError(e.message)).finally(() => setLoading(false)); }} />}
        {!loading && !error && (
          <>
            {annonces.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">◌</span>
                <p>Aucune annonce pour ces filtres.</p>
              </div>
            ) : (
              <div className="cards-grid">
                {annonces.map((a, i) => (
                  <AnnonceCard key={a.id ?? a.lien ?? i} annonce={a} />
                ))}
              </div>
            )}
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </section>
    </div>
  );
}