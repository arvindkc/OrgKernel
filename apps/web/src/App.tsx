import { Navigate, Route, Routes } from "react-router-dom";
import { Nav } from "./components/Nav";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { AgentsPage } from "./pages/AgentsPage";
import { DirectoryPage } from "./pages/DirectoryPage";
import { HierarchiesPage } from "./pages/HierarchiesPage";
import { PersonPage } from "./pages/PersonPage";

export function App() {
  return (
    <div className="app-shell">
      <Nav />
      <main className="main-content">
        <Routes>
          <Route path="/directory" element={<DirectoryPage />} />
          <Route path="/agents" element={<AgentsPage />} />
          <Route path="/people/:employeeId" element={<PersonPage />} />
          <Route path="/hierarchies" element={<HierarchiesPage />} />
          <Route path="/analytics/agents" element={<AnalyticsPage />} />
          <Route path="*" element={<Navigate to="/directory" replace />} />
        </Routes>
      </main>
    </div>
  );
}
