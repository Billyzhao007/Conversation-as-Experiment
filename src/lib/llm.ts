import { LLMMessage } from "@/types";

const AZURE_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT!;
const AZURE_KEY = process.env.AZURE_OPENAI_API_KEY!;
const AZURE_DEPLOYMENT = process.env.AZURE_OPENAI_DEPLOYMENT!;
const AZURE_API_VERSION = process.env.AZURE_OPENAI_API_VERSION!;

export async function callLLM(
  messages: LLMMessage[],
  options: { format?: "json"; temperature?: number; max_tokens?: number } = {}
): Promise<string> {
  const url = `${AZURE_ENDPOINT}openai/deployments/${AZURE_DEPLOYMENT}/chat/completions?api-version=${AZURE_API_VERSION}`;

  const body: Record<string, unknown> = {
    messages,
    max_completion_tokens: options.max_tokens ?? 2048,
  };

  if (options.format === "json") {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": AZURE_KEY,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Azure OpenAI error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}
