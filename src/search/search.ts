import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { CORPUS } from "../data/corpus.js";
import { embed } from "../embeddings/embeddings.js";
import {
  Chunk,
  Search,
  SearchResult,
  SearchSince,
} from "../types/common.types.js";
import pg from "pg";

const INDEX_PATH = new URL("../../indice.json", import.meta.url);

type IndexEntry = { id: string; vector: number[] };

// Validamos que el indice.json tenga los mismos documentos que el corpus y en el mismo orden.
function isIndexValid(index: IndexEntry[]): boolean {
  return (
    Array.isArray(index) &&
    index.length === CORPUS.length &&
    index.every((entry, i) => entry.id === CORPUS[i].id)
  );
}

// Cargamos el indice.json si existe y es válido; si no, calculamos los embeddings y lo guardamos.
async function loadOrBuildVectors(): Promise<number[][]> {
  if (existsSync(INDEX_PATH)) {
    const index: IndexEntry[] = JSON.parse(readFileSync(INDEX_PATH, "utf-8"));
    if (isIndexValid(index)) {
      return index.map((entry) => entry.vector);
    }
    console.warn("indice.json no coincide con el corpus, se recalcula.");
  }

  const vectors = await embed(CORPUS.map((doc) => doc.text));
  const index: IndexEntry[] = CORPUS.map((doc, i) => ({
    id: doc.id,
    vector: vectors[i],
  }));
  writeFileSync(INDEX_PATH, JSON.stringify(index));
  return vectors;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function createMemorySearch(): Promise<Search> {
  const vectors = await loadOrBuildVectors();

  return async (question, k) => {
    const [questionVector] = await embed([question]);
    return CORPUS.map((doc, i) => ({
      ...doc,
      similarity: cosineSimilarity(questionVector, vectors[i]),
    }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, k);
  };
}

function rowToResult(row: any): SearchResult {
  return {
    id: row.id,
    title: row.metadata.title,
    source: row.metadata.source,
    date: row.metadata.date,
    text: row.content,
    similarity: Number(row.similarity),
  };
}

export async function createPgSearch(
  connectionString: string,
): Promise<Search> {
  // allowExitOnIdle: que el script termine sin tener que cerrar la conexión a mano.
  const pool = new pg.Pool({ connectionString, allowExitOnIdle: true });

  return async (question, k) => {
    const [questionVector] = await embed([question]);
    // <=> es la distancia coseno de pgvector: 1 - distancia = similitud coseno.
    const { rows } = await pool.query(
      `SELECT id, content, metadata, 1 - (embedding <=> $1::vector) AS similarity
         FROM chunks
        ORDER BY embedding <=> $1::vector
        LIMIT $2`,
      [JSON.stringify(questionVector), k],
    );
    return rows.map(rowToResult);
  };
}

/**
 * Variante de createPgSearch que solo considera los documentos con fecha >= minDate (AAAA-MM-DD).
 * El filtro es un WHERE normal sobre metadata->>'date', antes de ordenar por distancia.
 */
export async function createPgSearchSince(
  connectionString: string,
): Promise<SearchSince> {
  const pool = new pg.Pool({ connectionString, allowExitOnIdle: true });

  return async (question, k, minDate) => {
    const [questionVector] = await embed([question]);
    const { rows } = await pool.query(
      `SELECT id, content, metadata, 1 - (embedding <=> $1::vector) AS similarity
         FROM chunks
        WHERE (metadata->>'date')::date >= $3::date
        ORDER BY embedding <=> $1::vector
        LIMIT $2`,
      [JSON.stringify(questionVector), k, minDate],
    );
    return rows.map(rowToResult);
  };
}

export async function createSearch(): Promise<Search> {
  const url = process.env.DATABASE_URL;
  return url ? createPgSearch(url) : createMemorySearch();
}
