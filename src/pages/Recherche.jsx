// ============================================================
// pages/Recherche.jsx
// ============================================================
import { useState, useRef } from "react";
import { searchAnnonces } from "../utils/api";
import AnnonceCard from "../components/AnnonceCard";
import Pagination from "../components/Pagination";
import ExportBar from "../components/ExportBar";
import { ErrorMessage } from "../components/Loader";

const PAGE_SIZE = 9;

const DEFAULT_FILTERS = {
  keywords: "",
  category: "",
};

const CATEGORIES = [
  { value: "tube", label: "⬡ Tube" },
  { value: "pvc",  label: "⬡ PVC"  },
];

const SCRAPING_STEPS = [
  { icon: "🔍", text: "Connexion à Algérie Marchés..." },
  { icon: "⚙️", text: "Scraping des annonces en cours..." },
  { icon: "🧹", text: "Nettoyage et validation des données..." },
  { icon: "📊", text: "Calcul des scores de pertinence..." },
  { icon: "✅", text: "Finalisation des résultats..." },
];

export default function Recherche() {
  const [filters, setFilters]         = useState(DEFAULT_FILTERS);
  const [allResults, setAllResults]   = useState([]);   // full dataset from API
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [loading, setLoading]         = useState(false);
  const [stepIndex, setStepIndex]     = useState(0);
  const [error, setError]             = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const stepTimer                     = useRef(null);

  // ── Helpers ──────────────────────────────────────────────

  const handleFilter = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const startStepAnimation = () => {
    setStepIndex(0);
    let i = 0;
    stepTimer.current = setInterval(() => {
      i++;
      if (i < SCRAPING_STEPS.length) setStepIndex(i);
      else clearInterval(stepTimer.current);
    }, 1500);
  };

  const stopStepAnimation = () => clearInterval(stepTimer.current);

  // ── Slice helpers (client-side pagination) ───────────────

  const getPageSlice = (data, currentPage) => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return data.slice(start, start + PAGE_SIZE);
  };

  // ── Search — hits the API once, stores all results ───────

  const handleSearch = async () => {
    if (!filters.category) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);
    setPage(1);
    startStepAnimation();

    try {
      const res = await searchAnnonces(
        filters.keywords || null,
        filters.category
      );
      const data = Array.isArray(res) ? res : res.data ?? [];
      setAllResults(data);
      setTotal(data.length);
    } catch (err) {
      setError(err.message);
    } finally {
      stopStepAnimation();
      setLoading(false);
    }
  };

  // ── Reset ─────────────────────────────────────────────────

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setAllResults([]);
    setTotal(0);
    setPage(1);
    setHasSearched(false);
    setError(null);
  };

  // ── Client-side page change (no new API call) ─────────────

  const handlePageChange = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Derived values ────────────────────────────────────────

  const isEmpty      = !filters.category;
  const totalPages   = Math.ceil(total / PAGE_SIZE);
  const pagedResults = getPageSlice(allResults, page);

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">Recherche d'appels d'offres</h1>
        <p className="page-subtitle">
          Sélectionnez une catégorie et un mot-clé — le backend scrape algeriemarches.com et retourne les résultats (5-15 secondes)
        </p>
      </header>

      {/* ── Formulaire ──────────────────────────────────── */}
      <div className="search-form">

        {/* Mot-clé */}
        <div className="search-main">
          <span className="search-icon">⌕</span>
          <input
            type="text"
            name="keywords"
            value={filters.keywords}
            onChange={handleFilter}
            placeholder="Ex: mobilier bureau, travaux voirie, équipements informatiques…"
            className="search-input"
            onKeyDown={(e) => e.key === "Enter" && !isEmpty && handleSearch()}
            autoFocus
          />
          {filters.keywords && (
            <button
              className="search-clear"
              onClick={() => setFilters((p) => ({ ...p, keywords: "" }))}
              title="Effacer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Catégorie — obligatoire */}
        <div className="filters-grid" style={{ marginTop: "1rem" }}>
          <div className="filter-group">
            <label className="filter-label">
              Catégorie <span style={{ color: "var(--danger)" }}>*</span>
            </label>
            <div className="cat-btn-group">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  className={`cat-select-btn cat-select-btn--${c.value}${
                    filters.category === c.value
                      ? " cat-select-btn--active-" + c.value
                      : ""
                  }`}
                  onClick={() => setFilters((p) => ({ ...p, category: c.value }))}
                  disabled={loading}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Boutons action */}
        <div className="search-actions">
          <button
            className="search-submit"
            onClick={handleSearch}
            disabled={loading || isEmpty}
          >
            {loading ? "Scraping…" : "🚀 Lancer le scraping"}
          </button>
          {(filters.keywords || filters.category) && (
            <button
              className="search-reset-btn"
              onClick={handleReset}
              disabled={loading}
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {/* ── Loader scraping ─────────────────────────────── */}
      {loading && (
        <div className="scraping-loader">
          <div className="scraping-spinner" />
          <div className="scraping-steps">
            {SCRAPING_STEPS.map((step, i) => (
              <div
                key={i}
                className={`scraping-step ${
                  i < stepIndex     ? "step-done"
                  : i === stepIndex ? "step-active"
                  : "step-pending"
                }`}
              >
                <span className="step-icon">{step.icon}</span>
                <span className="step-text">{step.text}</span>
                {i < stepIndex && <span className="step-check">✓</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Erreur ──────────────────────────────────────── */}
      {error && <ErrorMessage message={error} onRetry={handleSearch} />}

      {/* ── État initial ─────────────────────────────────── */}
      {!loading && !hasSearched && (
        <div className="search-idle">
          <div className="idle-icon">🔎</div>
          <h3 className="idle-title">Prêt à scraper</h3>
          <p className="idle-sub">
            Sélectionnez une <strong>catégorie</strong> (obligatoire), ajoutez un mot-clé si besoin,
            puis cliquez sur <strong>Lancer le scraping</strong>.
          </p>
          <div className="idle-flow">
            {["Catégorie", "Mot-clé", "Scraping", "Nettoyage", "Résultats"].map((s, i, arr) => (
              <span key={s} className="idle-flow-item">
                <span className="idle-step">{s}</span>
                {i < arr.length - 1 && <span className="idle-arrow">→</span>}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Résultats ────────────────────────────────────── */}
      {!loading && hasSearched && !error && (
        <div className="results-section">
          <div className="results-bar">
            <span className="results-count">
              {total === 0
                ? "Aucun résultat"
                : `${total} annonce${total > 1 ? "s" : ""} trouvée${total > 1 ? "s" : ""}`}
              {filters.category && (
                <span className={`cat-badge cat-badge--${filters.category}`}>
                  ⬡ {filters.category}
                </span>
              )}
            </span>
            {total > 0 && <ExportBar data={allResults} filename="scraping-results" />}
          </div>

          {total === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">◌</span>
              <p>Aucune annonce ne correspond à ces critères.</p>
              <button className="error-retry" onClick={handleReset}>
                ↺ Modifier les critères
              </button>
            </div>
          ) : (
            <>
              <div className="cards-grid">
                {pagedResults.map((a, i) => (
                  <AnnonceCard key={a.lien ?? i} annonce={a} />
                ))}
              </div>
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}