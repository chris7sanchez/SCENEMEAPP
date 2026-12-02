// Llamadas directas a Gemini, con tope de tiempo. Es la única puerta a Gemini
// desde que se quitó Genkit (02/12/2026): arrastraba zod 3, con un aviso alto.
//
// Por qué no Genkit aquí (26/10/2026): en Fotogramas, Gemini 2.5 Flash se ponía
// a «pensar» antes de contestar y pasaba de los 30 s; Vercel cortaba y al
// navegador le llegaba un texto de error en vez de JSON (Safari: «The string did
// not match the expected pattern»). Aquí el pensamiento va apagado
// (thinkingBudget 0), hay un tope propio y, si falla, el error dice por qué.

const MODELO = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

export type Parte = { text: string } | { inlineData: { mimeType: string; data: string } };

export class ErrorGemini extends Error {
    constructor(message: string, readonly codigo: 'sin_clave' | 'tiempo' | 'api' | 'respuesta') {
        super(message); this.name = 'ErrorGemini';
    }
}

/** Junta el texto de la respuesta de generateContent, sin los «pensamientos». */
function textoDe(respuesta: any): string {
    return (respuesta?.candidates?.[0]?.content?.parts ?? [])
        .map((p: any) => (typeof p?.text === 'string' && !p.thought ? p.text : '')).join('').trim();
}

/** Interpreta como JSON un texto del modelo (a veces lo envuelve en ```json). */
export function leerJson(texto: string): unknown {
    const limpio = texto.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    try { return JSON.parse(limpio); } catch { throw new ErrorGemini('la respuesta no es JSON', 'respuesta'); }
}

/** Saca el JSON de la respuesta de generateContent. */
export function extraerJson(respuesta: any): unknown {
    const texto = textoDe(respuesta);
    if (!texto) throw new ErrorGemini(`respuesta vacía (${respuesta?.candidates?.[0]?.finishReason ?? 'sin candidato'})`, 'respuesta');
    return leerJson(texto);
}

/** Una parte de imagen a partir de un dataURL (data:image/jpeg;base64,...). */
export function parteImagen(dataUrl: string): Parte {
    const coma = dataUrl.indexOf(',');
    return { inlineData: { mimeType: dataUrl.slice(5, dataUrl.indexOf(';')), data: dataUrl.slice(coma + 1) } };
}

async function pedir(cuerpo: object, modelo: string, tiempoMs: number): Promise<any> {
    const clave = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;
    if (!clave) throw new ErrorGemini('falta GOOGLE_GENAI_API_KEY', 'sin_clave');

    const corte = new AbortController();
    const reloj = setTimeout(() => corte.abort(), tiempoMs);
    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
            body: JSON.stringify(cuerpo),
            signal: corte.signal,
        });
        const datos = await res.json().catch(() => null);
        if (!res.ok) throw new ErrorGemini(`${modelo} ${res.status}: ${datos?.error?.message ?? 'sin detalle'}`, 'api');
        return datos;
    } catch (e) {
        if ((e as Error)?.name === 'AbortError') throw new ErrorGemini(`${modelo} tardó más de ${tiempoMs} ms`, 'tiempo');
        throw e;
    } finally {
        clearTimeout(reloj);
    }
}

export async function generarJson(partes: Parte[], esquema: object, { tiempoMs = 22_000, temperatura = 0.7 } = {}): Promise<unknown> {
    return extraerJson(await pedir({
        contents: [{ role: 'user', parts: partes }],
        generationConfig: {
            temperature: temperatura,
            responseMimeType: 'application/json',
            responseSchema: esquema,
            thinkingConfig: { thinkingBudget: 0 },
        },
    }, MODELO, tiempoMs));
}

interface OpcionesTexto {
    modelo?: string;
    sistema?: string;
    temperatura?: number;
    /** Si se da un esquema, Gemini contesta en JSON con esa forma. */
    esquema?: object;
    tiempoMs?: number;
}

/** Texto libre (o JSON con esquema) dejando que el modelo piense lo que necesite. */
export async function generarTexto(partes: Parte[], { modelo = MODELO, sistema, temperatura, esquema, tiempoMs = 50_000 }: OpcionesTexto = {}): Promise<string> {
    const datos = await pedir({
        contents: [{ role: 'user', parts: partes }],
        ...(sistema && { systemInstruction: { parts: [{ text: sistema }] } }),
        generationConfig: {
            temperature: temperatura,
            ...(esquema && { responseMimeType: 'application/json', responseSchema: esquema }),
        },
    }, modelo, tiempoMs);
    return textoDe(datos);
}

/** Repite con espera creciente los fallos pasajeros (cuota, saturación). */
export async function conReintentos<T>(fn: () => Promise<T>, { reintentos = 3, esperaMs = 1000 } = {}): Promise<T> {
    for (let intento = 0; ; intento++) {
        try {
            return await fn();
        } catch (e) {
            const mensaje = (e as Error).message?.toLowerCase() ?? '';
            const pasajero = ['rate limit', 'quota', 'timeout', '503', '429', 'overloaded'].some((s) => mensaje.includes(s));
            if (!pasajero || intento === reintentos) throw e;
            const espera = Math.min(esperaMs * 2 ** intento, 10_000);
            console.warn(`[Gemini] reintento ${intento + 1}/${reintentos} en ${espera} ms`);
            await new Promise((r) => setTimeout(r, espera));
        }
    }
}
