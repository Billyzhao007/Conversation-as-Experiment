import { NextRequest, NextResponse } from "next/server";
import { callLLM } from "@/lib/llm";

export async function POST(req: NextRequest) {
  try {
    const { user_prompt, ai_response } = await req.json();

    const prompt = `你是一个对话实验设计助手。用户刚开始了一段对话，你需要分析这段对话，判断是否存在值得探索的不同方向。

用户消息:
${user_prompt}

AI回复:
${ai_response}

请分析这段对话是否包含可以分叉探索的内容。如果用户的场景足够复杂（涉及决策、策略选择、多种方法、角色扮演、或可以从不同角度深入的话题），请生成2-3个有价值的不同探索方向。

每个方向应该:
- 代表一种本质不同的策略、视角或深入角度
- 是用户的合理后续回复（自然的对话延续，而非指令）
- 能引导对话走向有意义的不同结果

以JSON格式回复:
{
  "should_branch": true/false,
  "branches": [
    {
      "label": "方向名称（2-4字）",
      "prompt": "用户的后续回复内容"
    }
  ]
}

注意:
- 如果对话太简单（如简单问候、单一事实查询、直接指令）或没有明显的分叉价值，设置 should_branch 为 false 并返回空 branches 数组
- 只有当对话涉及多种可能的探索方向时才建议分叉
- label 要简短有力，体现差异化方向`;

    const result = await callLLM(
      [{ role: "user", content: prompt }],
      { format: "json" }
    );

    return NextResponse.json(JSON.parse(result));
  } catch (error) {
    console.error("Auto-branch API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
