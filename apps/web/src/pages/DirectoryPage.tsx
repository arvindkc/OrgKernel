import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listEmployees, type Employee } from "../api";

export function DirectoryPage() {
  const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    listEmployees(search).then((res) => setEmployees(res.items));
  }, [search]);

  return (
    <section className="section-directory">
      <h1>Employee Directory</h1>
      <p className="muted">Search people, roles, and teams.</p>
      <input
        className="input"
        placeholder="Search by name, title, department"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="grid cards">
        {employees.map((employee) => (
          <article className="card" key={employee.employeeId}>
            <h3>{employee.displayName}</h3>
            <p>{employee.jobTitle}</p>
            <p className="muted">{employee.department} · {employee.location}</p>
            <p className="muted">{employee.workEmail}</p>
            <p className="badge">Agents used: {employee.agentCount}</p>
            <Link to={`/people/${employee.employeeId}`}>View profile</Link>
          </article>
        ))}
      </div>
    </section>
  );
}
