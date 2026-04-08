
import { useEffect, useState, useMemo } from "react";
import { getAnnonces, getTopRanked } from "../utils/api";
import { Loader, ErrorMessage } from "../components/Loader";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart,
  Line, ReferenceLine,
} from "recharts";

// ── Palette ──────────────────────────────────────────────────
const PALETTE = {
  green:  "#00ff88",
  cyan:   "#00ccff",
  gold:   "#ffd700",
  red:    "#ff6b6b",
  purple: "#a78bfa",
  orange: "#fb923c",
  teal:   "#34d399",
  pink:   "#f472b6",
};
const COLORS = Object.values(PALETTE);
const TICK   = { fill: "#8aab8a", fontSize: 11 };
const GRID   = "3 3";
const GCOL   = "#1a2a1a";

// ── Helpers score ─────────────────────────────────────────────

const normalizeScore = (s) => {
  if (s == null) return null;
  // In case backend ever returns 0–1 float, scale up
  return s <= 1 ? s * 100 : s;
};

const scoreColor = (s100) => {
  if (s100 == null) return "#6b9b6b";
  if (s100 >= 75)   return PALETTE.green;
  if (s100 >= 50)   return PALETTE.gold;
  return PALETTE.red;
};

// ── Tooltip custom ────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#0d1a0d", border: "1px solid #00ff8840",
      borderRadius: 6, padding: "8px 12px", fontSize: 12,
    }}>
      {label && <p style={{ color: "#8aab8a", margin: "0 0 4px" }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || PALETTE.green, margin: "2px 0" }}>
          {p.name}: {formatter ? formatter(p.value, p.name) : p.value}
        </p>
      ))}
    </div>
  );
};

// ── Section wrapper ───────────────────────────────────────────
const Section = ({ title, children, wide }) => (
  <div className={`chart-card${wide ? " chart-card--wide" : ""}`} style={{ marginBottom: 0 }}>
    <h3 className="chart-title">{title}</h3>
    {children}
  </div>
);

// ── KPI card ──────────────────────────────────────────────────
function KPICard({ label, value, icon, unit = "", color }) {
  return (
    <div className="kpi-card">
      <span className="kpi-icon">{icon}</span>
      <div className="kpi-value" style={color ? { color } : {}}>
        {value}<span className="kpi-unit">{unit}</span>
      </div>
      <div className="kpi-label">{label}</div>
    </div>
  );
}

