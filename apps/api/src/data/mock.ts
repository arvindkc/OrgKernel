export const employees = [
  {
    employeeId: "E-1001",
    displayName: "Maya Chen",
    workEmail: "maya.chen@orgkernel.com",
    jobTitle: "VP Engineering",
    department: "Engineering",
    location: "San Francisco",
    agentCount: 2
  },
  {
    employeeId: "E-1002",
    displayName: "Luis Ortega",
    workEmail: "luis.ortega@orgkernel.com",
    jobTitle: "Engineering Manager",
    department: "Engineering",
    location: "Austin",
    agentCount: 1
  },
  {
    employeeId: "E-1003",
    displayName: "Riya Kapoor",
    workEmail: "riya.kapoor@orgkernel.com",
    jobTitle: "HR Director",
    department: "People",
    location: "New York",
    agentCount: 1
  }
];

export const hierarchies = [
  { hierarchyId: "H-MGR", name: "Manager Hierarchy", type: "manager" },
  { hierarchyId: "H-FUNC", name: "Functional Hierarchy", type: "functional" },
  { hierarchyId: "H-PROD", name: "Product Hierarchy", type: "project" },
  { hierarchyId: "H-AGENT", name: "Agent Hierarchy", type: "agent" }
];

export const hierarchyTrees: Record<string, { nodeId: string; label: string; children: any[] }> = {
  "H-MGR": {
    nodeId: "N1",
    label: "Avery Patel (CEO)",
    children: [
      {
        nodeId: "N2",
        label: "Jordan Kim (Director, Platform Engineering)",
        children: [{ nodeId: "N3", label: "Engineering Manager", children: [] }]
      }
    ]
  },
  "H-FUNC": {
    nodeId: "N3",
    label: "Engineering",
    children: [{ nodeId: "N4", label: "Platform Team", children: [] }]
  },
  "H-PROD": {
    nodeId: "N5",
    label: "CoreHR Product",
    children: [{ nodeId: "N6", label: "Directory Stream", children: [] }]
  },
  "H-AGENT": {
    nodeId: "N7",
    label: "Agent Ecosystem",
    children: [
      {
        nodeId: "N8",
        label: "Engineering Assistants",
        children: [
          { nodeId: "N9", label: "PR Review Agent", children: [] },
          { nodeId: "N10", label: "Code Copilot", children: [] }
        ]
      },
      {
        nodeId: "N11",
        label: "Productivity Assistants",
        children: [
          { nodeId: "N12", label: "Email/Slack Organizer Agent", children: [] },
          { nodeId: "N13", label: "Next Best Action Agent", children: [] }
        ]
      }
    ]
  }
};

export const agents = [
  { agentId: "A-2001", name: "Code Copilot", category: "coding", employeeCount: 2 },
  { agentId: "A-2002", name: "PR Review Agent", category: "coding", employeeCount: 2 },
  { agentId: "A-2003", name: "HR Policy Assistant", category: "support", employeeCount: 1 },
  { agentId: "A-2004", name: "Email/Slack Organizer Agent", category: "operations", employeeCount: 2 },
  { agentId: "A-2005", name: "Next Best Action Agent", category: "decisioning", employeeCount: 1 },
  { agentId: "A-2006", name: "Analytics Bot", category: "analytics", employeeCount: 1 }
];

export const employeeAgents: Record<string, { agentId: string; name: string; associationType: string }[]> = {
  "E-1001": [
    { agentId: "A-2001", name: "Code Copilot", associationType: "primary" },
    { agentId: "A-2002", name: "PR Review Agent", associationType: "secondary" }
  ],
  "E-1002": [
    { agentId: "A-2001", name: "Code Copilot", associationType: "primary" },
    { agentId: "A-2004", name: "Email/Slack Organizer Agent", associationType: "secondary" }
  ],
  "E-1003": [
    { agentId: "A-2003", name: "HR Policy Assistant", associationType: "primary" },
    { agentId: "A-2005", name: "Next Best Action Agent", associationType: "secondary" }
  ]
};

export const penetrationBy: Record<string, { segment: string; penetrationRate: number }[]> = {
  hierarchy: [
    { segment: "Manager Hierarchy", penetrationRate: 0.78 },
    { segment: "Functional Hierarchy", penetrationRate: 0.61 },
    { segment: "Product Hierarchy", penetrationRate: 0.42 }
  ],
  department: [
    { segment: "Engineering", penetrationRate: 0.84 },
    { segment: "People", penetrationRate: 0.56 },
    { segment: "Finance", penetrationRate: 0.31 }
  ],
  manager: [
    { segment: "Maya Chen", penetrationRate: 0.73 },
    { segment: "Riya Kapoor", penetrationRate: 0.48 }
  ]
};

export const adoptionTrend = [
  { period: "2025-10", rate: 0.29 },
  { period: "2025-11", rate: 0.37 },
  { period: "2025-12", rate: 0.44 },
  { period: "2026-01", rate: 0.52 },
  { period: "2026-02", rate: 0.58 }
];
