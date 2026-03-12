"use client";

import { useState } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { Edit3 } from "lucide-react";

export default function BranchHeader() {
  const { graph, activeBranchId, renameBranch } = useConversationStore();
  const branch = graph.branches.find((b) => b.id === activeBranchId);
  const [isEditing, setIsEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");

  if (!branch) return null;

  const isMainBranch = !branch.fork_point;
  if (isMainBranch && graph.branches.filter((b) => b.status === "active").length <= 1) {
    return null;
  }

  const forkNode = branch.fork_point ? graph.nodes[branch.fork_point] : null;

  const handleRename = () => {
    if (nameDraft.trim()) {
      renameBranch(branch.id, nameDraft.trim());
    }
    setIsEditing(false);
  };

  return (
    <div className="px-5 py-2 bg-gradient-to-r from-gray-50/80 to-transparent border-b border-gray-100/60">
      <div className="flex items-center gap-2">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: branch.color }}
        />
        {isEditing ? (
          <input
            className="text-[13px] font-medium bg-white border border-gray-200 rounded-md px-2 py-0.5 outline-none focus:border-blue-400"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => e.key === "Enter" && handleRename()}
            autoFocus
          />
        ) : (
          <span className="text-[13px] font-medium text-gray-700">
            {branch.name}
          </span>
        )}
        <button
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-gray-500 p-0.5 transition-opacity"
          onClick={() => {
            setNameDraft(branch.name);
            setIsEditing(true);
          }}
          title="重命名"
        >
          <Edit3 size={11} />
        </button>
        {forkNode && (
          <span className="text-[11px] text-gray-400 ml-1">
            从第 {forkNode.sequence_index + 1} 轮分叉
          </span>
        )}
      </div>
    </div>
  );
}