// ── Score badge ───────────────────────────────────────────────
const ScoreBadge = ({ score }) => {
  const s = normalizeScore(score);
  return (
    <span className="score-badge" style={{ color: scoreColor(s) }}>
      {s != null ? `${s.toFixed(0)}/100` : "—"}
    </span>
  );
};

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================
export default function Statistiques() {
  const [allData, setAllData]             = useState([]);
  const [topData, setTopData]             = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error,   setError]               = useState(null);
  const [activeSection, setActiveSection] = useState("all");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getAnnonces(),
      getTopRanked(),
    ])
      .then(([annonces, top]) => {
        setAllData(Array.isArray(annonces) ? annonces : []);
        setTopData(Array.isArray(top) ? top : []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const data = useMemo(() => {
    if (activeSection === "all") return allData;
    return allData.filter((a) => a.category === activeSection);
  }, [allData, activeSection]);

  // ── KPIs ─────────────────────────────────────────────────
  const kpis = useMemo(() => {
    const total = data.length;
    // FIX: DB field is `localisation` (not `wilaya` — that's only in the Offer pydantic model)
    const wilayas  = new Set(data.map((a) => a.localisation).filter(Boolean)).size;
    const scores   = data.map((a) => normalizeScore(a.score)).filter((s) => s != null);
    const avgScore = scores.length
      ? (scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(1)
      : null;
    return { total, wilayas, avgScore };
  }, [data]);

  // ── Top 8 wilayas ─────────────────────────────────────────
  const byWilaya = useMemo(() => {
    const map = {};
    // FIX: use `localisation` (DB column name)
    data.forEach(({ localisation }) => {
      if (!localisation) return;
      map[localisation] = (map[localisation] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1]).slice(0, 8)
      .map(([name, count]) => ({ name, count }));
  }, [data]);

  // ── Distribution par catégorie ────────────────────────────
  const byCategory = useMemo(() => {
    const map = {};
    data.forEach(({ category }) => {
      if (!category) return;
      map[category] = (map[category] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [data]);

  // ── Timeline ──────────────────────────────────────────────
  const timeline = useMemo(() => {
    const map = {};
    data.forEach(({ date_publication }) => {
      if (!date_publication) return;
      // date_publication is stored as a SQL date (YYYY-MM-DD) after the backend fix
      const dateKey = String(date_publication).slice(0, 10);
      map[dateKey] = (map[dateKey] || 0) + 1;
    });
    return Object.entries(map)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .slice(-20)
      // Display as DD-MM for readability
      .map(([date, count]) => ({
        date: date.length === 10
          ? `${date.slice(8, 10)}-${date.slice(5, 7)}`
          : date.slice(0, 5),
        count,
      }));
  }, [data]);

  // ── Histogramme des scores ────────────────────────────────
  const scoreHist = useMemo(() => {
    const bins = [
      { range: "0–20",   min: 0,  max: 20,  count: 0 },
      { range: "20–40",  min: 20, max: 40,  count: 0 },
      { range: "40–60",  min: 40, max: 60,  count: 0 },
      { range: "60–75",  min: 60, max: 75,  count: 0 },
      { range: "75–90",  min: 75, max: 90,  count: 0 },
      { range: "90–100", min: 90, max: 101, count: 0 },
    ];
    data.forEach(({ score }) => {
      const s = normalizeScore(score);
      if (s == null) return;
      const bin = bins.find((b) => s >= b.min && s < b.max);
      if (bin) bin.count++;
    });
    return bins;
  }, [data]);

  // ── Score moyen par catégorie ─────────────────────────────
  const scoreByCategory = useMemo(() => {
    const map = {};
    const cnt = {};
    data.forEach(({ category, score }) => {
      const s = normalizeScore(score);
      if (!category || s == null) return;
      map[category] = (map[category] || 0) + s;
      cnt[category] = (cnt[category] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, total]) => ({ name, avg: +(total / cnt[name]).toFixed(1) }))
      .sort((a, b) => b.avg - a.avg);
  }, [data]);

  // ── Top scored — sorted by score descending ───────────────
  const topSorted = useMemo(() => {
    return [...topData]
      .sort((a, b) => (normalizeScore(b.score) ?? 0) - (normalizeScore(a.score) ?? 0))
      .slice(0, 10);
  }, [topData]);

  // ── Catégories pour tabs ──────────────────────────────────
  const categories = useMemo(
    () => [...new Set(allData.map((a) => a.category).filter(Boolean))],
    [allData]
  );

  if (loading) return <Loader message="Calcul des statistiques…" />;
  if (error)   return <ErrorMessage message={error} />;

  const tabStyle = (active) => ({
    padding: "5px 14px",
    borderRadius: 20,
    border: `1px solid ${active ? PALETTE.green : "#1a3a1a"}`,
    background: active ? "#00ff8818" : "transparent",
    color: active ? PALETTE.green : "#8aab8a",
    cursor: "pointer",
    fontSize: "0.78rem",
    fontFamily: "var(--mono)",
    transition: "all 0.15s",
  });

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">▦ Statistiques</h1>
        <p className="page-subtitle">
          Analyse de {allData.length} annonces · {kpis.wilayas} wilayas
        </p>
      </header>

      {/* ── Filtre catégorie ── */}
      {categories.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: "1.5rem" }}>
          <button style={tabStyle(activeSection === "all")}
                  onClick={() => setActiveSection("all")}>
            Toutes
          </button>
          {categories.map((c) => (
            <button key={c} style={tabStyle(activeSection === c)}
                    onClick={() => setActiveSection(c)}>
              {c}
            </button>
          ))}
        </div>
      )}

      {/* ── KPIs ── */}
      <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))" }}>
        <KPICard label="Total annonces"    value={kpis.total}           icon="⬡" />
        <KPICard label="Wilayas couvertes" value={kpis.wilayas}         icon="📍" />
        <KPICard label="Score moyen"       value={kpis.avgScore ?? "—"} icon="◈"
                 color={PALETTE.cyan} unit="/100" />
      </div>

      {/* ── Graphiques ── */}
      <div className="charts-grid">

        {/* Annonces par wilaya */}
        <Section title="Annonces par Wilaya (Top 8)" wide>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byWilaya} layout="vertical" margin={{ left: 90, right: 20 }}>
              <CartesianGrid strokeDasharray={GRID} stroke={GCOL} />
              <XAxis type="number" tick={TICK} />
              <YAxis type="category" dataKey="name" tick={TICK} width={90} />
              <Tooltip content={<CustomTooltip formatter={(v) => `${v} annonce(s)`} />} />
              <Bar dataKey="count" name="Annonces" radius={[0, 4, 4, 0]}>
                {byWilaya.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Section>

        {/* Répartition par catégorie */}
        {byCategory.length > 0 && (
          <Section title="Répartition par Catégorie">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name"
                     cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                     label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                     labelLine={{ stroke: "#1a3a1a" }}>
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#0d1a0d", border: "1px solid #00ff8840" }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px",
                          justifyContent: "center", marginTop: 8 }}>
              {byCategory.map((c, i) => (
                <span key={c.name} style={{ display: "flex", alignItems: "center",
                      gap: 5, fontSize: "0.75rem", color: "#8aab8a" }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2,
                                 background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                  {c.name} ({c.value})
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* Timeline */}
        <Section title="Publications par Date (20 dernières dates)">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={timeline}>
              <CartesianGrid strokeDasharray={GRID} stroke={GCOL} />
              <XAxis dataKey="date" tick={{ ...TICK, fontSize: 10 }} />
              <YAxis tick={TICK} allowDecimals={false} />
              <Tooltip content={<CustomTooltip formatter={(v) => `${v} annonce(s)`} />} />
              <Line type="monotone" dataKey="count" name="Annonces"
                    stroke={PALETTE.cyan} strokeWidth={2}
                    dot={{ fill: PALETTE.cyan, r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Section>

        {/* Distribution des scores */}
        <Section title="Distribution des Scores">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={scoreHist} margin={{ left: 0, right: 10 }}>
              <CartesianGrid strokeDasharray={GRID} stroke={GCOL} />
              <XAxis dataKey="range" tick={{ ...TICK, fontSize: 10 }} />
              <YAxis tick={TICK} allowDecimals={false} />
              <Tooltip content={<CustomTooltip formatter={(v) => `${v} annonce(s)`} />} />
              <Bar dataKey="count" name="Annonces" radius={[4, 4, 0, 0]}>
                {scoreHist.map((b) => (
                  <Cell key={b.range}
                        fill={b.min >= 75 ? PALETTE.green
                             : b.min >= 50 ? PALETTE.gold
                             : PALETTE.red} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 12, justifyContent: "center",
                        marginTop: 10, fontSize: "0.72rem", color: "#8aab8a" }}>
            {[["Faible < 50", PALETTE.red], ["Moyen 50–75", PALETTE.gold], ["Élevé ≥ 75", PALETTE.green]].map(([l, c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: c }} />{l}
              </span>
            ))}
          </div>
        </Section>

        {/* Score moyen par catégorie */}
        {scoreByCategory.length > 1 && (
          <Section title="Score Moyen par Catégorie">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={scoreByCategory} layout="vertical" margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray={GRID} stroke={GCOL} />
                <XAxis type="number" domain={[0, 100]} tick={TICK} />
                <YAxis type="category" dataKey="name" tick={TICK} width={60} />
                <Tooltip content={<CustomTooltip formatter={(v) => `${v}/100`} />} />
                <ReferenceLine x={50} stroke="#1a3a1a" strokeDasharray="4 2" />
                <ReferenceLine x={75} stroke="#1a4a1a" strokeDasharray="4 2" />
                <Bar dataKey="avg" name="Score moyen" radius={[0, 4, 4, 0]}>
                  {scoreByCategory.map((c) => (
                    <Cell key={c.name} fill={scoreColor(c.avg)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Section>
        )}

        {/* Top table — sorted by score */}
        {topSorted.length > 0 && (
          <Section title="◈ Top Annonces Scorées" wide>
            <div className="top-table-wrapper">
              <table className="top-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Titre</th>
                    <th>Wilaya</th>
                    <th>Catégorie</th>
                    <th>Date pub.</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {topSorted.map((a, i) => (
                    <tr key={a.id ?? a.lien ?? i}>
                      <td className="rank-cell">{i + 1}</td>
                      <td style={{ maxWidth: 260 }}>
                        {a.lien
                          ? <a href={a.lien} target="_blank" rel="noopener noreferrer"
                               style={{ color: PALETTE.cyan, textDecoration: "underline" }}>
                              {a.titre || "—"}
                            </a>
                          : (a.titre || "—")}
                      </td>
                      {/* FIX: DB column is `localisation` */}
                      <td>{a.localisation || "—"}</td>
                      <td>
                        {a.category
                          ? <span style={{
                              padding: "2px 8px", borderRadius: 12,
                              background: "#0d2a1a", border: "1px solid #1a4a1a",
                              color: PALETTE.teal, fontSize: "0.72rem",
                              fontFamily: "var(--mono)",
                            }}>{a.category}</span>
                          : "—"}
                      </td>
                      <td style={{ fontFamily: "var(--mono)", fontSize: "0.78rem" }}>
                        {a.date_publication
                          ? String(a.date_publication).slice(0, 10)
                          : "—"}
                      </td>
                      <td><ScoreBadge score={a.score} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        )}

      </div>
    </div>
  );
}