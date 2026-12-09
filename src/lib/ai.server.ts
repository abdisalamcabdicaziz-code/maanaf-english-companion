import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";

type Schema = Record<string, unknown>;

// Streams a structured JSON answer to the end and parses it.
export async function askJSON<T>(instructions: string, input: string, name: string, schema: Schema): Promise<T> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input,
      text: { format: { type: "json_schema", name, schema, strict: true } },
    });
    let out = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") out += ev.delta;
    }
    return JSON.parse(out) as T;
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("AI gateway error", e.code, e.httpStatus);
      if (e.httpStatus === 429) throw new Error("The tutor is busy. Please try again in a moment.");
      if (e.httpStatus === 402) throw new Error("AI credits have run out for MAANAF. The app owner needs to add credits before live coaching and new translations can resume. You can still read stories and review saved lessons.");
    } else console.error(e);
    throw new Error("The tutor could not answer right now. Please try again.");
  }
}

export const obj = (properties: Record<string, unknown>): Schema => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
export const str = { type: "string" };
export const arr = (items: unknown) => ({ type: "array", items });
