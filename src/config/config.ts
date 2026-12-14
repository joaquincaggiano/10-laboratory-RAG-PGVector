/**
 * El cliente del servicio del curso con el SDK de OpenAI.
 * Todos los ejemplos de la versión OpenAI importan de aquí.
 */

import "dotenv/config";
import OpenAI from "openai";

// Lee OPENAI_API_KEY y OPENAI_BASE_URL del .env.
export const client = new OpenAI();

export const MODEL = process.env.MODEL ?? "fast";
export const MODEL_EMBEDDING = process.env.MODEL_EMBEDDING ?? "embed";
export const DIMENSIONS = 1024;
