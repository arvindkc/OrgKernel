import { useEffect, useMemo, useRef, useState } from "react";
import type { TreeNode } from "../api";

type TreemapPoint = {
  id: string;
  label: string;
  parent: string;
  value: number;
  usage: number;
  people: number;
};

type PlotlyContainer = HTMLDivElement & {
  on?: (eventName: string, callback: (event: { points?: Array<{ id?: string }> }) => void) => void;
  removeAllListeners?: (eventName?: string) => void;
};

type ResolvedNode = {
  node: TreeNode;
  effectiveUsage: number;
  effectiveValue: number;
};

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function resolveNode(node: TreeNode): ResolvedNode {
  if (!node.children?.length) {
    return {
      node,
      effectiveUsage: clamp01(node.usagePct ?? 0),
      effectiveValue: Math.max(1, node.value ?? 1)
    };
  }

  const resolvedChildren = node.children.map(resolveNode);
  const childrenValue = resolvedChildren.reduce((sum, child) => sum + child.effectiveValue, 0);
  const weightedUsage =
    childrenValue > 0
      ? resolvedChildren.reduce((sum, child) => sum + child.effectiveUsage * child.effectiveValue, 0) / childrenValue
      : 0;

  return {
    node,
    effectiveUsage: clamp01(node.usagePct ?? weightedUsage),
    effectiveValue: Math.max(childrenValue, node.value ?? childrenValue, 1)
  };
}

function buildTreemapData(root: TreeNode) {
  const points: TreemapPoint[] = [];
  const drillTargets = new Map<string, TreeNode>();

  const walk = (node: TreeNode, parentId: string, ancestryKey: string) => {
    const resolved = resolveNode(node);
    const id = ancestryKey ? `${ancestryKey}/${node.nodeId}` : node.nodeId;

    points.push({
      id,
      label: node.label,
      parent: parentId,
      value: resolved.effectiveValue,
      usage: resolved.effectiveUsage,
      people: Math.max(1, node.value ?? resolved.effectiveValue)
    });

    node.children.forEach((child) => {
      const childId = `${id}/${child.nodeId}`;
      if (child.children.length > 0) {
        drillTargets.set(childId, child);
      }
      walk(child, id, id);
    });
  };

  walk(root, "", "");

  return { points, drillTargets };
}

export function ManagerTreemap({ root }: { root: TreeNode }) {
  const containerRef = useRef<PlotlyContainer | null>(null);
  const [drillStack, setDrillStack] = useState<TreeNode[]>([root]);

  useEffect(() => {
    setDrillStack([root]);
  }, [root]);

  const currentRoot = drillStack[drillStack.length - 1] ?? root;
  const canDrillUp = drillStack.length > 1;

  const crumbText = useMemo(() => drillStack.map((node) => node.label).join(" / "), [drillStack]);

  useEffect(() => {
    let isCancelled = false;

    const render = async () => {
      if (!containerRef.current) return;
      const { default: Plotly } = await import("plotly.js-dist-min");
      if (isCancelled || !containerRef.current) return;

      const { points, drillTargets } = buildTreemapData(currentRoot);

      const data = [
        {
          type: "treemap",
          ids: points.map((point) => point.id),
          labels: points.map((point) => point.label),
          parents: points.map((point) => point.parent),
          values: points.map((point) => point.value),
          branchvalues: "total",
          marker: {
            colors: points.map((point) => point.usage),
            colorscale: [
              [0, "#ef4444"],
              [1, "#3b82f6"]
            ],
            cmin: 0,
            cmax: 1,
            showscale: true,
            colorbar: {
              title: { text: "AI adoption" },
              tickformat: ".0%",
              tickcolor: "#94a3b8",
              tickfont: { color: "#94a3b8" }
            }
          },
          hovertemplate: "%{label}<br>%{color:.0%} AI adoption<br>%{value:.0f} people<extra></extra>",
          pathbar: { visible: true },
          tiling: { pad: 4 },
          textinfo: "label"
        }
      ];

      const layout = {
        margin: { t: 10, r: 20, b: 10, l: 10 },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        font: { color: "#e2e8f0", family: "Manrope, sans-serif" }
      };

      const config = {
        displayModeBar: false,
        responsive: true
      };

      await Plotly.react(containerRef.current, data, layout, config);

      containerRef.current.removeAllListeners?.("plotly_click");
      containerRef.current.on?.("plotly_click", (event: { points?: Array<{ id?: string }> }) => {
        const pointId = event.points?.[0]?.id;
        if (!pointId) return;
        const nextRoot = drillTargets.get(pointId);
        if (!nextRoot) return;
        setDrillStack((prev) => [...prev, nextRoot]);
      });
    };

    void render();

    return () => {
      isCancelled = true;
      if (containerRef.current) {
        containerRef.current.removeAllListeners?.("plotly_click");
      }
    };
  }, [currentRoot]);

  return (
    <div>
      <div className="legend-row">
        <span className="muted">AI adoption</span>
        <div className="legend-gradient" />
        <span className="muted">Low</span>
        <span className="muted">High</span>
      </div>

      <div className="treemap-controls">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setDrillStack((prev) => prev.slice(0, -1))}
          disabled={!canDrillUp}
        >
          Back
        </button>
        <span className="muted text-mono">{crumbText}</span>
      </div>

      <div ref={containerRef} className="treemap" role="img" aria-label="Manager hierarchy treemap" />
    </div>
  );
}
