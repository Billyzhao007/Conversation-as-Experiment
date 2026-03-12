"use client";

import { useConversationStore } from "@/store/conversationStore";
import { AlertTriangle, XCircle } from "lucide-react";

export default function ConsistencyView() {
  const {
    graph,
    consistencyIssues,
    setConsistencyIssues,
    isLoading,
    setIsLoading,
    setActiveNode,
  } = useConversationStore();

  const handleRunCheck = async () => {
    setIsLoading(true);
    try {
      const activeBranches = graph.branches.filter((b) => b.status === "active");

      const branchesContent = activeBranches
        .map((branch) => {
          const nodes = useConversationStore.getState().getNodesForBranch(branch.id);
          const content = nodes
            .map((n, i) => `第${i + 1}轮 [${n.role === "user" ? "用户" : "AI"}]: ${n.content}`)
            .join("\n");
          return `\n--- 路径: ${branch.name} ---\n${content}`;
        })
        .join("\n");

      const res = await fetch("/api/consistency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branches_content: branchesContent }),
      });

      if (!res.ok) throw new Error("Consistency check failed");
      const result = await res.json();

      const mapped = (result.issues || []).map(
        (issue: { severity: string; description: string; locations: Array<{ branch_name: string; turn_index: number }> }) => ({
          severity: issue.severity,
          description: issue.description,
          nodes: issue.locations.map((loc) => {
            const branch = graph.branches.find((b) => b.name === loc.branch_name);
            const branchNodes = branch ? useConversationStore.getState().getNodesForBranch(branch.id) : [];
            const node = branchNodes[loc.turn_index - 1];
            return {
              node_id: node?.id || "",
              branch_id: branch?.id || "",
              branch_name: loc.branch_name,
              turn_index: loc.turn_index,
            };
          }),
        })
      );

      setConsistencyIssues(mapped);
    } catch (error) {
      console.error("Consistency check failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const errors = consistencyIssues.filter((i) => i.severity === "error");
  const warnings = consistencyIssues.filter((i) => i.severity === "warning");

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">一致性检查</h3>
        <button
          className="text-xs bg-blue-500 text-white px-3 py-1.5 rounded-lg hover:bg-blue-600 disabled:opacity-50 font-medium"
          onClick={handleRunCheck}
          disabled={isLoading}
        >
          {isLoading ? "检查中…" : "开始检查"}
        </button>
      </div>

      {consistencyIssues.length > 0 && (
        <div className="flex items-center gap-3 mb-3 text-xs">
          {errors.length > 0 && (
            <span className="flex items-center gap-1 text-red-500 font-medium">
              <XCircle size={13} /> {errors.length} 个矛盾
            </span>
          )}
          {warnings.length > 0 && (
            <span className="flex items-center gap-1 text-amber-500 font-medium">
              <AlertTriangle size={13} /> {warnings.length} 个疑问
            </span>
          )}
        </div>
      )}

      {consistencyIssues.length === 0 ? (
        <div className="text-xs text-gray-300 text-center py-10">
          {graph.branches.filter((b) => b.status === "active").length < 2
            ? "至少需要两条路径才能进行一致性检查"
            : "点击「开始检查」验证不同路径间的事实一致性"}
        </div>
      ) : (
        <div className="space-y-2">
          {consistencyIssues.map((issue, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl border ${
                issue.severity === "error"
                  ? "bg-red-50/50 border-red-100"
                  : "bg-amber-50/50 border-amber-100"
              }`}
            >
              <div className="flex items-start gap-1.5">
                {issue.severity === "error" ? (
                  <XCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="text-xs text-gray-600 leading-relaxed">{issue.description}</div>
              </div>
              <div className="flex gap-2 mt-2 ml-5">
                {issue.nodes.map((n, j) =>
                  n.node_id ? (
                    <button
                      key={j}
                      className="text-[10px] text-blue-500 hover:underline"
                      onClick={() => setActiveNode(n.node_id)}
                    >
                      查看 {n.branch_name} 第{n.turn_index}轮
                    </button>
                  ) : null
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
