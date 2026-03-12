import { NextRequest, NextResponse } from "next/server";
import { callLLM } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const {
      shared_context,
      condition_a_label,
      content_a,
      condition_b_label,
      content_b,
    } = await req.json();

    const prompt = `你正在对比两条从同一分叉点出发的不同对话路径。请用中文回答。

共享上下文（分叉前）:
${shared_context}

条件 A: "${condition_a_label}"
${content_a}

条件 B: "${condition_b_label}"
${content_b}

分析差异，以JSON格式返回:
{
  "turning_point": {
    "turn_index": <number>,
    "description": "第一个有意义的分歧点..."
  },
  "outcome_divergence": {
    "path_a_outcome": "路径A的结果...",
    "path_b_outcome": "路径B的结果...",
    "key_difference": "核心差异..."
  },
  "element_diffs": [
    {
      "element": "要素名称",
      "in_a": "在路径A中...",
      "in_b": "在路径B中...",
      "likely_cause": "可能的原因..."
    }
  ],
  "tone_comparison": {
    "path_a_tone": "路径A的语气...",
    "path_b_tone": "路径B的语气..."
  },
  "recommendation": "基于两条路径的结果，建议..."
}`;

    const result = await callLLM(
      [{ role: "user", content: prompt }],
      { format: "json", temperature: 0.3, max_tokens: 3000 }
    );

    return NextResponse.json(JSON.parse(result));
  } catch (error) {
    console.error("Compare API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
