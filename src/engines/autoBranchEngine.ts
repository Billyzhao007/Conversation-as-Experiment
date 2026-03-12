import { useConversationStore } from "@/store/conversationStore";
import { executeMultiFork } from "./multiForkEngine";
import { ForkCondition, NodeID } from "@/types";

export async function analyzeAndAutoBranch(
  forkNodeId: NodeID
): Promise<boolean> {
  try {
    const store = useConversationStore.getState();
    const chain = store.getAncestorChain(forkNodeId);
    const userNode = chain.find((n) => n.role === "user");
    const aiNode = chain.find((n) => n.role === "assistant");
    if (!userNode || !aiNode) return false;

    const res = await fetch("/api/auto-branch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_prompt: userNode.content,
        ai_response: aiNode.content,
      }),
    });

    if (!res.ok) return false;
    const result = await res.json();

    if (!result.should_branch || !result.branches?.length) return false;

    const conditions: ForkCondition[] = result.branches.map(
      (b: { label: string; prompt: string }) => ({
        label: b.label,
        prompt: b.prompt,
      })
    );

    await executeMultiFork(forkNodeId, conditions, true);
    return true;
  } catch (error) {
    console.error("Auto-branch analysis failed:", error);
    return false;
  }
}
