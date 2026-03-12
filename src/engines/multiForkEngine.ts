import { useConversationStore } from "@/store/conversationStore";
import { buildContext } from "@/engines/contextManager";
import { annotateNode } from "@/engines/annotationEngine";
import { compareBranches } from "@/engines/diffEngine";
import { ForkCondition, NodeID, BranchID } from "@/types";

export async function executeMultiFork(
  forkNodeId: NodeID,
  conditions: ForkCondition[],
  autoCompare: boolean = true
): Promise<BranchID[]> {
  const store = useConversationStore.getState();
  store.setIsLoading(true);

  try {
    const baseContext = buildContext(forkNodeId);

    const branchPromises = conditions.map(async (cond) => {
      const branchId = store.createBranch(
        forkNodeId,
        cond.label,
        cond.variable_tag,
        cond.hypothesis
      );

      const userNodeId = useConversationStore
        .getState()
        .addNode(branchId, "user", cond.prompt, forkNodeId);

      const messages = [
        ...baseContext,
        { role: "user" as const, content: cond.prompt },
      ];

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages }),
        });

        if (!res.ok) throw new Error(`Chat failed: ${res.status}`);
        const { content } = await res.json();

        const assistantNodeId = useConversationStore
          .getState()
          .addNode(branchId, "assistant", content);

        annotateNode(userNodeId).catch(console.error);
        annotateNode(assistantNodeId).catch(console.error);

        return branchId;
      } catch (error) {
        console.error(`Fork branch "${cond.label}" failed:`, error);
        useConversationStore
          .getState()
          .addNode(
            branchId,
            "assistant",
            "[生成失败，请重试]"
          );
        return branchId;
      }
    });

    const branchIds = await Promise.all(branchPromises);

    if (autoCompare && branchIds.length >= 2) {
      try {
        useConversationStore.getState().setSelectedBranches([branchIds[0], branchIds[1]]);
        const diffResult = await compareBranches(branchIds[0], branchIds[1]);
        useConversationStore.getState().setDiffResult(diffResult);
        useConversationStore.getState().setAnalysisTab("compare");
      } catch (error) {
        console.error("Auto-compare failed:", error);
      }
    }

    if (branchIds.length > 0) {
      useConversationStore.getState().setActiveBranch(branchIds[0]);
    }

    return branchIds;
  } finally {
    useConversationStore.getState().setIsLoading(false);
  }
}

export async function sendMessage(
  branchId: BranchID,
  userMessage: string
): Promise<void> {
  const store = useConversationStore.getState();
  store.setIsLoading(true);

  try {
    const userNodeId = store.addNode(branchId, "user", userMessage);
    annotateNode(userNodeId).catch(console.error);

    const messages = buildContext(userNodeId);
    messages.push({ role: "user", content: userMessage });

    const placeholderId = useConversationStore
      .getState()
      .addNode(branchId, "assistant", "");
    useConversationStore.getState().setStreamingNodeId(placeholderId);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });

    if (!res.ok) throw new Error(`Chat failed: ${res.status}`);
    const { content } = await res.json();

    useConversationStore.getState().updateNodeContent(placeholderId, content);
    useConversationStore.getState().setStreamingNodeId(null);

    annotateNode(placeholderId).catch(console.error);
  } catch (error) {
    console.error("Send message failed:", error);
    useConversationStore.getState().setStreamingNodeId(null);
  } finally {
    useConversationStore.getState().setIsLoading(false);
  }
}
