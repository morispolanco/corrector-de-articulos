import { GoogleGenAI, Type } from "@google/genai";
import type { Article, ErrorDetail } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const errorsSchema = {
  type: Type.OBJECT,
  properties: {
    errores: {
      type: Type.ARRAY,
      description: "Una lista de todos los errores gramaticales y ortográficos encontrados en los artículos.",
      items: {
        type: Type.OBJECT,
        properties: {
          citaOriginal: {
            type: Type.STRING,
            description: "La frase o fragmento exacto del texto original que contiene el error."
          },
          fuenteURL: {
            type: Type.STRING,
            description: "La URL del artículo donde se encontró el error."
          },
          explicacionError: {
            type: Type.STRING,
            description: "Una explicación clara y concisa de por qué es un error gramatical u ortográfico. Debe citar la regla correspondiente si es aplicable. Especial atención a la regla de mayúsculas en títulos en español."
          },
          sugerenciaCorreccion: {
            type: Type.STRING,
            description: "La versión corregida de la frase o fragmento."
          }
        },
        required: ["citaOriginal", "fuenteURL", "explicacionError", "sugerenciaCorreccion"]
      }
    }
  },
  required: ["errores"]
};

const summarySchema = {
    type: Type.OBJECT,
    properties: {
        informeGeneral: {
            type: Type.STRING,
            description: "Un resumen ejecutivo formal y profesional del análisis realizado. Debe sintetizar la calidad general de los textos, identificar las categorías de errores predominantes y ofrecer una evaluación concisa de los hallazgos. El tono debe ser objetivo y directo."
        }
    },
    required: ["informeGeneral"]
};

const checkApiKey = () => {
    if (!process.env.API_KEY) {
        throw new Error("La clave de API de Gemini no está configurada.");
    }
};

export const findErrorsInArticles = async (articles: Article[]): Promise<ErrorDetail[]> => {
    checkApiKey();

    if (articles.every(a => !a.text.trim())) {
        return [];
    }

    const articlesContent = articles
        .filter(a => a.text.trim())
        .map((article, index) => {
            return `--- ARTÍCULO ${index + 1} (Fuente: ${article.url || 'No proporcionada'}) ---\n${article.text}\n--- FIN ARTÍCULO ${index + 1} ---`;
        })
        .join('\n\n');

    const prompt = `
        Analiza los siguientes artículos de opinión. Identifica todos los errores ortográficos y gramaticales. 
        Presta especial atención a la regla de capitalización en español para títulos y subtítulos (solo la primera palabra y nombres propios llevan mayúscula inicial).
        Para cada error, proporciona el fragmento original, la URL de origen, una explicación detallada del error y una sugerencia para corregirlo.
        NO generes un resumen general todavía. Solo devuelve la lista de errores.

        ${articlesContent}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: errorsSchema,
            },
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText) as { errores: ErrorDetail[] };
        return result.errores || [];
    } catch (error) {
        console.error("Error al llamar a la API de Gemini para buscar errores:", error);
        throw new Error("No se pudo obtener una respuesta válida del servicio de análisis. Por favor, inténtalo de nuevo.");
    }
};

export const generateSummary = async (errors: ErrorDetail[]): Promise<string> => {
    checkApiKey();

    if (errors.length === 0) {
        return "Tras la revisión manual, se ha determinado que no hay errores en los textos proporcionados. El material cumple con las normativas gramaticales y ortográficas evaluadas.";
    }

    const prompt = `
        Basado en la siguiente lista de errores confirmados que un usuario ha revisado en uno o más artículos, elabora un informe técnico consolidado y profesional.
        El informe debe ser un resumen ejecutivo formal que sintetice la calidad general de los textos, identifique las categorías de errores predominantes (p. ej., "errores de puntuación", "faltas de concordancia", "uso incorrecto de mayúsculas"), y ofrezca una evaluación concisa de los hallazgos. El tono debe ser objetivo y directo.
        
        Aquí está la lista de errores confirmados para tu análisis:
        ${JSON.stringify(errors, null, 2)}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: summarySchema,
            },
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText) as { informeGeneral: string };
        return result.informeGeneral;
    } catch (error) {
        console.error("Error al llamar a la API de Gemini para generar el resumen:", error);
        throw new Error("No se pudo generar el resumen del informe. Por favor, inténtalo de nuevo.");
    }
};