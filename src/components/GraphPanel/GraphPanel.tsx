"use client";

import { useCallback, useEffect, useMemo } from "react";
import ReactFlow, {
  Node,
  Edge as RFEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  NodeTypes,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import dagre from "dagre";
import { useConversationStore } from "@/store/conversationStore";
import GraphNodeCard, { TurnData } from "./GraphNodeCard";
import { ConversationNode, Edge } from "@/types";
import { GitFork } from "lucide-react";

const nodeTypes: NodeTypes = {
  conversationNode: GraphNodeCard,
};

const NODE_WIDTH = 210;
const NODE_HEIGHT = 82;

function buildLayout(
  nodes: Record<string, ConversationNode>,
  edges: Edge[],
  branches: { id: string; color: string; fork_point: string | null }[]
): { nodes: Node[]; edges: RFEdge[] } {
  const branchColorMap = new Map<string, string>();
  branches.forEach((b) => branchColorMap.set(b.id, b.color));

  const forkPoints = new Set(
    branches.filter((b) => b.fork_point).map((b) => b.fork_point!)
  );

  // --- Group into turns: pair user→assistant on same branch ---
  const paired = new Set<string>();
  const turns: TurnData[] = [];

  Object.values(nodes).forEach((aiNode) => {
    if (aiNode.role !== "assistant" || !aiNode.parent_id) return;
    const parent = nodes[aiNode.parent_id];
    if (
      !parent ||
      parent.role !== "user" ||
      parent.branch_id !== aiNode.branch_id
    )
      return;

    paired.add(aiNode.id);
    paired.add(parent.id);

    turns.push({
      turnId: aiNode.id,
      userNode: parent,
      assistantNode: aiNode,
      branchColor: branchColorMap.get(aiNode.branch_id) || "#BDC3C7",
      isForkPoint: forkPoints.has(parent.id) || forkPoints.has(aiNode.id),
      branchId: aiNode.branch_id,
    });
  });

  // Unpaired nodes (streaming placeholder, standalone user, etc.)
  Object.values(nodes).forEach((node) => {
    if (paired.has(node.id)) return;
    turns.push({
      turnId: node.id,
      userNode: node.role === "user" ? node : null,
      assistantNode: node.role === "assistant" ? node : null,
      branchColor: branchColorMap.get(node.branch_id) || "#BDC3C7",
      isForkPoint: forkPoints.has(node.id),
      branchId: node.branch_id,
    });
  });

  // Node-to-turn mapping
  const nodeToTurn = new Map<string, string>();
  turns.forEach((t) => {
    if (t.userNode) nodeToTurn.set(t.userNode.id, t.turnId);
    if (t.assistantNode) nodeToTurn.set(t.assistantNode.id, t.turnId);
  });

  // --- Dagre layout ---
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "TB", ranksep: 60, nodesep: 45 });

  turns.forEach((t) => {
    g.setNode(t.turnId, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });

  const edgeSet = new Set<string>();
  const turnEdges: { from: string; to: string; transplant: boolean }[] = [];

  edges.forEach((e) => {
    const from = nodeToTurn.get(e.from);
    const to = nodeToTurn.get(e.to);
    if (from && to && from !== to) {
      const key = `${from}-${to}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        turnEdges.push({ from, to, transplant: e.type === "transplant" });
        g.setEdge(from, to);
      }
    }
  });

  dagre.layout(g);

  // --- Build React Flow nodes/edges ---
  const rfNodes: Node[] = turns.map((turn) => {
    const pos = g.node(turn.turnId);
    return {
      id: turn.turnId,
      type: "conversationNode",
      position: {
        x: (pos?.x ?? 0) - NODE_WIDTH / 2,
        y: (pos?.y ?? 0) - NODE_HEIGHT / 2,
      },
      data: { turn },
    };
  });

  const rfEdges: RFEdge[] = turnEdges.map((te, i) => {
    const targetTurn = turns.find((t) => t.turnId === te.to);
    const color = targetTurn?.branchColor || "#BDC3C7";

    return {
      id: `e-${i}`,
      source: te.from,
      target: te.to,
      type: "default",
      style: {
        stroke: color,
        strokeWidth: 2,
        strokeDasharray: te.transplant ? "5 5" : undefined,
        opacity: te.transplant ? 0.4 : 0.65,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 10,
        height: 10,
        color,
      },
    };
  });

  return { nodes: rfNodes, edges: rfEdges };
}

export default function GraphPanel() {
  const { graph, activeNodeId, setActiveNode, openForkDialog } =
    useConversationStore();

  const layout = useMemo(
    () =>
      buildLayout(
        graph.nodes,
        graph.edges,
        graph.branches.map((b) => ({
          id: b.id,
          color: b.color,
          fork_point: b.fork_point,
        }))
      ),
    [graph.nodes, graph.edges, graph.branches]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(layout.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layout.edges);

  useEffect(() => {
    setNodes(layout.nodes);
    setEdges(layout.edges);
  }, [layout, setNodes, setEdges]);

  useEffect(() => {
    setNodes((nds) =>
      nds.map((n) => {
        const turn = n.data?.turn as TurnData | undefined;
        const isSelected =
          activeNodeId === turn?.turnId ||
          activeNodeId === turn?.userNode?.id ||
          activeNodeId === turn?.assistantNode?.id;
        return { ...n, selected: isSelected };
      })
    );
  }, [activeNodeId, setNodes]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const turn = node.data?.turn as TurnData | undefined;
      const nodeId = turn?.assistantNode?.id || turn?.userNode?.id;
      if (nodeId) setActiveNode(nodeId);
    },
    [setActiveNode]
  );

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      const turn = node.data?.turn as TurnData | undefined;
      const nodeId = turn?.assistantNode?.id || turn?.userNode?.id;
      if (nodeId) openForkDialog(nodeId);
    },
    [openForkDialog]
  );

  const nodeCount = Object.keys(graph.nodes).length;

  if (nodeCount === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50/30">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <GitFork size={22} className="text-gray-300" />
          </div>
          <div className="text-sm text-gray-400 font-medium">对话图谱</div>
          <div className="text-xs text-gray-300 mt-1">
            发送消息后，对话结构将在这里可视化
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeContextMenu={onNodeContextMenu}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#e8e8e8" gap={24} size={1} />
        <Controls position="top-right" showInteractive={false} />
        <MiniMap
          position="bottom-right"
          nodeColor={(n) => n.data?.turn?.branchColor || "#BDC3C7"}
          maskColor="rgba(250, 250, 250, 0.85)"
          style={{ width: 110, height: 70, borderRadius: 12 }}
        />
      </ReactFlow>
    </div>
  );
}
