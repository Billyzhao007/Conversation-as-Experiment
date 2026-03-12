import { NextRequest, NextResponse } from "next/server";
import { callLLM } from "@/lib/llm";
import { LLMMessage } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { messages, temperature, max_tokens } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "messages array is required" },
        { status: 400 }
      );
    }

    const response = await callLLM(messages as LLMMessage[], {
      temperature,
      max_tokens,
    });

    return NextResponse.json({ content: response });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
