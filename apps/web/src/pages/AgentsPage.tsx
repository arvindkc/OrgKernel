import { useEffect, useState } from "react";
import { listAgents, type Agent } from "../api";

export function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    listAgents().then((res) => setAgents(res.items));
  }, []);

  return (
    <section className="section-agents">
      <h1>Agent Directory</h1>
      <p className="muted">All agents available in the company and their adoption footprint.</p>
      <div className="grid cards">
        {agents.map((agent) => (
          <article className="card" key={agent.agentId}>
            <h3>{agent.name}</h3>
            <p className="muted">{agent.category}</p>
            <p className="badge">Employees using this agent: {agent.employeeCount}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
