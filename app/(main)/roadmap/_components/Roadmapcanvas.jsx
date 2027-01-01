"use client";

import React, { useCallback } from "react";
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

// --- Custom Node component ---
function TurboNode({ data }) {
  return (
    <div className="p-4 rounded-xl shadow-lg bg-card text-card-foreground border border-border w-64">
      <h3 className="font-semibold text-lg">{data.title}</h3>
      <p className="text-sm text-muted-foreground mt-1">{data.description}</p>
      {data.link && (
        <a
          href={data.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-primary text-sm underline"
        >
          Learn More
        </a>
      )}
      {/* Handles */}
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

// --- Branch Node (e.g., forks in roadmap) ---
function BranchNode({ data }) {
  return (
    <div className="p-4 rounded-xl shadow-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 w-64">
      <h3 className="font-semibold text-lg text-emerald-900 dark:text-emerald-100">{data.title}</h3>
      <p className="text-sm text-emerald-700 dark:text-emerald-300 mt-1">{data.description}</p>
      {data.link && (
        <a
          href={data.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-emerald-700 dark:text-emerald-300 text-sm underline"
        >
          Learn More
        </a>
      )}
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

const nodeTypes = {
  turbo: TurboNode,
  branch: BranchNode,
};

export default function RoadmapCanvas({ nodes, edges }) {
  const [flowNodes, setNodes, onNodesChange] = useNodesState(nodes);
  const [flowEdges, setEdges, onEdgesChange] = useEdgesState(edges);

  const onConnect = useCallback(
    (params) => setEdges((eds) => [...eds, params]),
    [setEdges]
  );

  return (
    <ReactFlow
      nodes={flowNodes}
      edges={flowEdges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      fitView
      nodeTypes={nodeTypes}
    >
      <Background color="#94a3b8" gap={16} />
      <Controls />
      <MiniMap nodeStrokeWidth={3} zoomable pannable />
    </ReactFlow>
  );
}
