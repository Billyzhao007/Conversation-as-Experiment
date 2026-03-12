"use client";

import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { ConversationNode } from "@/types";
import { useConversationStore } from "@/store/conversationStore";
import { User, Bot, Star } from "lucide-react";
import { truncate } from "@/lib/utils";

export interface TurnData {
  turnId: string;
  userNode: ConversationNode | null;
  assistantNode: ConversationNode | null;
  branchColor: string;
  isForkPoint: boolean;
  branchId: string;
}

function GraphNodeCard({ data, selected }: NodeProps<{ turn: TurnData }>) {
  const { turn } = data;
  const { graph, streamingNodeId } = useConversationStore();

  const isStreaming =
    (turn.assistantNode && streamingNodeId === turn.assistantNode.id) ||
    (turn.userNode && streamingNodeId === turn.userNode.id);

  const bookmark = graph.bookmarks.find(
    (b) =>
      b.node_id === turn.userNode?.id || b.node_id === turn.assistantNode?.id
  );

  const title =
    turn.assistantNode?.annotation?.title ||
    turn.userNode?.annotation?.title ||
    truncate(
      turn.assistantNode?.content || turn.userNode?.content || "",
      22
    );

  const userSnippet = turn.userNode
    ? truncate(turn.userNode.content, 28)
    : null;

  const aiSnippet = turn.assistantNode
    ? turn.assistantNode.annotation?.summary ||
      truncate(turn.assistantNode.content, 28)
    : null;

  return (
    <div
      className={`px-3.5 py-2.5 rounded-xl bg-white border transition-all duration-150 min-w-[185px] max-w-[220px]
        ${selected ? "shadow-lg ring-2" : "shadow-sm hover:shadow-md"}
        ${turn.isForkPoint ? "border-2 border-dashed !border-violet-300" : "border-gray-200/80"}
        ${isStreaming ? "node-highlight" : ""}`}
      style={{
        ["--tw-ring-color" as never]: selected ? turn.branchColor : undefined,
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-gray-300 !w-2 !h-2 !border-0 !-top-1"
      />

      <div className="flex items-center gap-1.5 mb-1.5">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: turn.branchColor }}
        />
        <span className="text-[12px] font-semibold text-gray-700 truncate flex-1 leading-tight">
          {title}
        </span>
        {bookmark && (
          <Star
            size={10}
            style={{ color: bookmark.color }}
            fill={bookmark.color}
          />
        )}
      </div>

      {userSnippet && (
        <div className="flex items-start gap-1 text-[10px] text-gray-500 leading-snug">
          <User size={9} className="mt-[2px] shrink-0 text-blue-400" />
          <span className="line-clamp-1">{userSnippet}</span>
        </div>
      )}

      {aiSnippet && (
        <div className="flex items-start gap-1 text-[10px] text-gray-400 leading-snug mt-0.5">
          <Bot size={9} className="mt-[2px] shrink-0" />
          <span className="line-clamp-1">{aiSnippet}</span>
        </div>
      )}

      {!userSnippet && !aiSnippet && isStreaming && (
        <div className="text-[10px] text-blue-400 streaming-cursor">
          生成中
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-gray-300 !w-2 !h-2 !border-0 !-bottom-1"
      />
    </div>
  );
}

export default memo(GraphNodeCard);
