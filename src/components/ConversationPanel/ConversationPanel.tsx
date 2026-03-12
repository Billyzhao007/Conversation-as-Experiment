"use client";

import { useEffect, useRef, useState } from "react";
import { useConversationStore } from "@/store/conversationStore";
import BranchTabBar from "./BranchTabBar";
import BranchHeader from "./BranchHeader";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import { ChevronDown, MessageCircle } from "lucide-react";

export default function ConversationPanel() {
  const { graph, activeBranchId } = useConversationStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sharedExpanded, setSharedExpanded] = useState(false);

  const branch = graph.branches.find((b) => b.id === activeBranchId);
  const allNodes = branch?.head
    ? useConversationStore.getState().getAncestorChain(branch.head)
    : [];

  const forkPointId = branch?.fork_point;
  const forkIdx = forkPointId
    ? allNodes.findIndex((n) => n.id === forkPointId)
    : -1;

  const sharedNodes = forkIdx >= 0 ? allNodes.slice(0, forkIdx + 1) : [];
  const branchNodes = forkIdx >= 0 ? allNodes.slice(forkIdx + 1) : allNodes;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allNodes.length, activeBranchId]);

  if (!branch) {
    return (
      <div className="flex flex-col h-full bg-cae-bg">
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center">
            <MessageCircle size={22} className="text-gray-300" />
          </div>
          <div className="text-center">
            <div className="text-sm font-medium text-gray-500">开始一段对话</div>
            <div className="text-xs text-gray-400 mt-1">
              在对话的任意节点，你可以分叉探索不同的回复策略
            </div>
          </div>
        </div>
        <ChatInput />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-cae-bg">
      <BranchTabBar />
      <BranchHeader />

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Empty state when no messages */}
        {allNodes.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center h-full text-gray-400 gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center">
              <MessageCircle size={22} className="text-gray-300" />
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-gray-500">开始一段对话</div>
              <div className="text-xs text-gray-400 mt-1 leading-relaxed max-w-[240px]">
                在对话的任意节点，你可以分叉探索不同的回复策略
              </div>
            </div>
          </div>
        )}

        {/* Shared context */}
        {sharedNodes.length > 0 && (
          <div className="mb-2">
            <button
              className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-500 mb-2 transition-colors"
              onClick={() => setSharedExpanded(!sharedExpanded)}
            >
              <ChevronDown
                size={12}
                className={`transition-transform duration-200 ${sharedExpanded ? "rotate-0" : "-rotate-90"}`}
              />
              {sharedNodes.length} 轮共享对话
              <span className="text-gray-300">·</span>
              <span className="text-gray-400">
                {sharedExpanded ? "收起" : "展开"}
              </span>
            </button>
            {sharedExpanded && (
              <div className="space-y-3 animate-cross-fade">
                {sharedNodes.map((node) => (
                  <MessageBubble
                    key={node.id}
                    node={node}
                    isShared
                    isForkPoint={node.id === forkPointId}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Branch messages */}
        <div className="space-y-4 animate-cross-fade">
          {branchNodes.map((node, i) => (
            <MessageBubble
              key={node.id}
              node={node}
              isLatest={i === branchNodes.length - 1}
              isForkPoint={
                graph.branches.some(
                  (b) =>
                    b.fork_point === node.id &&
                    b.id !== activeBranchId &&
                    b.status === "active"
                )
              }
            />
          ))}
        </div>

        <div ref={messagesEndRef} />
      </div>

      <ChatInput />
    </div>
  );
}
