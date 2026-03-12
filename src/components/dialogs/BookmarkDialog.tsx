"use client";

import { useState } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { BookmarkCategory } from "@/types";
import { X, Star } from "lucide-react";

const CATEGORIES: { id: BookmarkCategory; label: string; color: string }[] = [
  { id: "decision_point", label: "关键决策", color: "#8E44AD" },
  { id: "milestone", label: "里程碑", color: "#2ECC71" },
  { id: "needs_revision", label: "待改进", color: "#E74C3C" },
  { id: "good_result", label: "效果好", color: "#3498DB" },
  { id: "custom", label: "自定义", color: "#F1C40F" },
];

export default function BookmarkDialog() {
  const {
    bookmarkDialogOpen,
    bookmarkTargetNodeId,
    graph,
    closeBookmarkDialog,
    addBookmark,
  } = useConversationStore();

  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<BookmarkCategory>("good_result");

  if (!bookmarkDialogOpen || !bookmarkTargetNodeId) return null;

  const node = graph.nodes[bookmarkTargetNodeId];
  if (!node) return null;

  const selectedCat = CATEGORIES.find((c) => c.id === category)!;

  const handleSubmit = () => {
    addBookmark({
      node_id: bookmarkTargetNodeId,
      label: label.trim() || selectedCat.label,
      category,
      color: selectedCat.color,
    });
    setLabel("");
    closeBookmarkDialog();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl shadow-2xl w-[360px] overflow-hidden border border-gray-100">
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <Star size={15} className="text-amber-400" />
            <h2 className="text-sm font-semibold text-gray-800">收藏此节点</h2>
          </div>
          <button
            className="p-1 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-100"
            onClick={closeBookmarkDialog}
          >
            <X size={14} />
          </button>
        </div>

        <div className="px-5 pb-4 space-y-3">
          <input
            className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 outline-none focus:border-blue-400 focus:bg-white placeholder:text-gray-400 transition-colors"
            placeholder="添加备注（可选）"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            autoFocus
          />

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium
                  ${category === cat.id
                    ? "text-white border-transparent shadow-sm"
                    : "text-gray-500 border-gray-200 hover:border-gray-300"
                  }`}
                style={
                  category === cat.id
                    ? { backgroundColor: cat.color }
                    : undefined
                }
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 bg-gray-50/50 border-t border-gray-100">
          <button
            className="text-xs text-gray-500 px-3.5 py-2 rounded-lg hover:bg-gray-100"
            onClick={closeBookmarkDialog}
          >
            取消
          </button>
          <button
            className="text-xs bg-amber-500 text-white px-4 py-2 rounded-lg hover:bg-amber-600 font-medium shadow-sm"
            onClick={handleSubmit}
          >
            收藏
          </button>
        </div>
      </div>
    </div>
  );
}
