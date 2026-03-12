import { useConversationStore } from "@/store/conversationStore";
import { BranchID, NodeID, DiagnoseResult } from "@/types";

export async function diagnoseBranch(
  branchId: BranchID,
  qualityIssue: string,
  goodNodeId: NodeID,
  badNodeId: NodeID
): Promise<DiagnoseResult> {
  const store = useConversationStore.getState();
  const allNodes = store.getNodesForBranch(branchId);

  const goodIdx = allNodes.findIndex((n) => n.id === goodNodeId);
  const badIdx = allNodes.findIndex((n) => n.id === badNodeId);

  if (goodIdx < 0 || badIdx < 0 || goodIdx >= badIdx) {
    throw new Error("Invalid good/bad node boundaries");
  }

  const steps: DiagnoseResult["steps"] = [
    { node_id: goodNodeId, verdict: "good", reasoning: "User-confirmed good" },
    { node_id: badNodeId, verdict: "bad", reasoning: "User-confirmed bad" },
  ];

  let lo = goodIdx;
  let hi = badIdx;

  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    const midNode = allNodes[mid];

    const contextNodes = allNodes.slice(Math.max(0, mid - 3), mid);
    const context = contextNodes
      .map((n) => `[${n.role}]: ${n.content}`)
      .join("\n\n");

    const nodeContent = `[${midNode.role}]: ${midNode.content}`;

    steps.push({
      node_id: midNode.id,
      verdict: "testing",
      reasoning: "Evaluating...",
    });

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quality_issue: qualityIssue,
          node_content: nodeContent,
          context,
        }),
      });

      if (!res.ok) throw new Error(`Diagnose failed: ${res.status}`);
      const result = await res.json();

      const stepIdx = steps.findIndex(
        (s) => s.node_id === midNode.id && s.verdict === "testing"
      );

      if (result.applies) {
        hi = mid;
        steps[stepIdx] = {
          node_id: midNode.id,
          verdict: "bad",
          reasoning: result.reasoning,
        };
      } else {
        lo = mid;
        steps[stepIdx] = {
          node_id: midNode.id,
          verdict: "good",
          reasoning: result.reasoning,
        };
      }
    } catch (error) {
      console.error("Diagnose step failed:", error);
      hi = mid;
      const stepIdx = steps.findIndex(
        (s) => s.node_id === midNode.id && s.verdict === "testing"
      );
      steps[stepIdx] = {
        node_id: midNode.id,
        verdict: "bad",
        reasoning: "Evaluation failed, assuming bad",
      };
    }
  }

  const inflectionNode = allNodes[hi];
  const causeNode = allNodes[Math.max(0, hi - 1)];

  return {
    inflection_node_id: inflectionNode.id,
    turn_index: hi,
    description: `The issue "${qualityIssue}" first appears at turn ${hi + 1}.`,
    likely_cause: `The likely trigger is the content at turn ${hi}, which may have introduced or amplified the issue.`,
    steps,
  };
}
