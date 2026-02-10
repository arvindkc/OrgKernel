import { useEffect, useMemo, useState } from "react";
import { getHierarchyTree, listHierarchies, type Hierarchy, type TreeNode } from "../api";
import { ManagerTreemap } from "../components/ManagerTreemap";
import { Tree } from "../components/Tree";

export function HierarchiesPage() {
  const [hierarchies, setHierarchies] = useState<Hierarchy[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [tree, setTree] = useState<TreeNode | null>(null);

  useEffect(() => {
    listHierarchies().then((res) => {
      setHierarchies(res.items);
      if (res.items[0]) setSelectedId(res.items[0].hierarchyId);
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    getHierarchyTree(selectedId).then((res) => setTree(res.root));
  }, [selectedId]);

  const selectedHierarchy = useMemo(
    () => hierarchies.find((item) => item.hierarchyId === selectedId),
    [hierarchies, selectedId]
  );

  return (
    <section className="section-hierarchies">
      <h1>Hierarchy Explorer</h1>
      <p className="muted">Select a hierarchy on the left to open its tree on the right.</p>

      <div className="hierarchy-layout">
        <aside className="card hierarchy-list-panel">
          {hierarchies.map((h) => (
            <button
              key={h.hierarchyId}
              type="button"
              className={h.hierarchyId === selectedId ? "hierarchy-item active" : "hierarchy-item"}
              onClick={() => setSelectedId(h.hierarchyId)}
            >
              <strong>{h.name}</strong>
              <span className="muted">{h.type}</span>
            </button>
          ))}
        </aside>

        <div className="card hierarchy-tree-panel">
          <h2>{selectedHierarchy ? selectedHierarchy.name : "Hierarchy"}</h2>
          {tree ? (
            selectedHierarchy?.hierarchyId === "H-MGR" ? (
              <ManagerTreemap root={tree} />
            ) : (
              <Tree node={tree} />
            )
          ) : (
            "Loading hierarchy..."
          )}
        </div>
      </div>
    </section>
  );
}
