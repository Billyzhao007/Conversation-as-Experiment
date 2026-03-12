"use client";

import { useState, useRef, useEffect } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { sendMessage } from "@/engines/multiForkEngine";
import { analyzeAndAutoBranch } from "@/engines/autoBranchEngine";
import { Send } from "lucide-react";

export default function ChatInput() {
  const { activeBranchId, isLoading, graph } = useConversationStore();
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 160) + "px";
    }
  }, [message]);

  const handleSend = async () => {
    if (!message.trim() || !activeBranchId || isLoading) return;
    const msg = message.trim();
    setMessage("");

    const isFirstMessage = Object.keys(graph.nodes).length === 0;

    await sendMessage(activeBranchId, msg);

    if (isFirstMessage) {
      const state = useConversationStore.getState();
      const branch = state.graph.branches.find(
        (b) => b.id === activeBranchId
      );
      if (branch?.head) {
        analyzeAndAutoBranch(branch.head);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const hasNodes = Object.keys(graph.nodes).length > 0;

  return (
    <div className="p-3 bg-white/80 backdrop-blur-sm border-t border-gray-100">
      <div className="flex items-end gap-2 max-w-2xl mx-auto">
        <textarea
          ref={textareaRef}
          className="flex-1 text-[14px] text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-blue-400 focus:bg-white resize-none min-h-[44px] max-h-[160px] transition-colors placeholder:text-gray-400"
          placeholder={
            hasNodes
              ? "输入你的回复…"
              : "描述一个场景开始探索，系统会自动发现可分叉的方向…"
          }
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          rows={1}
        />
        <button
          className={`p-2.5 rounded-xl transition-all ${
            message.trim() && !isLoading
              ? "bg-blue-500 text-white hover:bg-blue-600 shadow-sm"
              : "bg-gray-100 text-gray-300 cursor-not-allowed"
          }`}
          onClick={handleSend}
          disabled={!message.trim() || isLoading}
          title="发送 (Enter)"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
