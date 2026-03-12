"use client";

import { useConversationStore } from "@/store/conversationStore";
import { Plus } from "lucide-react";

export default function BranchTabBar() {
  const {
    graph,
    activeBranchId,
    selectedBranchIds,
    setActiveBranch,
    toggleBranchSelection,
    openForkDialog,
  } = useConversationStore();

  const activeBranches = graph.branches.filter((b) => b.status === "active");
  const activeBranch = graph.branches.find((b) => b.id === activeBranchId);

  const handleTabClick = (branchId: string, e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey) {
      toggleBranchSelection(branchId);
    } else {
      setActiveBranch(branchId);
    }
  };

  const handleNewBranch = () => {
    if (activeBranch?.head) {
      openForkDialog(activeBranch.head);
    }
  };

  const getNodeCount = (branchId: string) => {
    return Object.values(graph.nodes).filter((n) => n.branch_id === branchId)
      .length;
  };

  if (activeBranches.length <= 1) {
    return null;
  }

  return (
    <div className="flex items-center border-b border-gray-100 bg-white/80 overflow-x-auto shrink-0 px-1">
      {activeBranches.map((branch) => {
        const isActive = branch.id === activeBranchId;
        const isSelected = selectedBranchIds.includes(branch.id);
        const nodeCount = getNodeCount(branch.id);

        return (
          <button
            key={branch.id}
            className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium transition-all whitespace-nowrap
              ${isActive
                ? "text-gray-800"
                : isSelected
                  ? "text-blue-600 bg-blue-50/50"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            onClick={(e) => handleTabClick(branch.id, e)}
            title="按住 ⌘ 点击可选中多条路径进行对比"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white"
              style={{ backgroundColor: branch.color }}
            />
            <span className="truncate max-w-[100px]">{branch.name}</span>
            <span className="text-gray-300 text-[10px]">{nodeCount}</span>
            {isActive && (
              <div
                className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full"
                style={{ backgroundColor: branch.color }}
              />
            )}
            {isSelected && !isActive && (
              <div className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-blue-300" />
            )}
          </button>
        );
      })}

      <button
        className="flex items-center gap-1 px-2.5 py-2 text-gray-300 hover:text-gray-500 transition-colors"
        onClick={handleNewBranch}
        title="从当前位置分叉"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
