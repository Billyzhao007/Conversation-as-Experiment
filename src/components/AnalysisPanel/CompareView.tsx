"use client";

import { useState } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { compareBranches } from "@/engines/diffEngine";
import {
  Zap,
  BarChart3,
  SmilePlus,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function CompareView() {
  const {
    graph,
    selectedBranchIds,
    diffResult,
    setDiffResult,
    isLoading,
    setIsLoading,
  } = useConversationStore();

  const [turnIndex, setTurnIndex] = useState(0);

  const branchA = graph.branches.find((b) => b.id === selectedBranchIds[0]);
  const branchB = graph.branches.find((b) => b.id === selectedBranchIds[1]);

  const nodesA = branchA
    ? useConversationStore.getState().getBranchSpecificNodes(branchA.id)
    : [];
  const nodesB = branchB
    ? useConversationStore.getState().getBranchSpecificNodes(branchB.id)
    : [];

  const maxTurns = Math.max(nodesA.length, nodesB.length);

  const handleRunCompare = async () => {
    if (!branchA || !branchB) return;
    setIsLoading(true);
    try {
      const result = await compareBranches(branchA.id, branchB.id);
      setDiffResult(result);
    } catch (error) {
      console.error("Compare failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!branchA || !branchB) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        <div className="text-center">
          <div className="text-base mb-1">按住 ⌘ 点击两个路径标签</div>
          <div className="text-xs text-gray-300">即可选中它们进行对比</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full divide-x divide-gray-100">
      {/* Left: Diff summary */}
      <div className="w-1/2 overflow-y-auto p-4 space-y-2.5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-600">
            <span style={{ color: branchA.color }}>● {branchA.name}</span>
            {" 与 "}
            <span style={{ color: branchB.color }}>● {branchB.name}</span>
            {" 的差异"}
          </h3>
          {!diffResult && (
            <button
              className="text-xs bg-blue-500 text-white px-3 py-1.5 rounded-lg hover:bg-blue-600 disabled:opacity-50 font-medium"
              onClick={handleRunCompare}
              disabled={isLoading}
            >
              {isLoading ? "分析中…" : "开始对比"}
            </button>
          )}
        </div>

        {diffResult ? (
          <>
            <DiffCard
              icon={<Zap size={14} className="text-amber-500" />}
              title="关键分歧点"
              content={diffResult.turning_point.description}
              onClick={() => setTurnIndex(diffResult.turning_point.turn_index - 1)}
            />
            <DiffCard
              icon={<BarChart3 size={14} className="text-blue-500" />}
              title="结果差异"
              content={
                <>
                  <div className="mb-1">
                    <span className="font-medium" style={{ color: branchA.color }}>路径A：</span>
                    {diffResult.outcome_divergence.path_a_outcome}
                  </div>
                  <div className="mb-1">
                    <span className="font-medium" style={{ color: branchB.color }}>路径B：</span>
                    {diffResult.outcome_divergence.path_b_outcome}
                  </div>
                  <div className="text-gray-500 italic mt-1 text-[11px]">
                    {diffResult.outcome_divergence.key_difference}
                  </div>
                </>
              }
            />
            <DiffCard
              icon={<SmilePlus size={14} className="text-green-500" />}
              title="语气对比"
              content={
                <>
                  <div>
                    <span className="font-medium" style={{ color: branchA.color }}>A：</span>
                    {diffResult.tone_comparison.path_a_tone}
                  </div>
                  <div>
                    <span className="font-medium" style={{ color: branchB.color }}>B：</span>
                    {diffResult.tone_comparison.path_b_tone}
                  </div>
                </>
              }
            />
            {diffResult.element_diffs.map((diff, i) => (
              <DiffCard
                key={i}
                icon={<FileText size={14} className="text-purple-500" />}
                title={diff.element}
                content={
                  <>
                    <div>
                      <span className="font-medium" style={{ color: branchA.color }}>A：</span>
                      {diff.in_a}
                    </div>
                    <div>
                      <span className="font-medium" style={{ color: branchB.color }}>B：</span>
                      {diff.in_b}
                    </div>
                    <div className="text-gray-400 italic text-[11px] mt-1">
                      可能原因：{diff.likely_cause}
                    </div>
                  </>
                }
              />
            ))}
            <div className="p-3 bg-blue-50/80 rounded-xl text-xs text-blue-700 leading-relaxed">
              <span className="font-medium">建议：</span>{diffResult.recommendation}
            </div>
          </>
        ) : (
          <div className="text-xs text-gray-300 text-center py-10">
            点击「开始对比」生成语义差异分析
          </div>
        )}
      </div>

      {/* Right: Side-by-side */}
      <div className="w-1/2 flex flex-col">
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-50">
          <button
            className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-20"
            onClick={() => setTurnIndex(Math.max(0, turnIndex - 1))}
            disabled={turnIndex === 0}
          >
            <ChevronLeft size={15} />
          </button>
          <span className="text-[11px] font-medium text-gray-500">
            第 {turnIndex + 1} 轮 / 共 {maxTurns} 轮
          </span>
          <button
            className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-20"
            onClick={() => setTurnIndex(Math.min(maxTurns - 1, turnIndex + 1))}
            disabled={turnIndex >= maxTurns - 1}
          >
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="flex-1 flex divide-x divide-gray-50 overflow-y-auto">
          <SideContent
            node={nodesA[turnIndex]}
            branchColor={branchA.color}
            label={branchA.name}
          />
          <SideContent
            node={nodesB[turnIndex]}
            branchColor={branchB.color}
            label={branchB.name}
          />
        </div>
      </div>
    </div>
  );
}

function DiffCard({
  icon,
  title,
  content,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  content: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <div
      className={`p-3 bg-white border border-gray-100 rounded-xl ${onClick ? "cursor-pointer hover:border-gray-200 hover:shadow-sm" : ""} transition-all`}
      onClick={onClick}
    >
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon}
        <span className="text-[13px] font-semibold text-gray-700">{title}</span>
      </div>
      <div className="text-xs text-gray-600 leading-relaxed">{content}</div>
    </div>
  );
}

function SideContent({
  node,
  branchColor,
  label,
}: {
  node?: { role: string; content: string };
  branchColor: string;
  label: string;
}) {
  return (
    <div className="flex-1 p-3">
      <div className="flex items-center gap-1.5 mb-2">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: branchColor }} />
        <span className="text-[10px] font-medium text-gray-400">{label}</span>
      </div>
      {node ? (
        <div className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">
          <span className="text-[10px] font-medium text-gray-400 block mb-1">
            [{node.role === "user" ? "你" : "AI"}]
          </span>
          {node.content}
        </div>
      ) : (
        <div className="text-xs text-gray-300 italic">该轮无内容</div>
      )}
    </div>
  );
}
