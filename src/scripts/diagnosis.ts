import pg from "pg";
import { embed } from "../embeddings/embeddings.js";

/**
 * Diagnóstico: ¿la columna de la tabla encaja con lo que devuelve el modelo de embeddings?
 * (Si no, pgvector rechaza las filas por la dimensión.)
 */
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const [vector] = await embed(["prueba de diagnóstico"]);
const distinct = new Set(vector).size;

const { rows: tbl } = await client.query("SELECT to_regclass('chunks') AS t");
if (!tbl[0].t) {
  console.log(
    `✗ La tabla chunks no existe. Ejecuta antes: npm run indexar (el modelo da ${vector.length} dimensiones).`,
  );
  await client.end();
  process.exit(1);
}

const { rows: col } = await client.query(
  `SELECT atttypmod AS dim FROM pg_attribute
    WHERE attrelid = 'chunks'::regclass AND attname = 'embedding'`,
);
const { rows: ext } = await client.query(
  "SELECT extversion FROM pg_extension WHERE extname = 'vector'",
);
const { rows: idx } = await client.query(
  "SELECT indexdef FROM pg_indexes WHERE tablename = 'chunks' AND indexname = 'chunks_embedding_idx'",
);
const { rows: stats } = await client.query(
  "SELECT count(*) AS filas, count(embedding) AS con_embedding FROM chunks",
);

const columnDim: number = col[0]?.dim;
console.table({
  "dimensión del modelo": vector.length,
  "dimensión de la columna": columnDim,
  "valores distintos en el vector": distinct,
  "versión de pgvector": ext[0]?.extversion ?? "no instalada",
  "índice HNSW": idx[0] ? "sí" : "no",
  "filas en chunks": Number(stats[0].filas),
  "filas con embedding": Number(stats[0].con_embedding),
});

if (vector.length !== columnDim) {
  console.log(
    `✗ No coinciden: el modelo da ${vector.length} y la columna es VECTOR(${columnDim}).`,
  );
} else if (distinct < 10) {
  console.log(
    "✗ El vector tiene muy pocos valores distintos: ¿falta encoding_format: 'float'?",
  );
} else {
  console.log("✓ Todo coincide.");
}
await client.end();
