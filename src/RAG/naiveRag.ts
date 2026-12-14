import { client, MODEL } from "../config/config.js";
import type { Search, SearchResult } from "../types/common.types.js";

const SYSTEM_PROMPT = `Eres el asistente de Vitalcore Nutrición Deportiva, una tienda de suplementos.
Responde SOLO con la información del contexto. Si el contexto no contiene la respuesta, di claramente que no lo sabes.
Responde en español, de forma breve.`;

function buildContext(chunks: SearchResult[]): string {
  return chunks.map((c) => `[${c.id}] ${c.title}\n${c.text}`).join("\n\n");
}

export async function answerQuestion(search: Search, question: string, k = 3) {
  // 1. Recuperar
  const chunks = await search(question, k);

  // 2. Construir el contexto
  const context = buildContext(chunks);

  // 3. Responder
  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Contexto:\n${context}\n\nPregunta: ${question}`,
      },
    ],
  });

  const answer = completion.choices[0]?.message.content ?? "";

  return answer;
}
