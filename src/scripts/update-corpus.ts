import pg from "pg";
import { embed } from "../embeddings/embeddings.js";
import { EXTRA_DOC } from "../data/extra-doc.js";

/**
 * Añade el documento extra (fuera de CORPUS) a pgvector.
 * Es idempotente: ejecutarlo dos veces no duplica la fila (ON CONFLICT).
 */
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const newDoc = EXTRA_DOC;
const [vector] = await embed([newDoc.text]);
const metadata = {
  title: newDoc.title,
  source: newDoc.source,
  date: newDoc.date,
};

await client.query(
  `INSERT INTO chunks (id, content, metadata, embedding)
   VALUES ($1, $2, $3, $4::vector)
   ON CONFLICT (id) DO UPDATE
     SET content = $2, metadata = $3, embedding = $4::vector`,
  [newDoc.id, newDoc.text, metadata, JSON.stringify(vector)],
);

const { rows } = await client.query("SELECT count(*) FROM chunks");
console.log(
  `Documento ${newDoc.id} guardado. Tabla chunks: ${rows[0].count} filas`,
);
await client.end();
