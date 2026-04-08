export function Loader({ message = "Chargement…" }) {
  return (
    <div className="loader-wrapper">
      <div className="loader-spinner" />
      <span className="loader-text">{message}</span>
    </div>
  );
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-box">
      <span className="error-icon">⚠</span>
      <p className="error-text">{message}</p>
      {onRetry && <button className="error-retry" onClick={onRetry}>↺ Réessayer</button>}
    </div>
  );
}