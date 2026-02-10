import { useEffect, useState } from "react";
import { getAdoptionTrend, getPenetration } from "../api";

export function AnalyticsPage() {
  const [by, setBy] = useState("hierarchy");
  const [penetration, setPenetration] = useState<{ segment: string; penetrationRate: number }[]>([]);
  const [trend, setTrend] = useState<{ period: string; rate: number }[]>([]);

  useEffect(() => {
    getPenetration(by).then((res) => setPenetration(res.items));
  }, [by]);

  useEffect(() => {
    getAdoptionTrend().then((res) => setTrend(res.items));
  }, []);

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
          <ul>
            {trend.map((point) => (
              <li key={point.period}>{point.period}: {(point.rate * 100).toFixed(1)}%</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
