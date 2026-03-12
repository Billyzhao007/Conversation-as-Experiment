import { useConversationStore } from "@/store/conversationStore";
import { SearchResult, BranchID } from "@/types";

export function searchAcrossBranches(
  query: string,
  filterBranchId?: BranchID,
  filterRole?: "user" | "assistant"
): SearchResult[] {
  const store = useConversationStore.getState();
  const results: SearchResult[] = [];
  const lowerQuery = query.toLowerCase();

  for (const branch of store.graph.branches) {
    if (filterBranchId && branch.id !== filterBranchId) continue;
    if (branch.status === "archived") continue;

    const nodes = store.getNodesForBranch(branch.id);
    for (const node of nodes) {
      if (filterRole && node.role !== filterRole) continue;
      if (node.role === "system") continue;

      const lowerContent = node.content.toLowerCase();
      const idx = lowerContent.indexOf(lowerQuery);
      if (idx < 0) continue;

      const start = Math.max(0, idx - 40);
      const end = Math.min(node.content.length, idx + query.length + 40);
      const snippet = (start > 0 ? "…" : "") +
        node.content.slice(start, end) +
        (end < node.content.length ? "…" : "");

      results.push({
        node_id: node.id,
        branch_id: branch.id,
        branch_name: branch.name,
        branch_color: branch.color,
        turn_index: node.sequence_index,
        snippet,
        match_context:
          node.annotation?.title || node.content.slice(0, 60),
      });
    }
  }

  return results;
}
