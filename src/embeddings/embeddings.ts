import { client, MODEL_EMBEDDING } from "../config/config.js";

/** Un embedding por texto, en una sola llamada. */
export async function embed(texts: string[]): Promise<number[][]> {
  const response = await client.embeddings.create({
    model: MODEL_EMBEDDING,
    input: texts,
    // Sin esto, el servicio del curso devuelve vectores rotos (solo ceros y unos).
    encoding_format: "float",
  });
  return response.data.map((item) => item.embedding);
}
