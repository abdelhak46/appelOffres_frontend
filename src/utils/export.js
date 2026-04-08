// ============================================================
// utils/export.js
// Export JSON et CSV — adapté aux champs réels des annonces :
// titre, prix, localisation, date_publication, lien
// ============================================================

const FIELD_LABELS = {
  id: "ID",
  titre: "Titre",
  prix: "Prix (DA)",
  localisation: "Localisation",
  date_publication: "Date de publication",
  lien: "Lien",
  score: "Score",
};

/** Télécharge les données en fichier JSON */
export function exportToJSON(data, filename = "appels-offres") {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  triggerDownload(blob, `${filename}.json`);
}

/**
 * Télécharge les données en fichier CSV
 * Utilise les labels lisibles (FIELD_LABELS) comme en-têtes
 */
export function exportToCSV(data, filename = "appels-offres") {
  if (!data || data.length === 0) return;

  const keys = Object.keys(data[0]);
  const headers = keys.map((k) => FIELD_LABELS[k] ?? k);

  const csvRows = [
    headers.join(";"), // Séparateur ; (compatible Excel français)
    ...data.map((row) =>
      keys
        .map((k) => {
          const val = row[k] ?? "";
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(";")
    ),
  ];

  // BOM UTF-8 pour compatibilité Excel
  const bom = "\uFEFF";
  const blob = new Blob([bom + csvRows.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  triggerDownload(blob, `${filename}.csv`);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}