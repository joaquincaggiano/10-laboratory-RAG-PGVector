# Laboratorio: RAG con pgvector

## Enunciado

**Objetivo:** construir un RAG que funcione igual con un buscador en memoria y con pgvector.

Programa en Python o TypeScript, a mano o con ayuda de una IA: lo importante es que entiendas el concepto y cómo funciona. Las funciones van en inglés (`create_pg_search` en Python, `createPgSearch` en TypeScript).

---

## Actividades a realizar

### 1. Preparación

Crear una carpeta `laboratorio-pgvector` e instalar la librería oficial de OpenAI, la que carga el `.env` y el cliente de Postgres:

- **Python:**
  ```bash
  python3 -m venv .venv
  # activar el entorno
  pip install openai python-dotenv "psycopg[binary]"
  ```
- **TypeScript:**
  ```bash
  npm init -y
  npm pkg set type=module
  npm install openai dotenv pg
  npm install --save-dev tsx @types/pg
  ```

#### Arrancar un Postgres con pgvector

En local, con Docker. Crea un `compose.yaml` en la carpeta:

```yaml
services:
  db:
    image: pgvector/pgvector:pg17
    environment:
      POSTGRES_USER: rag
      POSTGRES_PASSWORD: rag
      POSTGRES_DB: rag
    ports:
      - "5433:5432" # 5433 en tu máquina, para no chocar con un Postgres que ya tengas
    volumes:
      - datos:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U rag -d rag"]
      interval: 2s
      retries: 15

volumes:
  datos:
```

Y arráncalo con:

```bash
docker compose up -d --wait
```

La conexión es `postgresql://rag:rag@localhost:5433/rag`.

#### Crear el archivo `.env`

```env
OPENAI_API_KEY=<tu clave del curso>
OPENAI_BASE_URL=https://ai.commitacademy.io/v1
MODELO=fast
MODELO_EMBEDDING=embed
DATABASE_URL=postgresql://rag:rag@localhost:5433/rag
```

### 2. El corpus

Inventa una empresa pequeña (una academia, un gimnasio, una tienda...) y escribe entre **8 y 12 documentos** cortos, de uno o dos párrafos. Tiene que ser inventada: así el modelo no puede saber nada de ella, y cualquier dato correcto que dé tiene que venir de tus documentos.

Cada documento tiene: `id`, `title`, `source`, `date` (AAAA-MM-DD) y `text`. Entre ellos tiene que haber, a propósito:

- **Dos versiones de la misma política** (por ejemplo, las cancelaciones de 2024 y las de 2026), con datos distintos y fechas distintas.
- **Un documento con vocabulario formal** sobre algo que la gente pregunta de forma coloquial ("reembolso" frente a "me devolvéis el dinero").

Prepara también, aparte, **un documento que no esté en el corpus**: lo añadirás durante el laboratorio.

> Con un documento por chunk basta.

---

## Lo que tiene que hacer tu código

| #   | Componente                          | Descripción                                                                                                                                                                                                                                                     |
| --- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Contrato**                        | `search(question, k)` devuelve los `k` chunks más parecidos, cada uno con `id`, `title`, `source`, `date`, `text` y `similarity`. La similitud es coseno: de −1 a 1, más es mejor. Ningún campo menciona el almacén.                                            |
| 2   | **RAG**                             | `answerQuestion(search, question, k)` busca, monta el contexto con los chunks y llama al modelo con un prompt que le pida responder **solo** con ese contexto. Recibe `search` como parámetro y no sabe en qué almacén busca.                                   |
| 3   | **Buscador en memoria**             | `createMemorySearch()` calcula los embeddings del corpus y busca con la similitud coseno calculada a mano (producto escalar dividido entre el producto de las normas).                                                                                          |
| 4   | **Esquema**                         | `schema.sql`: la extensión `vector`, una tabla `chunks` con `id`, `content`, `metadata` (jsonb) y el `embedding` (vector con la dimensión de tu modelo), y un índice HNSW con `vector_cosine_ops`. Que se pueda ejecutar dos veces sin error (`IF NOT EXISTS`). |
| 5   | **Indexar sin duplicar**            | Un script `indexar` que ejecuta el esquema y guarda los documentos con `INSERT ... ON CONFLICT (id) DO UPDATE`. Ejecutarlo dos veces debe dejar el mismo número de filas.                                                                                       |
| 6   | **Adaptador de pgvector**           | `createPgSearch(databaseUrl)` cumple el mismo contrato. Ordena por distancia (`ORDER BY embedding <=> ...`) y devuelve la similitud coseno: `1 - distancia`.                                                                                                    |
| 7   | **Elegir almacén en un solo sitio** | `createSearch()` devuelve el de pgvector si hay `DATABASE_URL`, y el de memoria si no.                                                                                                                                                                          |
| 8   | **Filtrar por metadatos**           | Una variante de la búsqueda en pgvector que acepte una fecha mínima y la aplique con un `WHERE` sobre `metadata->>'date'`.                                                                                                                                      |

### Tres pistas

1. Pasa `encoding_format: "float"` al pedir los embeddings. Con el formato por defecto, el servicio del curso devuelve vectores que no sirven.
2. Para pasar un vector a Postgres sin librerías extra, mándalo como texto (`JSON.stringify(vector)` o `str(vector)`) y conviértelo en la consulta con `$1::vector` (`%s::vector` en Python).
3. Si pgvector rechaza la fila por la dimensión, la columna no coincide con lo que devuelve tu modelo de embeddings. Mira la longitud del vector antes de cambiar la tabla.

---

## 📦 Entregable

El estudiante deberá enviar un archivo `.zip` que contenga:

### 💻 Código

El código fuente, el corpus, `esquema.sql`, `compose.yaml` (si usas Docker) y un `README` breve con cómo arrancar la base de datos, indexar y ejecutar.

### 📸 Capturas

Una captura de cada comprobación:

- [ ] El ranking de memoria y el de pgvector, uno junto al otro.
- [ ] El recuento de filas después de indexar dos veces.
- [ ] El antes y el después de añadir el documento.
- [ ] La pregunta de las dos versiones, sin filtro y con él.
- [ ] La salida del diagnóstico.

---

## 🔒 Buenas prácticas

- No incluir el `.env` ni las carpetas de dependencias (`.venv`, `node_modules`) en el `.zip`.
- No mostrar la clave ni la contraseña de la base de datos en las capturas. Si usas Neon, la `DATABASE_URL` lleva la contraseña dentro.
- Indexar una sola vez y reutilizar la tabla: con `ON CONFLICT` puedes volver a ejecutar el script sin duplicar, pero cada ejecución vuelve a pagar los embeddings.
- Apagar el contenedor al terminar con `docker compose down`. Con `docker compose down -v` se borran también los datos.
