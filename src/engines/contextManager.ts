import { useConversationStore } from "@/store/conversationStore";
import { LLMMessage, NodeID } from "@/types";

export function buildContext(nodeId: NodeID): LLMMessage[] {
  const store = useConversationStore.getState();
  const ancestors = store.getAncestorChain(nodeId);
  const node = store.graph.nodes[nodeId];
  if (!node) return [];

  const branch = store.graph.branches.find((b) => b.id === node.branch_id);
  const siblingBranches = store.graph.branches.filter(
    (b) =>
      b.id !== node.branch_id &&
      b.fork_point === branch?.fork_point &&
      b.status === "active"
  );

  let systemContent =
    "You are a helpful AI assistant in a multi-turn conversation. " +
    "Respond naturally and stay in character if a role has been established.";

  if (siblingBranches.length > 0) {
    const branchSummaries = siblingBranches
      .map((b) => {
        const headNode = b.head ? store.graph.nodes[b.head] : null;
        const summary = headNode?.annotation?.summary || "in progress";
        return `"${b.condition_label}" (${summary})`;
      })
      .join("; ");

    systemContent +=
      ` Note: The user has also explored the following alternative directions from this point: ${branchSummaries}. ` +
      "Continue the current conversation without referencing these alternatives unless asked.";
  }

  const messages: LLMMessage[] = [
    { role: "system", content: systemContent },
  ];

  for (const ancestor of ancestors) {
    if (ancestor.role === "system") continue;
    messages.push({
      role: ancestor.role as "user" | "assistant",
      content: ancestor.content,
    });
  }

  return messages;
}

export function buildContextForNode(nodeId: NodeID): LLMMessage[] {
  return buildContext(nodeId);
}
