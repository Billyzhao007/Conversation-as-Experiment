import { useConversationStore } from "@/store/conversationStore";
import { BranchID, DiffResult } from "@/types";

export async function compareBranches(
  branchAId: BranchID,
  branchBId: BranchID
): Promise<DiffResult> {
  const store = useConversationStore.getState();

  const branchA = store.graph.branches.find((b) => b.id === branchAId);
  const branchB = store.graph.branches.find((b) => b.id === branchBId);
  if (!branchA || !branchB) throw new Error("Branch not found");

  const commonAncestorId = store.findCommonAncestor(branchAId, branchBId);

  const sharedNodes = commonAncestorId
    ? store.getAncestorChain(commonAncestorId)
    : [];
  const nodesA = store.getBranchSpecificNodes(branchAId);
  const nodesB = store.getBranchSpecificNodes(branchBId);

  const sharedContext = sharedNodes
    .map((n) => `[${n.role}]: ${n.content}`)
    .join("\n\n");

  const contentA = nodesA
    .map((n, i) => `Turn ${i + 1} [${n.role}]: ${n.content}`)
    .join("\n\n");

  const contentB = nodesB
    .map((n, i) => `Turn ${i + 1} [${n.role}]: ${n.content}`)
    .join("\n\n");

  const res = await fetch("/api/compare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      shared_context: sharedContext,
      condition_a_label: branchA.condition_label,
      content_a: contentA,
      condition_b_label: branchB.condition_label,
      content_b: contentB,
    }),
  });

  if (!res.ok) throw new Error(`Compare failed: ${res.status}`);
  return res.json();
}
