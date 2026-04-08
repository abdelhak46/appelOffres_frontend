import { exportToJSON, exportToCSV } from "../utils/export";

export default function ExportBar({ data, filename = "appels-offres" }) {
  const isEmpty = !data || data.length === 0;
  return (
    <div className="export-bar">
      <span className="export-label">⬇ Export ({data?.length ?? 0})</span>
      <div className="export-btns">
        <button className="export-btn export-btn--json"
          onClick={() => exportToJSON(data, filename)} disabled={isEmpty}>
          { } JSON
        </button>
        <button className="export-btn export-btn--csv"
          onClick={() => exportToCSV(data, filename)} disabled={isEmpty}>
          ⊞ CSV
        </button>
      </div>
    </div>
  );
}