import { NextRequest, NextResponse } from "next/server";
import { callLLM } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const { quality_issue, node_content, context } = await req.json();

    const prompt = `你正在评估某个质量问题是否出现在对话的某一轮中。请用中文回答。

需要检查的质量问题: "${quality_issue}"

之前的上下文:
${context}

正在评估的轮次:
${node_content}

质量问题"${quality_issue}"是否出现在对话的这个节点？

仅以JSON格式回复:
{
  "applies": true/false,
  "confidence": 0.0-1.0,
  "reasoning": "简要说明为什么该轮次是否存在此问题"
}`;

    const result = await callLLM(
      [{ role: "user", content: prompt }],
      { format: "json", temperature: 0.2 }
    );

    return NextResponse.json(JSON.parse(result));
  } catch (error) {
    console.error("Diagnose API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
