"use client";

import { useEffect } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { searchAcrossBranches } from "@/engines/searchEngine";

export default function SearchView() {
  const {
    searchQuery,
    searchResults,
    setSearchResults,
    setActiveNode,
    graph,
  } = useConversationStore();

  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const results = searchAcrossBranches(searchQuery.trim());
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, graph.nodes, setSearchResults]);

  return (
    <div className="h-full overflow-y-auto p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        搜索{searchQuery ? `："${searchQuery}"` : ""}
      </h3>

      {searchResults.length === 0 ? (
        <div className="text-xs text-gray-300 text-center py-10">
          {searchQuery.trim().length < 2
            ? "输入至少两个字符开始搜索"
            : "未找到结果"}
        </div>
      ) : (
        <div className="space-y-1">
          <div className="text-[11px] text-gray-400 mb-2">
            找到 {searchResults.length} 条结果
          </div>
          {searchResults.map((result, i) => (
            <button
              key={i}
              className="w-full text-left p-2.5 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100"
              onClick={() => setActiveNode(result.node_id)}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: result.branch_color }}
                />
                <span className="text-[10px] font-medium text-gray-400">
                  {result.branch_name} · 第 {result.turn_index + 1} 轮
                </span>
              </div>
              <div className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                {result.snippet}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
