-- Activar la extensión
CREATE EXTENSION IF NOT EXISTS vector;

-- Crear la tabla de chunks
-- (id es texto, no UUID: así cada fila lleva el id legible del documento, como "devoluciones-2026",
-- y ON CONFLICT (id) sabe qué fila actualizar al volver a indexar)
CREATE TABLE IF NOT EXISTS chunks (
  id        TEXT PRIMARY KEY,
  content   TEXT,
  metadata  JSONB,
  embedding VECTOR(1024)   -- la dimensión del modelo de embeddings (embed: 1024)
);

-- Crear índice HNSW para búsqueda eficiente
CREATE INDEX IF NOT EXISTS chunks_embedding_idx
  ON chunks USING hnsw (embedding vector_cosine_ops);
