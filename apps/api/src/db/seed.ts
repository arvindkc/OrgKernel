import { eq } from "drizzle-orm";
import { db, pool } from "./client";
import { agents, employeeAgentAssociations, employees } from "./schema";

type SeedEmployee = {
  tenantId: string;
  employeeId: string;
  displayName: string;
  workEmail: string;
  jobTitle: string;
  roleFamily: string;
  managerEmployeeId: string | null;
  orgLevel: number;
  department: string;
  location: string;
};

const tenantId = "demo";

const locations = [
  "San Francisco",
  "Seattle",
  "Austin",
  "New York",
  "Chicago",
  "Denver",
  "Boston"
];

const firstNames = [
  "Avery",
  "Jordan",
  "Taylor",
  "Riley",
  "Casey",
  "Morgan",
  "Parker",
  "Quinn",
  "Skyler",
  "Jamie",
  "Rowan",
  "Drew",
  "Alex",
  "Sam",
  "Cameron",
  "Kendall",
  "Reese",
  "Blake",
  "Payton",
  "Emerson",
  "Logan",
  "Charlie",
  "Sydney",
  "Harper",
  "Elliot",
  "Ari",
  "Noel",
  "Micah",
  "Finley",
  "River"
];

const lastNames = [
  "Patel",
  "Nguyen",
  "Chen",
  "Ortega",
  "Kim",
  "Singh",
  "Diaz",
  "Brooks",
  "Reed",
  "Shah",
  "Gupta",
  "Park",
  "Lopez",
  "Wright",
  "Jenkins",
  "Powell",
  "Santos",
  "Bennett",
  "Price",
  "Howard",
  "Morris",
  "Ross",
  "Stewart",
  "Ward",
  "Hayes",
  "Foster",
  "Ramirez",
  "Hughes",
  "Fisher",
  "Bryant",
  "Carter",
  "Mitchell",
  "Turner",
  "Phillips",
  "Campbell",
  "Parker",
  "Evans",
  "Edwards",
  "Collins",
  "Baker",
  "Rivera",
  "Cooper",
  "Richardson",
  "Cox",
  "Wood",
  "Kelly",
  "Murphy",
  "Bailey",
  "Bell",
  "Gomez",
  "Allen",
  "Choi",
  "Khan",
  "Nakamura",
  "Ibrahim",
  "Okafor",
  "Silva",
  "Costa",
  "Pereira",
  "Mendoza",
  "Torres",
  "Vargas",
  "Castro",
  "Ramos",
  "Alvarez",
  "Dominguez",
  "Molina",
  "Rojas",
  "Suarez",
  "Hernandez",
  "Cruz",
  "Sato",
  "Yamamoto",
  "Kobayashi",
  "Tanaka",
  "Suzuki",
  "Takahashi",
  "Ito",
  "Watanabe",
  "Nair",
  "Mehta",
  "Reddy",
  "Menon",
  "Bose",
  "Kulkarni",
  "Desai",
  "Malhotra",
  "Arora",
  "Bhatt",
  "Das",
  "Verma",
  "Joshi",
  "Kapoor",
  "Srinivasan",
  "Amin",
  "Farah",
  "Haddad",
  "Rahman",
  "Yousef",
  "Mahmoud",
  "Salem",
  "Aziz",
  "Suleiman",
  "Bakri",
  "Owens",
  "Perry",
  "Long",
  "Lane",
  "Dean",
  "Reid",
  "Norton",
  "Webb",
  "Keller",
  "Meyer",
  "Schmidt",
  "Klein",
  "Weber",
  "Kruger",
  "Fischer",
  "Kramer",
  "Wolff",
  "Hartmann",
  "Bauer",
  "Lefevre",
  "Moreau",
  "Roux",
  "Fontaine",
  "Laurent",
  "Mercier",
  "Chevalier",
  "Garnier",
  "Dupont",
  "Bianchi",
  "Ricci",
  "Romano",
  "Gallo",
  "Greco",
  "Bruno",
  "Marino",
  "Lombardi",
  "Conti",
  "Oliveira",
  "Fernandes",
  "Carvalho",
  "Sousa",
  "Barbosa",
  "Teixeira",
  "Araujo",
  "Ribeiro"
];

const managerSquads = [
  { department: "Platform Engineering", archetype: "platform" },
  { department: "Platform Engineering", archetype: "platform" },
  { department: "Platform Engineering", archetype: "platform" },
  { department: "Platform Engineering", archetype: "platform" },
  { department: "Product Engineering", archetype: "product" },
  { department: "Product Engineering", archetype: "product" },
  { department: "Product Engineering", archetype: "product" },
  { department: "Product Engineering", archetype: "product" },
  { department: "Data & AI", archetype: "data" },
  { department: "Data & AI", archetype: "data" },
  { department: "Data & AI", archetype: "data" },
  { department: "Data & AI", archetype: "data" }
] as const;

