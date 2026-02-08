import { useEffect, useState } from "react";
import { getHierarchyTree, listHierarchies, type Hierarchy, type TreeNode } from "../api";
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

  return (
    <section>
      <h1>Hierarchy Explorer</h1>
      <p className="muted">Switch between manager, functional, and project hierarchies.</p>
      <select
        className="input"
        value={selectedId}
        onChange={(e) => setSelectedId(e.target.value)}
      >
        {hierarchies.map((h) => (
          <option value={h.hierarchyId} key={h.hierarchyId}>
            {h.name} ({h.type})
          </option>
        ))}
      </select>
      <div className="card hierarchy-card">{tree ? <Tree node={tree} /> : "Loading hierarchy..."}</div>
    </section>
  );
}
