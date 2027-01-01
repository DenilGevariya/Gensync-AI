"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useTheme } from "next-themes";
import { Check, CheckCircle2, Circle, ExternalLink, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { updateRoadmapProgress } from "@/actions/roadmap";

function TurboNode({ data }) {
  const done = data.isCompleted;
  return (
    <div
      className={`relative w-[264px] cursor-pointer rounded-xl border p-4 shadow-md transition-all ${
        done
          ? "border-emerald-500/70 bg-emerald-50/90 text-emerald-950 dark:border-emerald-500/60 dark:bg-emerald-950/60 dark:text-emerald-50"
          : "border-border bg-card text-card-foreground hover:border-sky-500/60"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[15px] font-semibold leading-snug">{data.title}</h3>
        {done ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />
        )}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {data.description}
      </p>
      <Handle type="target" position={Position.Top} className="!bg-sky-500" />
      <Handle type="source" position={Position.Bottom} className="!bg-sky-500" />
    </div>
  );
}

function BranchNode({ data }) {
  const done = data.isCompleted;
  return (
    <div
      className={`relative w-[264px] cursor-pointer rounded-xl border p-4 shadow-md transition-all ${
        done
          ? "border-emerald-500 bg-emerald-100/90 text-emerald-950 dark:border-emerald-400 dark:bg-emerald-950/80 dark:text-emerald-50"
          : "border-sky-300/80 bg-sky-50/90 text-sky-950 hover:border-sky-500 dark:border-sky-500/40 dark:bg-sky-950/45 dark:text-sky-100"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[15px] font-semibold leading-snug">{data.title}</h3>
        {done ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-sky-500/60" />
        )}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed opacity-80">
        {data.description}
      </p>
      <Handle type="target" position={Position.Top} className="!bg-sky-500" />
      <Handle type="source" position={Position.Bottom} className="!bg-sky-500" />
    </div>
  );
}

const nodeTypes = {
  turbo: TurboNode,
  branch: BranchNode,
};

export default function RoadmapCanvas({
  roadmapId,
  nodes,
  edges,
  initialCompleted = [],
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [completedIds, setCompletedIds] = useState(() => new Set(initialCompleted));
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [flowNodes, , onNodesChange] = useNodesState(nodes);
  const [flowEdges, setEdges, onEdgesChange] = useEdgesState(edges);

  const decoratedNodes = useMemo(
    () =>
      flowNodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          isCompleted: completedIds.has(n.id),
        },
      })),
    [flowNodes, completedIds]
  );

  const selectedNode = useMemo(
    () => decoratedNodes.find((n) => n.id === selectedNodeId) || null,
    [decoratedNodes, selectedNodeId]
  );

  const onConnect = useCallback(
    (params) => setEdges((eds) => [...eds, params]),
    [setEdges]
  );

  const handleToggleComplete = async (nodeId) => {
    if (!roadmapId || saving) return;
    const prev = new Set(completedIds);
    const next = new Set(completedIds);
    if (next.has(nodeId)) next.delete(nodeId);
    else next.add(nodeId);

    setCompletedIds(next);
    setSaving(true);
    try {
      await updateRoadmapProgress(roadmapId, Array.from(next));
      toast.success(
        next.has(nodeId) ? "Milestone marked complete" : "Marked incomplete"
      );
    } catch (err) {
      setCompletedIds(prev);
      toast.error(err.message || "Failed to save progress");
    } finally {
      setSaving(false);
    }
  };

  const totalCount = flowNodes.length || 1;
  const doneCount = flowNodes.filter((n) => completedIds.has(n.id)).length;
  const pct = Math.round((doneCount / totalCount) * 100);

  return (
    <div className="relative h-full w-full">
      {/* Progress overlay bar */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex items-center justify-between gap-3 sm:left-4 sm:right-auto sm:w-80">
        <div className="pointer-events-auto w-full rounded-xl border border-border bg-background/90 px-3.5 py-2.5 shadow-sm backdrop-blur-md">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold">Progress</span>
            <span className="tabular-nums text-muted-foreground">
              {doneCount} / {flowNodes.length} ({pct}%)
            </span>
          </div>
          <Progress value={pct} className="h-1.5" />
        </div>
      </div>

      {/* Selected Node Inspector Drawer */}
      {selectedNode && (
        <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl border border-border bg-background/95 p-4 shadow-xl backdrop-blur-md sm:bottom-auto sm:left-auto sm:right-4 sm:top-4 sm:w-80">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-sky-600 dark:text-sky-400">
                Milestone Details
              </span>
              <h4 className="mt-0.5 text-base font-semibold leading-snug">
                {selectedNode.data?.title}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              aria-label="Close milestone details"
              className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {selectedNode.data?.description && (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {selectedNode.data.description}
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <Button
              size="sm"
              disabled={saving}
              variant={completedIds.has(selectedNode.id) ? "outline" : "default"}
              onClick={() => handleToggleComplete(selectedNode.id)}
              className="w-full"
            >
              {completedIds.has(selectedNode.id) ? (
                <>
                  <Check className="mr-1.5 h-4 w-4 text-emerald-500" />
                  Completed (Undo)
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                  Mark as Completed
                </>
              )}
            </Button>

            {selectedNode.data?.link ? (
              <a
                href={selectedNode.data.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium transition-colors hover:bg-muted"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Resource
              </a>
            ) : (
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(
                  `${selectedNode.data?.title || ""} roadmap tutorial`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium transition-colors hover:bg-muted"
              >
                <Search className="h-3.5 w-3.5" />
                Search Learning Resources
              </a>
            )}
          </div>
        </div>
      )}

      <ReactFlow
        nodes={decoratedNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        onPaneClick={() => setSelectedNodeId(null)}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        nodeTypes={nodeTypes}
        colorMode={isDark ? "dark" : "light"}
      >
        <Background color={isDark ? "#334155" : "#cbd5e1"} gap={18} />
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          zoomable
          pannable
          className="!hidden sm:!block"
        />
      </ReactFlow>
    </div>
  );
}
