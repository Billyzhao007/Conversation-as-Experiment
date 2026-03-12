import { NextRequest, NextResponse } from "next/server";
import { callLLM } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const { branches_content } = await req.json();

    const prompt = `你正在对一棵多分支对话树执行跨分支一致性检查。请用中文回答。

每条分支共享一个公共前缀，之后各自分叉。检查以下问题:
1. 事实矛盾（如同一实体的不同数字、日期、名称）
2. 孤立引用（提及但从未引入的实体）
3. 角色/人设不一致（同一实体在无正当理由的情况下表现截然不同）

各分支内容:
${branches_content}

以JSON格式返回:
{
  "issues": [
    {
      "severity": "error" | "warning",
      "description": "问题描述...",
      "locations": [
        { "branch_name": "分支名称", "turn_index": <number>, "snippet": "相关片段..." }
      ]
    }
  ]
}`;

    const result = await callLLM(
      [{ role: "user", content: prompt }],
      { format: "json", temperature: 0.2, max_tokens: 3000 }
    );

    return NextResponse.json(JSON.parse(result));
  } catch (error) {
    console.error("Consistency API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
