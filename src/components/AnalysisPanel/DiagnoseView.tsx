"use client";

import { useState } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { diagnoseBranch } from "@/engines/diagnoseEngine";
import { NodeID } from "@/types";
import { CheckCircle, XCircle, Loader2, GitFork, Star } from "lucide-react";

export default function DiagnoseView() {
  const {
    graph,
    activeBranchId,
    diagnoseResult,
    setDiagnoseResult,
    isLoading,
    setIsLoading,
    openForkDialog,
    openBookmarkDialog,
  } = useConversationStore();

  const [qualityIssue, setQualityIssue] = useState("");
  const [goodNode, setGoodNode] = useState<NodeID | null>(null);
  const [badNode, setBadNode] = useState<NodeID | null>(null);
  const [step, setStep] = useState<"setup" | "running" | "result">("setup");

  const branch = graph.branches.find((b) => b.id === activeBranchId);
  const allNodes = branch
    ? useConversationStore.getState().getNodesForBranch(branch.id)
    : [];

  const handleRun = async () => {
    if (!activeBranchId || !qualityIssue || !goodNode || !badNode) return;
    setStep("running");
    setIsLoading(true);
    try {
      const result = await diagnoseBranch(
        activeBranchId,
        qualityIssue,
        goodNode,
        badNode
      );
      setDiagnoseResult(result);
      setStep("result");
    } catch (error) {
      console.error("Diagnose failed:", error);
      setStep("setup");
    } finally {
      setIsLoading(false);
    }
  };

  if (!branch) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        请先选择一条路径
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        诊断路径：
        <span style={{ color: branch.color }}> ● {branch.name}</span>
      </h3>

      {step === "setup" && (
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              哪里出了问题？
            </label>
            <input
              className="w-full text-sm bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 outline-none focus:border-blue-400 focus:bg-white placeholder:text-gray-400"
              placeholder="例如：对话开始跑题了"
              value={qualityIssue}
              onChange={(e) => setQualityIssue(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                哪里还是好的？
              </label>
              <select
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-2 outline-none"
                value={goodNode || ""}
                onChange={(e) => setGoodNode(e.target.value || null)}
              >
                <option value="">选择…</option>
                {allNodes.map((n, i) => (
                  <option key={n.id} value={n.id}>
                    第 {i + 1} 轮 ({n.role === "user" ? "你" : "AI"})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                哪里已经不好了？
              </label>
              <select
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-2 outline-none"
                value={badNode || ""}
                onChange={(e) => setBadNode(e.target.value || null)}
              >
                <option value="">选择…</option>
                {allNodes.map((n, i) => (
                  <option key={n.id} value={n.id}>
                    第 {i + 1} 轮 ({n.role === "user" ? "你" : "AI"})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            className="text-xs bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 font-medium"
            onClick={handleRun}
            disabled={!qualityIssue || !goodNode || !badNode}
          >
            开始诊断
          </button>
        </div>
      )}

      {step === "result" && diagnoseResult && (
        <div className="space-y-3 mt-3">
          <div className="flex items-center gap-2 flex-wrap">
            {diagnoseResult.steps.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-0.5 text-[10px] px-2 py-1 rounded-full bg-gray-50"
                title={s.reasoning}
              >
                {s.verdict === "good" && <CheckCircle size={12} className="text-green-500" />}
                {s.verdict === "bad" && <XCircle size={12} className="text-red-500" />}
                {s.verdict === "testing" && <Loader2 size={12} className="text-blue-500 animate-spin" />}
              </div>
            ))}
          </div>

          <div className="p-3.5 bg-red-50 border border-red-100/60 rounded-xl">
            <div className="text-sm font-medium text-red-800 mb-1">
              问题出现在第 {diagnoseResult.turn_index + 1} 轮
            </div>
            <div className="text-xs text-red-600 leading-relaxed">
              {diagnoseResult.description}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              className="text-xs bg-violet-500 text-white px-3 py-1.5 rounded-lg hover:bg-violet-600 font-medium flex items-center gap-1"
              onClick={() => {
                const prevNode = allNodes[Math.max(0, diagnoseResult.turn_index - 1)];
                if (prevNode) openForkDialog(prevNode.id);
              }}
            >
              <GitFork size={12} /> 从此处重新尝试
            </button>
            <button
              className="text-xs bg-amber-500 text-white px-3 py-1.5 rounded-lg hover:bg-amber-600 font-medium flex items-center gap-1"
              onClick={() => openBookmarkDialog(diagnoseResult.inflection_node_id)}
            >
              <Star size={12} /> 标记为问题点
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
