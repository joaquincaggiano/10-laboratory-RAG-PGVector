import { client, MODEL_EMBEDDING } from "../config/config.js";

const cache = new Map<string, number[]>();

/** Un embedding por texto, en una sola llamada. */
export async function embed(texts: string[]): Promise<number[][]> {
  const missing = [...new Set(texts.filter((t) => !cache.has(t)))];
  if (missing.length > 0) {
    const response = await client.embeddings.create({
      model: MODEL_EMBEDDING,
      input: missing,
      // Sin esto, el servicio del curso devuelve vectores rotos (solo ceros y unos).
      encoding_format: "float",
    });
    response.data.forEach((item, i) => cache.set(missing[i], item.embedding));
  }
  return texts.map((t) => cache.get(t)!);
}