function pickName(index: number) {
  const first = firstNames[index % firstNames.length];
  const last = lastNames[(index * 17 + Math.floor(index / 3)) % lastNames.length];
  return `${first} ${last}`;
}

function pickLocation(index: number) {
  return locations[index % locations.length];
}

function buildEmail(name: string, employeeId: string) {
  const slug = name.toLowerCase().replace(/\s+/g, ".");
  return `${slug}.${employeeId.toLowerCase()}@orgkernel.com`;
}

function roleForArchetype(archetype: string, index: number) {
  if (archetype === "platform") {
    const cycle = [
      { jobTitle: "Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Senior Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Site Reliability Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Staff Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Security Engineer", roleFamily: "Software Engineering" }
    ];
    return cycle[index % cycle.length];
  }

  if (archetype === "product") {
    const cycle = [
      { jobTitle: "Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Senior Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Product Manager", roleFamily: "Product Management" },
      { jobTitle: "Product Designer", roleFamily: "Design" },
      { jobTitle: "Software Engineer", roleFamily: "Software Engineering" },
      { jobTitle: "Quality Engineer", roleFamily: "Software Engineering" }
    ];
    return cycle[index % cycle.length];
  }

  const cycle = [
    { jobTitle: "Data Scientist", roleFamily: "Data Science" },
    { jobTitle: "ML Engineer", roleFamily: "Data Science" },
    { jobTitle: "Analytics Engineer", roleFamily: "Data Science" },
    { jobTitle: "Data Engineer", roleFamily: "Data Science" },
    { jobTitle: "Software Engineer", roleFamily: "Software Engineering" },
    { jobTitle: "Data Scientist", roleFamily: "Data Science" },
    { jobTitle: "ML Engineer", roleFamily: "Data Science" }
  ];
  return cycle[index % cycle.length];
}

function buildEmployees(): SeedEmployee[] {
  const people: SeedEmployee[] = [];
  const usedNames = new Set<string>();
  let employeeNum = 1001;
  let nameCursor = 0;

  const nextId = () => `E-${employeeNum++}`;
  const nextName = () => {
    for (let attempts = 0; attempts < 1000; attempts += 1) {
      const candidate = pickName(nameCursor++);
      if (!usedNames.has(candidate)) {
        usedNames.add(candidate);
        return candidate;
      }
    }
    throw new Error("Unable to generate unique employee names");
  };

  const ceoId = nextId();
  const ceoName = "Avery Patel";
  usedNames.add(ceoName);
  people.push({
    tenantId,
    employeeId: ceoId,
    displayName: ceoName,
    workEmail: buildEmail(ceoName, ceoId),
    jobTitle: "Chief Executive Officer",
    roleFamily: "Leadership",
    managerEmployeeId: null,
    orgLevel: 1,
    department: "Executive",
    location: "San Francisco"
  });

  const directors = [
    { title: "Director, Platform Engineering", department: "Platform Engineering" },
    { title: "Director, Product Engineering", department: "Product Engineering" },
    { title: "Director, Data & AI", department: "Data & AI" }
  ].map((director, idx) => {
    const employeeId = nextId();
    const displayName = ["Jordan Kim", "Taylor Singh", "Morgan Chen"][idx];
    usedNames.add(displayName);
    people.push({
      tenantId,
      employeeId,
      displayName,
      workEmail: buildEmail(displayName, employeeId),
      jobTitle: director.title,
      roleFamily: "Leadership",
      managerEmployeeId: ceoId,
      orgLevel: 2,
      department: director.department,
      location: pickLocation(idx + 1)
    });
    return { employeeId, department: director.department };
  });

  const managers: { employeeId: string; department: string; archetype: string }[] = [];
  managerSquads.forEach((squad, idx) => {
    const employeeId = nextId();
    const displayName = nextName();
    const directorId =
      squad.department === "Platform Engineering"
        ? directors[0].employeeId
        : squad.department === "Product Engineering"
          ? directors[1].employeeId
          : directors[2].employeeId;

    people.push({
      tenantId,
      employeeId,
      displayName,
      workEmail: buildEmail(displayName, employeeId),
      jobTitle:
        squad.archetype === "platform"
          ? "Engineering Manager"
          : squad.archetype === "product"
            ? "Product Engineering Manager"
            : "Data Science Manager",
      roleFamily: "Management",
      managerEmployeeId: directorId,
      orgLevel: 3,
      department: squad.department,
      location: pickLocation(idx + 4)
    });
    managers.push({ employeeId, department: squad.department, archetype: squad.archetype });
  });

  managers.forEach((manager, managerIdx) => {
    for (let i = 0; i < 7; i += 1) {
      const employeeId = nextId();
      const displayName = nextName();
      const role = roleForArchetype(manager.archetype, i);

      people.push({
        tenantId,
        employeeId,
        displayName,
        workEmail: buildEmail(displayName, employeeId),
        jobTitle: role.jobTitle,
        roleFamily: role.roleFamily,
        managerEmployeeId: manager.employeeId,
        orgLevel: 4,
        department: manager.department,
        location: pickLocation(managerIdx * 7 + i + 10)
      });
    }
  });

  return people;
}

