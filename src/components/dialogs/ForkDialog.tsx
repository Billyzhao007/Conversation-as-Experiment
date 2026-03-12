"use client";

import { useState } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { executeMultiFork } from "@/engines/multiForkEngine";
import { ForkCondition } from "@/types";
import { X, Plus, Trash2, Sparkles, ChevronDown } from "lucide-react";

export default function ForkDialog() {
  const { forkDialogOpen, forkSourceNodeId, graph, closeForkDialog } =
    useConversationStore();

  const [paths, setPaths] = useState<{ message: string; label: string }[]>([
    { message: "", label: "" },
    { message: "", label: "" },
  ]);
  const [autoCompare, setAutoCompare] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!forkDialogOpen || !forkSourceNodeId) return null;

  const sourceNode = graph.nodes[forkSourceNodeId];
  if (!sourceNode) return null;

  const sourceContent = sourceNode.content;
  const truncatedContent =
    sourceContent.length > 80
      ? sourceContent.slice(0, 80) + "…"
      : sourceContent;

  const updatePath = (index: number, field: "message" | "label", value: string) => {
    const updated = [...paths];
    updated[index] = { ...updated[index], [field]: value };
    setPaths(updated);
  };

  const addPath = () => {
    if (paths.length < 4) {
      setPaths([...paths, { message: "", label: "" }]);
    }
  };

  const removePath = (index: number) => {
    if (paths.length > 2) {
      setPaths(paths.filter((_, i) => i !== index));
    }
  };

  const canSubmit = paths.every((p) => p.message.trim()) && !isSubmitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      const conditions: ForkCondition[] = paths.map((p, i) => ({
        label: p.label.trim() || `方案 ${i + 1}`,
        prompt: p.message.trim(),
      }));
      await executeMultiFork(forkSourceNodeId, conditions, autoCompare);
      closeForkDialog();
      setPaths([
        { message: "", label: "" },
        { message: "", label: "" },
      ]);
    } catch (error) {
      console.error("Multi-fork failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const COLORS = ["#E74C3C", "#3498DB", "#2ECC71", "#F39C12"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl shadow-2xl w-[520px] max-h-[85vh] overflow-hidden flex flex-col border border-gray-100">
        {/* Header */}
        <div className="px-6 pt-5 pb-3">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-800">
                换个方式试试
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                从这个节点出发，尝试不同的回复，看看对话会怎样发展
              </p>
            </div>
            <button
              className="p-1.5 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-100 transition-colors"
              onClick={closeForkDialog}
            >
              <X size={16} />
            </button>
          </div>

          {/* Source context */}
          <div className="mt-3 p-3 bg-gray-50 rounded-xl text-xs text-gray-500 leading-relaxed">
            <span className="text-gray-400 font-medium">
              {sourceNode.role === "user" ? "你" : "AI"} 说：
            </span>
            <span className="ml-1">「{truncatedContent}」</span>
          </div>
        </div>

        {/* Path inputs */}
        <div className="flex-1 overflow-y-auto px-6 py-2 space-y-3">
          {paths.map((path, i) => (
            <div key={i} className="relative group">
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}
                />
                {showAdvanced ? (
                  <input
                    className="text-xs font-medium text-gray-500 bg-transparent outline-none border-b border-transparent focus:border-gray-300 py-0.5 flex-1"
                    placeholder={`方案 ${i + 1} 的名称（可选）`}
                    value={path.label}
                    onChange={(e) => updatePath(i, "label", e.target.value)}
                  />
                ) : (
                  <span className="text-xs font-medium text-gray-500">
                    {path.label || `方案 ${i + 1}`}
                  </span>
                )}
                {paths.length > 2 && (
                  <button
                    className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-300 hover:text-red-400 transition-all"
                    onClick={() => removePath(i)}
                    title="删除"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
              <textarea
                className="w-full text-[13px] text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-blue-400 focus:bg-white resize-none transition-colors placeholder:text-gray-400"
                placeholder="输入你的替代回复…"
                value={path.message}
                onChange={(e) => updatePath(i, "message", e.target.value)}
                rows={2}
                autoFocus={i === 0}
              />
            </div>
          ))}

          {/* Add path */}
          {paths.length < 4 && (
            <button
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-blue-500 transition-colors py-1"
              onClick={addPath}
            >
              <Plus size={13} />
              添加更多方案
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5 text-[11px] text-gray-500 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoCompare}
                  onChange={(e) => setAutoCompare(e.target.checked)}
                  className="rounded border-gray-300 text-blue-500 w-3.5 h-3.5"
                />
                生成后自动对比
              </label>
              <button
                className="text-[11px] text-gray-400 hover:text-gray-500 flex items-center gap-0.5"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                <ChevronDown
                  size={10}
                  className={`transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                />
                {showAdvanced ? "隐藏" : ""}高级选项
              </button>
            </div>
            <div className="flex gap-2">
              <button
                className="text-xs text-gray-500 px-3.5 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                onClick={closeForkDialog}
              >
                取消
              </button>
              <button
                className="text-xs bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center gap-1.5 font-medium shadow-sm transition-all"
                onClick={handleSubmit}
                disabled={!canSubmit}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    生成中…
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    开始探索
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
