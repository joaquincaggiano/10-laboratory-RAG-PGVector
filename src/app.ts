import { answerQuestion } from "./RAG/naiveRag.js";
import {
  createMemorySearch,
  createPgSearch,
  createPgSearchSince,
  createSearch,
} from "./search/search.js";
import type { SearchResult } from "./types/common.types.js";

const [command, ...rest] = process.argv.slice(2);
const DATABASE_URL = process.env.DATABASE_URL;
const VERSIONS_QUESTION =
  "¿Cuántos días tengo para devolver un producto y cuándo me devolvéis el dinero?";
const MIN_DATE = "2026-01-01";

function table(results: SearchResult[]) {
  return results.map((r) => ({
    id: r.id,
    title: r.title.slice(0, 40),
    date: r.date,
    similarity: Number(r.similarity.toFixed(4)),
  }));
}

function requireDb(): string {
  if (!DATABASE_URL) throw new Error("Falta DATABASE_URL en el .env");
  return DATABASE_URL;
}

switch (command) {
  case "ask": {
    // npm run app -- ask "¿Vendéis magnesio?"
    const question = rest.join(" ");
    if (!question) throw new Error('Uso: npm run app -- ask "tu pregunta"');
    console.log(await answerQuestion(await createSearch(), question));
    break;
  }
  case "ranking": {
    // Memoria y pgvector con la misma pregunta: mismos documentos, misma similitud.
    const question =
      rest.join(" ") || "¿Me devolvéis el dinero si no me gusta?";
    console.log(`Pregunta: ${question}`);
    const inMemory = await (await createMemorySearch())(question, 5);
    const inPg = await (await createPgSearch(requireDb()))(question, 5);
    console.log("En memoria:");
    console.table(table(inMemory));
    console.log("En pgvector:");
    console.table(table(inPg));

    // Comprobación: mismo orden de ids y diferencia máxima de similitud.
    const sameOrder =
      inMemory.length === inPg.length &&
      inMemory.every((r, i) => r.id === inPg[i].id);
    const maxDiff = Math.max(
      ...inMemory.map((r, i) =>
        Math.abs(r.similarity - (inPg[i]?.similarity ?? NaN)),
      ),
    );
    console.log(
      sameOrder && maxDiff < 1e-4
        ? `✓ Mismo ranking en los dos almacenes (diferencia máxima de similitud: ${maxDiff.toExponential(1)})`
        : `✗ Los rankings difieren (mismo orden: ${sameOrder}, diferencia máxima: ${maxDiff.toFixed(4)})`,
    );
    break;
  }
  case "versions": {
    // Las dos versiones de la política: sin filtro y con fecha mínima.
    const url = requireDb();
    console.log(`Pregunta: ${VERSIONS_QUESTION}\n\nSin filtro:`);
    console.log(
      await answerQuestion(await createPgSearch(url), VERSIONS_QUESTION),
    );
    const since = await createPgSearchSince(url);
    console.log(`\nCon fecha mínima ${MIN_DATE}:`);
    console.log(
      await answerQuestion((q, k) => since(q, k, MIN_DATE), VERSIONS_QUESTION),
    );
    break;
  }
  default:
    console.log(`Uso: npm run app -- <comando>
  ask "<pregunta>"   responde con el almacén que elija createSearch()
  ranking [pregunta] ranking de memoria y de pgvector, uno tras otro
  versions           pregunta de las dos políticas, sin filtro y con él`);
}