function assertHierarchyChainsToCeo(people: SeedEmployee[]) {
  const byId = new Map(people.map((p) => [p.employeeId, p]));
  const ceos = people.filter((p) => p.managerEmployeeId === null);
  if (ceos.length !== 1) {
    throw new Error(`Expected exactly one CEO/root, found ${ceos.length}`);
  }
  const ceoId = ceos[0].employeeId;

  for (const person of people) {
    if (person.employeeId === ceoId) continue;

    const seen = new Set<string>([person.employeeId]);
    let cursor = person;
    let hops = 0;
    while (cursor.managerEmployeeId !== null && hops < 20) {
      const manager = byId.get(cursor.managerEmployeeId);
      if (!manager) {
        throw new Error(`Missing manager ${cursor.managerEmployeeId} for ${cursor.employeeId}`);
      }
      if (seen.has(manager.employeeId)) {
        throw new Error(`Cycle detected in hierarchy for ${person.employeeId}`);
      }
      seen.add(manager.employeeId);
      cursor = manager;
      hops += 1;
    }

    if (cursor.employeeId !== ceoId) {
      throw new Error(`Hierarchy chain for ${person.employeeId} does not terminate at CEO`);
    }
  }
}

function buildAgents() {
  return [
    { tenantId, agentId: "A-2001", name: "Code Copilot", category: "coding" },
    { tenantId, agentId: "A-2002", name: "PR Review Agent", category: "coding" },
    { tenantId, agentId: "A-2003", name: "Incident Triage Bot", category: "support" },
    { tenantId, agentId: "A-2004", name: "HR Policy Assistant", category: "support" },
    { tenantId, agentId: "A-2005", name: "Design Critique Agent", category: "design" },
    { tenantId, agentId: "A-2006", name: "Experiment Analyst", category: "analytics" },
    { tenantId, agentId: "A-2007", name: "Roadmap Drafting Agent", category: "product" },
    { tenantId, agentId: "A-2008", name: "Data Quality Watcher", category: "analytics" },
    { tenantId, agentId: "A-2009", name: "Email/Slack Organizer Agent", category: "operations" },
    { tenantId, agentId: "A-2010", name: "Next Best Action Agent", category: "decisioning" }
  ];
}

function buildAssociations(people: SeedEmployee[]) {
  const engineeringAgents = ["A-2001", "A-2002", "A-2003", "A-2009"];
  const productAgents = ["A-2001", "A-2005", "A-2007", "A-2010"];
  const dataAgents = ["A-2001", "A-2006", "A-2008", "A-2010"];
  const leadershipAgents = ["A-2002", "A-2006", "A-2007", "A-2010"];

  const rows: {
    tenantId: string;
    employeeId: string;
    agentId: string;
    associationType: string;
  }[] = [];

  people.forEach((person, index) => {
    let set = engineeringAgents;
    if (person.department === "Product Engineering") set = productAgents;
    if (person.department === "Data & AI") set = dataAgents;
    if (person.roleFamily === "Leadership" || person.roleFamily === "Management") set = leadershipAgents;

    const primary = set[index % set.length];
    rows.push({
      tenantId,
      employeeId: person.employeeId,
      agentId: primary,
      associationType: "primary"
    });

    if (person.orgLevel <= 3 || index % 3 === 0) {
      const secondary = set[(index + 1) % set.length];
      if (secondary !== primary) {
        rows.push({
          tenantId,
          employeeId: person.employeeId,
          agentId: secondary,
          associationType: "secondary"
        });
      }
    }
  });

  return rows;
}

async function run() {
  if (!db) {
    throw new Error("DATABASE_URL is required for seeding");
  }

  const people = buildEmployees();
  const companyAgents = buildAgents();
  const associations = buildAssociations(people);
  assertHierarchyChainsToCeo(people);

  await db.delete(employeeAgentAssociations).where(eq(employeeAgentAssociations.tenantId, tenantId));
  await db.delete(agents).where(eq(agents.tenantId, tenantId));
  await db.delete(employees).where(eq(employees.tenantId, tenantId));

  await db.insert(agents).values(companyAgents);
  await db.insert(employees).values(people);
  await db.insert(employeeAgentAssociations).values(associations);

  const byRole = people.reduce<Record<string, number>>((acc, p) => {
    acc[p.roleFamily] = (acc[p.roleFamily] || 0) + 1;
    return acc;
  }, {});

  console.log(`Seeded ${people.length} employees`);
  console.log(`Seeded ${companyAgents.length} agents`);
  console.log(`Seeded ${associations.length} employee-agent associations`);
  console.log("Org shape: 1 CEO -> 3 Directors -> 12 Managers -> 84 ICs");
  console.log(`Average manager span (L3): ${(84 / 12).toFixed(1)}:1`);
  console.log("Role family distribution:", byRole);

  await pool?.end();
}

run()
  .then(() => {
    console.log("Seed completed");
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
