import { useNavigate } from "react-router-dom";

export default function AnnonceCard({ annonce }) {
  const navigate = useNavigate();

  const score = annonce.score ?? null;
  const scoreColor =
    score === null   ? "#6b7280"
    : score >= 0.75  ? "#16a34a"
    : score >= 0.50  ? "#d97706"
    : "#dc2626";

  const scoreLabel =
    score === null   ? null
    : score >= 0.75  ? "Élevé"
    : score >= 0.50  ? "Moyen"
    : "Faible";



  return (
    <div
      className="annonce-card"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter"}
    >
      {/* Score badge — en haut à droite */}
      {score !== null && (
        <div className="card-score-badge" style={{ background: scoreColor + "18", color: scoreColor, borderColor: scoreColor + "40" }}>
          <span className="card-score-dot" style={{ background: scoreColor }} />
          {scoreLabel} · {(score * 100).toFixed(0)}%
        </div>
      )}

      {/* Titre */}
      <h3 className="card-title">{annonce.titre || "Sans titre"}</h3>

      {/* Métadonnées */}
      <div className="card-meta">
        {annonce.localisation && (
          <span className="meta-chip">
            <span className="meta-chip-icon">📍</span>
            {annonce.localisation}
          </span>
        )}
        {annonce.date_publication && (
          <span className="meta-chip">
            <span className="meta-chip-icon">🗓</span>
            {annonce.date_publication}
          </span>
        )}
        
      </div>

      {/* Lien externe */}
      {annonce.lien && (
        <a
          href={annonce.lien}
          target="_blank"
          rel="noopener noreferrer"
          className="card-link"
        >
         voir l'annonce
        </a>
      )}
    </div>
  );
}