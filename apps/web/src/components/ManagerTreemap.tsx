import type { TreeNode } from "../api";

type RectNode = {
  node: TreeNode;
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
};

function usageColor(usage: number, depth: number) {
  const clamped = Math.max(0, Math.min(1, usage));
  const low = { r: 245, g: 214, b: 214 };
  const high = { r: 43, g: 122, b: 89 };
  const r = Math.round(low.r + (high.r - low.r) * clamped);
  const g = Math.round(low.g + (high.g - low.g) * clamped);
  const b = Math.round(low.b + (high.b - low.b) * clamped);
  const alpha = Math.max(0.28, 0.92 - depth * 0.08);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

function layoutTreemap(node: TreeNode, x: number, y: number, width: number, height: number, depth = 0): RectNode[] {
  const rects: RectNode[] = [{ node, x, y, width, height, depth }];
  if (!node.children?.length) return rects;

  const padding = 3;
  const innerX = x + padding;
  const innerY = y + 28;
  const innerWidth = Math.max(0, width - padding * 2);
  const innerHeight = Math.max(0, height - 30 - padding);
  if (innerWidth < 20 || innerHeight < 20) return rects;

  const total = node.children.reduce((sum, child) => sum + (child.value || 1), 0) || 1;
  let cursor = 0;
  const verticalSplit = depth % 2 === 0;

  node.children.forEach((child, index) => {
    const ratio = (child.value || 1) / total;
    if (verticalSplit) {
      const childWidth = index === node.children.length - 1 ? innerWidth - cursor : Math.max(1, Math.round(innerWidth * ratio));
      rects.push(...layoutTreemap(child, innerX + cursor, innerY, childWidth, innerHeight, depth + 1));
      cursor += childWidth;
    } else {
      const childHeight = index === node.children.length - 1 ? innerHeight - cursor : Math.max(1, Math.round(innerHeight * ratio));
      rects.push(...layoutTreemap(child, innerX, innerY + cursor, innerWidth, childHeight, depth + 1));
      cursor += childHeight;
    }
  });

  return rects;
}

export function ManagerTreemap({ root }: { root: TreeNode }) {
  const viewWidth = 1200;
  const viewHeight = 700;
  const rects = layoutTreemap(root, 0, 0, viewWidth, viewHeight);

  return (
    <div>
      <div className="legend-row">
        <span className="muted">AI usage</span>
        <div className="legend-gradient" />
        <span className="muted">Low</span>
        <span className="muted">High</span>
      </div>
      <svg className="treemap" viewBox={`0 0 ${viewWidth} ${viewHeight}`} role="img" aria-label="Manager hierarchy treemap">
        {rects.map((rect) => {
          const usage = rect.node.usagePct || 0;
          const canShowName = rect.width > 120 && rect.height > 55;
          const canShowMeta = rect.width > 150 && rect.height > 76;
          return (
            <g key={`${rect.node.nodeId}-${rect.depth}-${rect.x}-${rect.y}`}>
              <rect
                x={rect.x}
                y={rect.y}
                width={Math.max(0, rect.width - 1)}
                height={Math.max(0, rect.height - 1)}
                fill={usageColor(usage, rect.depth)}
                stroke="rgba(15, 23, 42, 0.30)"
                strokeWidth="1"
                rx="4"
              />
              {canShowName && (
                <text x={rect.x + 8} y={rect.y + 18} fontSize="13" fontWeight="600" fill="#111827">
                  {rect.node.label}
                </text>
              )}
              {canShowMeta && (
                <text x={rect.x + 8} y={rect.y + 34} fontSize="11" fill="#1f2937">
                  {(usage * 100).toFixed(0)}% AI usage · {rect.node.value || 1} people
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
