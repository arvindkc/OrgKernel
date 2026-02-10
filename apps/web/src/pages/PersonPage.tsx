import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getEmployee, listEmployeeAgents, type Employee } from "../api";

export function PersonPage() {
  const { employeeId = "" } = useParams();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [agents, setAgents] = useState<{ agentId: string; name: string; associationType: string }[]>([]);

  useEffect(() => {
    if (!employeeId) return;
    getEmployee(employeeId).then(setEmployee);
    listEmployeeAgents(employeeId).then((res) => setAgents(res.items));
  }, [employeeId]);

  if (!employee) return <p>Loading profile...</p>;

  return (
    <section className="section-person">
      <h1>{employee.displayName}</h1>
      <p>{employee.jobTitle}</p>
      <p className="muted">{employee.department} · {employee.location}</p>
      <h2>Associated Agents</h2>
      <div className="grid cards">
        {agents.map((agent) => (
          <article className="card" key={agent.agentId}>
            <h3>{agent.name}</h3>
            <p className="muted">{agent.associationType}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
