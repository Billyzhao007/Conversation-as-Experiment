import { NextRequest, NextResponse } from "next/server";
import { callLLM } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const { context, current_turn } = await req.json();

    const prompt = `你正在分析一段多轮对话中的某一轮。请用中文回答。

上下文（之前的对话轮次）:
${context}

当前轮次:
${current_turn}

任务:
1. title: 用≤8个中文字概括本轮内容，聚焦于做出的决策或发生的变化。
2. summary: 一句话，≤30字，说明本轮的结果或意义。
3. elements: 提取本轮引入的关键实体、事实、决策、论点或情感变化，以JSON数组形式返回。

仅以JSON格式回复:
{
  "title": "...",
  "summary": "...",
  "elements": [
    {"type": "decision", "value": "..."},
    {"type": "emotion", "value": "..."}
  ]
}`;

    const result = await callLLM(
      [{ role: "user", content: prompt }],
      { format: "json", temperature: 0.3 }
    );

    return NextResponse.json(JSON.parse(result));
  } catch (error) {
    console.error("Annotate API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
