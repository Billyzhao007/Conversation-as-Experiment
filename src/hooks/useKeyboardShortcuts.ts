"use client";

import { useEffect } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { compareBranches } from "@/engines/diffEngine";

export function useKeyboardShortcuts() {
  const store = useConversationStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMeta = e.metaKey || e.ctrlKey;

      if (isMeta && e.key === "f") {
        e.preventDefault();
        store.setAnalysisTab("search");
      }

      if (isMeta && !e.shiftKey && e.key === "b") {
        e.preventDefault();
        const branch = store.graph.branches.find(
          (b) => b.id === store.activeBranchId
        );
        if (branch?.head) {
          store.openForkDialog(branch.head);
        }
      }

      if (isMeta && e.shiftKey && e.key === "B") {
        e.preventDefault();
        if (store.activeNodeId) {
          store.openBookmarkDialog(store.activeNodeId);
        }
      }

      if (isMeta && e.key === "d") {
        e.preventDefault();
        if (store.selectedBranchIds.length >= 2) {
          store.setAnalysisTab("compare");
          compareBranches(
            store.selectedBranchIds[0],
            store.selectedBranchIds[1]
          )
            .then((result) => {
              useConversationStore.getState().setDiffResult(result);
            })
            .catch(console.error);
        }
      }

      if (isMeta && e.key >= "1" && e.key <= "4") {
        e.preventDefault();
        const idx = parseInt(e.key) - 1;
        const activeBranches = store.graph.branches.filter(
          (b) => b.status === "active"
        );
        if (activeBranches[idx]) {
          store.setActiveBranch(activeBranches[idx].id);
        }
      }

      if (e.key === "Escape") {
        if (store.forkDialogOpen) store.closeForkDialog();
        else if (store.bookmarkDialogOpen) store.closeBookmarkDialog();
        else if (store.transplantDialogOpen) store.closeTransplantDialog();
        else if (store.analysisPanelOpen) store.setAnalysisPanelOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [store]);
}
