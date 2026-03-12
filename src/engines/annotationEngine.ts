import { useConversationStore } from "@/store/conversationStore";
import { NodeID } from "@/types";

export async function annotateNode(nodeId: NodeID): Promise<void> {
  const store = useConversationStore.getState();
  const node = store.graph.nodes[nodeId];
  if (!node) return;

  const ancestors = store.getAncestorChain(nodeId);
  const contextNodes = ancestors.slice(-4, -1);

  const context = contextNodes
    .map((n) => `[${n.role}]: ${n.content}`)
    .join("\n");

  const currentTurn = `[${node.role}]: ${node.content}`;

  try {
    const res = await fetch("/api/annotate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ context, current_turn: currentTurn }),
    });

    if (!res.ok) throw new Error(`Annotation failed: ${res.status}`);

    const result = await res.json();

    store.updateNodeAnnotation(nodeId, {
      title: result.title || "Untitled",
      summary: result.summary || "",
      narrative_elements: (result.elements || []).map(
        (e: { type: string; value: string }) => ({
          ...e,
          first_introduced_in: nodeId,
        })
      ),
    });
  } catch (error) {
    console.error("Annotation failed for node", nodeId, error);
    store.updateNodeAnnotation(nodeId, {
      title: node.content.slice(0, 40) + (node.content.length > 40 ? "…" : ""),
      summary: "",
      narrative_elements: [],
    });
  }
}
