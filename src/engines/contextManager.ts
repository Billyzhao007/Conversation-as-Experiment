import { useConversationStore } from "@/store/conversationStore";
import { LLMMessage, NodeID } from "@/types";

export function buildContext(nodeId: NodeID): LLMMessage[] {
  const store = useConversationStore.getState();
  const ancestors = store.getAncestorChain(nodeId);
  if (!store.graph.nodes[nodeId]) return [];

  // Branch isolation: context is the node's own ancestor chain only. Sibling
  // branches must not leak into the prompt, or conditions contaminate each other.
  const messages: LLMMessage[] = [
    {
      role: "system",
      content:
        "You are a helpful AI assistant in a multi-turn conversation. " +
        "Respond naturally and stay in character if a role has been established.",
    },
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
