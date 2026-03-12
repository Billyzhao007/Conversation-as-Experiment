"use client";

import { useState } from "react";
import { useConversationStore } from "@/store/conversationStore";
import { ConversationNode } from "@/types";
import { GitFork, Star, Pencil, User, Bot } from "lucide-react";

interface MessageBubbleProps {
  node: ConversationNode;
  isShared?: boolean;
  isLatest?: boolean;
  isForkPoint?: boolean;
}

export default function MessageBubble({
  node,
  isShared = false,
  isLatest = false,
  isForkPoint = false,
}: MessageBubbleProps) {
  const {
    streamingNodeId,
    activeNodeId,
    graph,
    openForkDialog,
    openBookmarkDialog,
    setActiveNode,
    updateNodeContent,
  } = useConversationStore();

  const [isEditingContent, setIsEditingContent] = useState(false);
  const [contentDraft, setContentDraft] = useState("");
  const isStreaming = streamingNodeId === node.id;
  const isActive = activeNodeId === node.id;
  const isUser = node.role === "user";
  const bookmark = graph.bookmarks.find((b) => b.node_id === node.id);

  const handleEdit = () => {
    setContentDraft(node.content);
    setIsEditingContent(true);
  };

  const handleEditSubmit = () => {
    if (contentDraft.trim() !== node.content) {
      updateNodeContent(node.id, contentDraft.trim());
    }
    setIsEditingContent(false);
  };

  return (
    <div
      className={`message-bubble group relative transition-all duration-150
        ${isShared ? "shared-context" : ""}
        ${isActive ? "ring-1 ring-blue-200/60" : ""}
        ${isForkPoint ? "fork-point-bubble" : ""}`}
      onClick={() => setActiveNode(node.id)}
    >
      <div
        className={`relative rounded-2xl px-4 py-3 cursor-pointer
          ${isUser
            ? "bg-blue-500 text-white ml-8"
            : "bg-white border border-gray-100 text-gray-800 mr-8 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
          }
          ${isForkPoint ? "border-l-[3px] !border-l-violet-400" : ""}
          hover:shadow-sm transition-shadow`}
      >
        {/* Author */}
        <div className="flex items-center gap-1.5 mb-1.5">
          <span
            className={`flex items-center gap-1 text-[11px] font-medium
              ${isUser ? "text-blue-100" : "text-gray-400"}`}
          >
            {isUser ? <User size={11} /> : <Bot size={11} />}
            {isUser ? "你" : "AI"}
          </span>
          {bookmark && (
            <span
              className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: isUser ? "rgba(255,255,255,0.2)" : bookmark.color + "15",
                color: isUser ? "white" : bookmark.color,
              }}
            >
              ★ {bookmark.label}
            </span>
          )}
          {node.transplant_source && (
            <span className={`text-[10px] ${isUser ? "text-blue-200" : "text-gray-400"}`}>
              从其他路径引入
            </span>
          )}
        </div>

        {/* Content */}
        {isEditingContent ? (
          <textarea
            className="w-full text-[14px] text-gray-800 bg-white border border-gray-200 rounded-lg p-2.5 outline-none focus:border-blue-400 resize-y min-h-[60px]"
            value={contentDraft}
            onChange={(e) => setContentDraft(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.metaKey) handleEditSubmit();
              if (e.key === "Escape") setIsEditingContent(false);
            }}
            autoFocus
          />
        ) : (
          <div
            className={`text-[14px] leading-relaxed whitespace-pre-wrap break-words
              ${isStreaming && !node.content ? "streaming-cursor" : ""}
              ${isUser ? "text-white" : "text-gray-700"}`}
          >
            {node.content || (isStreaming ? "" : "[等待回复…]")}
            {node.amended && (
              <span className={`text-[10px] ml-1 ${isUser ? "text-blue-200" : "text-gray-400"}`}>
                (已编辑)
              </span>
            )}
          </div>
        )}

        {/* Hover actions — simplified to core operations */}
        {!isShared && (
          <div className="node-actions absolute -bottom-3 right-3 flex items-center gap-0.5 bg-white rounded-full shadow-md border border-gray-100 px-1 py-0.5">
            <HoverButton
              icon={<GitFork size={12} />}
              label="换个方式试试"
              onClick={(e) => {
                e.stopPropagation();
                openForkDialog(node.id);
              }}
            />
            <HoverButton
              icon={<Star size={12} />}
              label="收藏"
              onClick={(e) => {
                e.stopPropagation();
                openBookmarkDialog(node.id);
              }}
            />
            {isLatest && (
              <HoverButton
                icon={<Pencil size={12} />}
                label="编辑"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit();
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* Fork indicator */}
      {isForkPoint && (
        <div className="flex items-center gap-1 mt-1 ml-2">
          <GitFork size={10} className="text-violet-400" />
          <span className="text-[10px] text-violet-400 font-medium">
            从这里产生了分叉
          </span>
        </div>
      )}
    </div>
  );
}

function HoverButton({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      className="p-1.5 rounded-full text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
      title={label}
      onClick={onClick}
    >
      {icon}
    </button>
  );
}
