export type Employee = {
  employeeId: string;
  displayName: string;
  workEmail: string;
  jobTitle: string;
  department: string;
  location: string;
  agentCount: number;
};

export type Hierarchy = {
  hierarchyId: string;
  name: string;
  type: string;
};

export type Agent = {
  agentId: string;
  name: string;
  category: string;
  employeeCount: number;
};

export type TreeNode = {
  nodeId: string;
  label: string;
  value?: number;
  usagePct?: number;
  isEmployee?: boolean;
  children: TreeNode[];
};

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export function listEmployees(search = "") {
  const qs = search ? `?search=${encodeURIComponent(search)}` : "";
  return getJson<{ items: Employee[] }>(`/v1/employees${qs}`);
}

export function getEmployee(employeeId: string) {
  return getJson<Employee>(`/v1/employees/${employeeId}`);
}

export function listHierarchies() {
  return getJson<{ items: Hierarchy[] }>("/v1/hierarchies");
}

export function getHierarchyTree(hierarchyId: string) {
  return getJson<{ hierarchyId: string; root: TreeNode }>(`/v1/hierarchies/${hierarchyId}/tree`);
}

export function listEmployeeAgents(employeeId: string) {
  return getJson<{ items: { agentId: string; name: string; associationType: string }[] }>(
    `/v1/employees/${employeeId}/agents`
  );
}

export function listAgents() {
  return getJson<{ items: Agent[] }>("/v1/agents");
}

export function getPenetration(by: string) {
  return getJson<{ by: string; items: { segment: string; penetrationRate: number }[] }>(
    `/v1/analytics/agent-penetration?by=${encodeURIComponent(by)}`
  );
}

export function getAdoptionTrend() {
  return getJson<{ items: { period: string; rate: number }[] }>("/v1/analytics/agent-adoption-trend");
}
