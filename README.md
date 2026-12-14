# Laboratorio: RAG con pgvector

RAG sobre un corpus inventado (Vitalcore Nutrición Deportiva) que funciona igual con un buscador en memoria y con pgvector.

## Requisitos

- Node.js 22+
- Docker

## Configuración

1. Instalar dependencias: `npm install`
2. Crear el `.env` en la raíz:

   ```env
   OPENAI_API_KEY=<tu clave del curso>
   OPENAI_BASE_URL=https://ai.commitacademy.io/v1
   MODEL=fast
   MODEL_EMBEDDING=embed
   DATABASE_URL=postgresql://rag:rag@localhost:5433/rag
   ```

   Si quitas `DATABASE_URL`, `createSearch()` usa el buscador en memoria.

## Base de datos

```bash
docker compose up -d --wait   # Postgres + pgvector en el puerto 5433
npm run indexar               # ejecuta src/schemas/schema.sql y guarda el corpus
```

`indexar` se puede ejecutar varias veces: usa `INSERT ... ON CONFLICT (id) DO UPDATE` y no duplica filas.

## Ejecutar

```bash
npm run app -- ask "¿Cuánto cuesta la proteína IronWhey?"   # responde con el RAG
npm run app -- ranking "¿Me devolvéis el dinero?"           # memoria vs pgvector, con comprobación
npm run app -- versions                                     # dos versiones de la política, sin filtro y con fecha mínima
npm run diagnosis                                           # dimensión del modelo vs. columna, índice, filas
npm run update-corpus                                       # añade el documento extra (EXTRA_DOC)
```

Prueba del documento nuevo (antes y después):

```bash
npm run app -- ask "¿Vendéis magnesio y cuánto cuesta?"   # no lo sabe
npm run update-corpus
npm run app -- ask "¿Vendéis magnesio y cuánto cuesta?"   # responde con NocturMag
```

## Estructura

```
src/
  app.ts                    punto de entrada (ask, ranking, versions)
  RAG/naiveRag.ts           answerQuestion(search, question, k)
  search/search.ts          createMemorySearch, createPgSearch, createPgSearchSince, createSearch
  embeddings/embeddings.ts  embed() con encoding_format: "float"
  schemas/schema.sql        extensión vector, tabla chunks, índice HNSW (cosine)
  scripts/                  indexar, update-corpus, diagnosis
  data/                     corpus.ts y extra-doc.ts
```

## Apagar

```bash
docker compose down      # conserva los datos
docker compose down -v   # borra también los datos
```
