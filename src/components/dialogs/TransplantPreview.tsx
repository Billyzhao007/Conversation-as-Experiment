"use client";

import { useConversationStore } from "@/store/conversationStore";
import { X, ArrowRight, Copy } from "lucide-react";

export default function TransplantPreview() {
  const {
    transplantDialogOpen,
    transplantSourceNodeId,
    transplantTargetBranchId,
    graph,
    closeTransplantDialog,
    addNode,
  } = useConversationStore();

  if (
    !transplantDialogOpen ||
    !transplantSourceNodeId ||
    !transplantTargetBranchId
  )
    return null;

  const sourceNode = graph.nodes[transplantSourceNodeId];
  const targetBranch = graph.branches.find(
    (b) => b.id === transplantTargetBranchId
  );
  const sourceBranch = sourceNode
    ? graph.branches.find((b) => b.id === sourceNode.branch_id)
    : null;

  if (!sourceNode || !targetBranch || !sourceBranch) return null;

  const handleTransplant = () => {
    const nodeId = addNode(
      transplantTargetBranchId,
      sourceNode.role as "user" | "assistant",
      sourceNode.content
    );

    const state = useConversationStore.getState();
    const g = { ...state.graph };
    if (g.nodes[nodeId]) {
      g.nodes[nodeId] = {
        ...g.nodes[nodeId],
        authorship: "transplanted",
        transplant_source: transplantSourceNodeId,
      };
      g.edges.push({
        from: transplantSourceNodeId,
        to: nodeId,
        type: "transplant",
      });
    }

    closeTransplantDialog();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl shadow-2xl w-[420px] overflow-hidden border border-gray-100">
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <Copy size={14} className="text-gray-500" />
            <h2 className="text-sm font-semibold text-gray-800">
              引用到其他路径
            </h2>
          </div>
          <button
            className="p-1 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-100"
            onClick={closeTransplantDialog}
          >
            <X size={14} />
          </button>
        </div>

        <div className="px-5 pb-4 space-y-3">
          <div className="flex items-center gap-2 text-xs">
            <span
              className="px-2.5 py-1 rounded-full text-white font-medium"
              style={{ backgroundColor: sourceBranch.color }}
            >
              {sourceBranch.name}
            </span>
            <ArrowRight size={14} className="text-gray-300" />
            <span
              className="px-2.5 py-1 rounded-full text-white font-medium"
              style={{ backgroundColor: targetBranch.color }}
            >
              {targetBranch.name}
            </span>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-600 leading-relaxed whitespace-pre-wrap max-h-[200px] overflow-y-auto">
            {sourceNode.content}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 bg-gray-50/50 border-t border-gray-100">
          <button
            className="text-xs text-gray-500 px-3.5 py-2 rounded-lg hover:bg-gray-100"
            onClick={closeTransplantDialog}
          >
            取消
          </button>
          <button
            className="text-xs bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 font-medium shadow-sm flex items-center gap-1"
            onClick={handleTransplant}
          >
            <Copy size={12} />
            引用
          </button>
        </div>
      </div>
    </div>
  );
}
