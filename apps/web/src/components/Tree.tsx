import type { TreeNode } from "../api";

export function Tree({ node }: { node: TreeNode }) {
  return (
    <ul className="tree">
      <li>
        <span className="tree-node">{node.label}</span>
        {node.children.length > 0 && (
          <div className="tree-children">
            {node.children.map((child) => (
              <Tree key={child.nodeId} node={child} />
            ))}
          </div>
        )}
      </li>
    </ul>
  );
}
