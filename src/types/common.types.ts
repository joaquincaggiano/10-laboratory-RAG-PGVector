export type Chunk = {
  id: string;
  title: string;
  source: string;
  date: string;
  text: string;
};

export type SearchResult = Chunk & { similarity: number };

export type Search = (question: string, k: number) => Promise<SearchResult[]>;

/** Como Search, pero solo devuelve chunks con fecha >= minDate (AAAA-MM-DD). */
export type SearchSince = (
  question: string,
  k: number,
  minDate: string,
) => Promise<SearchResult[]>;

export type QuestionKind = "simple" | "chain" | "colloquial" | "no-answer";

export type Question = {
  id: string;
  text: string;
  kind: QuestionKind;
  /** Respuesta esperada, para decidir a mano si la respuesta del sistema fue correcta. */
  expected: string;
};
