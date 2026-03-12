"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import Toolbar from "@/components/Toolbar";
import ConversationPanel from "@/components/ConversationPanel/ConversationPanel";
import GraphPanel from "@/components/GraphPanel/GraphPanel";
import AnalysisPanel from "@/components/AnalysisPanel/AnalysisPanel";
import ForkDialog from "@/components/dialogs/ForkDialog";
import BookmarkDialog from "@/components/dialogs/BookmarkDialog";
import TransplantPreview from "@/components/dialogs/TransplantPreview";

export default function Home() {
  const { initGraph, graph } = useConversationStore();
  const [splitPos, setSplitPos] = useState(45);
  const isDragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useKeyboardShortcuts();

  useEffect(() => {
    if (graph.branches.length === 0) {
      initGraph("新对话");
    }
  }, []);

  const handleMouseDown = useCallback(() => {
    isDragging.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPos(Math.max(25, Math.min(75, pct)));
  }, []);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div className="h-screen flex flex-col">
      <Toolbar />

      <div className="flex-1 flex flex-col min-h-0">
        {/* Main content: Conversation + Graph */}
        <div ref={containerRef} className="flex-1 flex min-h-0">
          {/* Conversation Panel */}
          <div
            className="min-h-0 overflow-hidden border-r border-gray-200"
            style={{ width: `${splitPos}%` }}
          >
            <ConversationPanel />
          </div>

          {/* Resize handle */}
          <div
            className="resize-handle resize-handle-vertical w-1 cursor-col-resize hover:bg-blue-100 transition-colors shrink-0"
            onMouseDown={handleMouseDown}
          />

          {/* Graph Panel */}
          <div
            className="min-h-0 overflow-hidden"
            style={{ width: `${100 - splitPos}%` }}
          >
            <GraphPanel />
          </div>
        </div>

        {/* Analysis Panel (collapsible bottom) */}
        <AnalysisPanel />
      </div>

      {/* Dialogs */}
      <ForkDialog />
      <BookmarkDialog />
      <TransplantPreview />
    </div>
  );
}
