export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const getPages = () => {
    const pages = [];
    const delta = 2;
    const start = Math.max(1, currentPage - delta);
    const end   = Math.min(totalPages, currentPage + delta);
    if (start > 1) { pages.push(1); if (start > 2) pages.push("..."); }
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages) { if (end < totalPages - 1) pages.push("..."); pages.push(totalPages); }
    return pages;
  };

  return (
    <div className="pagination">
      <button className="page-btn" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
        ← Préc.
      </button>
      {getPages().map((page, i) =>
        page === "..." ? (
          <span key={`e${i}`} className="page-ellipsis">…</span>
        ) : (
          <button key={page}
            className={`page-btn ${page === currentPage ? "page-btn--active" : ""}`}
            onClick={() => onPageChange(page)}>
            {page}
          </button>
        )
      )}
      <button className="page-btn" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
        Suiv. →
      </button>
      <span className="page-info">Page {currentPage} / {totalPages}</span>
    </div>
  );
}