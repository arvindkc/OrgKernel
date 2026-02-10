import { useEffect, useRef, useState } from "react";
import { getAdoptionTrend, getPenetration } from "../api";

export function AnalyticsPage() {
  const [by, setBy] = useState("hierarchy");
  const [penetration, setPenetration] = useState<{ segment: string; penetrationRate: number }[]>([]);
  const [trend, setTrend] = useState<{ period: string; rate: number }[]>([]);
  const trendChartRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    getPenetration(by).then((res) => setPenetration(res.items));
  }, [by]);

  useEffect(() => {
    getAdoptionTrend().then((res) => setTrend(res.items));
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const render = async () => {
      if (!trendChartRef.current || trend.length === 0) return;
      const { default: Plotly } = await import("plotly.js-dist-min");
      if (isCancelled || !trendChartRef.current) return;

      const x = trend.map((point) => `${point.period}-01`);
      const y = trend.map((point) => point.rate);

      await Plotly.react(
        trendChartRef.current,
        [
          {
            type: "scatter",
            mode: "lines+markers",
            x,
            y,
            line: { color: "#3b82f6", width: 3, shape: "spline" },
            marker: { color: "#ef4444", size: 8, line: { color: "#0f172a", width: 1 } },
            fill: "tozeroy",
            fillcolor: "rgba(59,130,246,0.16)",
            hovertemplate: "%{x|%Y-%m}<br>%{y:.1%} adoption<extra></extra>"
          }
        ],
        {
          margin: { t: 20, r: 20, b: 45, l: 50 },
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(0,0,0,0)",
          font: { color: "#e2e8f0", family: "Manrope, sans-serif" },
          xaxis: {
            type: "date",
            tickformat: "%Y-%m",
            gridcolor: "rgba(148,163,184,0.20)",
            tickfont: { color: "#cbd5e1" }
          },
          yaxis: {
            tickformat: ".0%",
            range: [0, 1],
            gridcolor: "rgba(148,163,184,0.20)",
            zerolinecolor: "rgba(148,163,184,0.35)",
            tickfont: { color: "#cbd5e1" }
          }
        },
        { displayModeBar: false, responsive: true }
      );
    };

    void render();

    return () => {
      isCancelled = true;
      if (trendChartRef.current) {
        import("plotly.js-dist-min").then(({ default: Plotly }) => Plotly.purge(trendChartRef.current!));
      }
    };
  }, [trend]);

  return (
    <section className="section-analytics">
      <h1>Agent Penetration</h1>
      <p className="muted">Identify high and low agent adoption across the org.</p>
      <select className="input" value={by} onChange={(e) => setBy(e.target.value)}>
        <option value="hierarchy">By hierarchy</option>
        <option value="department">By department</option>
        <option value="manager">By manager</option>
      </select>

      <div className="grid two-col">
        <article className="card">
          <h2>Penetration by segment</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Segment</th>
                <th>Rate</th>
              </tr>
            </thead>
            <tbody>
              {penetration.map((row) => (
                <tr key={row.segment}>
                  <td>{row.segment}</td>
                  <td>{(row.penetrationRate * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>

        <article className="card">
          <h2>Adoption trend</h2>
          <div ref={trendChartRef} className="treemap" role="img" aria-label="Agent adoption trend chart" />
        </article>
      </div>
    </section>
  );
}
