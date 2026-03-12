"use client";

import { useState } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { Search, GitFork, MessageSquare, X } from "lucide-react";

export default function Toolbar() {
  const {
    graph,
    selectedBranchIds,
    setAnalysisTab,
    setSearchQuery,
    searchQuery,
    setGraphTitle,
    isLoading,
  } = useConversationStore();

  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(graph.title);
  const [searchOpen, setSearchOpen] = useState(false);

  const activeBranches = graph.branches.filter((b) => b.status === "active");
  const nodeCount = Object.keys(graph.nodes).length;

  const handleTitleSubmit = () => {
    setGraphTitle(titleDraft);
    setIsEditing(false);
  };

  const handleCompare = () => {
    if (selectedBranchIds.length >= 2) {
      setAnalysisTab("compare");
    }
  };

  const handleSearch = () => {
    if (searchOpen) {
      setSearchOpen(false);
      setSearchQuery("");
    } else {
      setSearchOpen(true);
      setAnalysisTab("search");
    }
  };

  return (
    <header className="h-12 bg-white border-b border-gray-200/80 flex items-center px-5 gap-4 shrink-0">
      {/* Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center shrink-0">
          <GitFork size={14} className="text-white" />
        </div>
        {isEditing ? (
          <input
            className="text-[14px] font-semibold bg-gray-50 border border-gray-300 rounded-md px-2.5 py-1 outline-none focus:border-blue-400 w-56"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => e.key === "Enter" && handleTitleSubmit()}
            autoFocus
          />
        ) : (
          <button
            className="text-[14px] font-semibold text-gray-800 truncate hover:text-blue-600 transition-colors"
            onClick={() => {
              setTitleDraft(graph.title);
              setIsEditing(true);
            }}
          >
            {graph.title}
          </button>
        )}
      </div>

      {/* Stats pills */}
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1 text-[11px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
          <GitFork size={11} />
          {activeBranches.length} 条路径
        </span>
        <span className="flex items-center gap-1 text-[11px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
          <MessageSquare size={11} />
          {nodeCount} 轮对话
        </span>
      </div>

      <div className="flex-1" />

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center gap-1.5 text-xs text-blue-500">
          <div className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <span>思考中…</span>
        </div>
      )}

      {/* Compare button */}
      {selectedBranchIds.length >= 2 && (
        <button
          className="text-xs bg-blue-500 text-white px-3 py-1.5 rounded-lg hover:bg-blue-600 transition-colors font-medium"
          onClick={handleCompare}
        >
          对比选中的 {selectedBranchIds.length} 条路径
        </button>
      )}

      {/* Search */}
      {searchOpen ? (
        <div className="flex items-center gap-1">
          <input
            className="text-sm bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-blue-400 w-52 placeholder:text-gray-400"
            placeholder="搜索所有路径…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
          <button
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            onClick={handleSearch}
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          onClick={handleSearch}
          title="搜索 (⌘F)"
        >
          <Search size={16} />
        </button>
      )}
    </header>
  );
}
