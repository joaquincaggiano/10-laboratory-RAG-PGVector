import { readFile } from "node:fs/promises";
import pg from "pg";
import { embed } from "../embeddings/embeddings.js";
import { CORPUS } from "../data/corpus.js";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

await client.query(
  await readFile(new URL("../schemas/schema.sql", import.meta.url), "utf8"),
);

const vectores = await embed(CORPUS.map((doc) => doc.text));

for (const [i, doc] of CORPUS.entries()) {
  const metadata = { title: doc.title, source: doc.source, date: doc.date };
  // ON CONFLICT: volver a indexar actualiza la fila en lugar de duplicarla.
  await client.query(
    `INSERT INTO chunks (id, content, metadata, embedding)
     VALUES ($1, $2, $3, $4::vector)
     ON CONFLICT (id) DO UPDATE
       SET content = $2, metadata = $3, embedding = $4::vector`,
    [doc.id, doc.text, metadata, JSON.stringify(vectores[i])],
  );
}

const { rows } = await client.query("SELECT count(*) FROM chunks");
console.log(`Tabla chunks: ${rows[0].count} filas`);
await client.end();
