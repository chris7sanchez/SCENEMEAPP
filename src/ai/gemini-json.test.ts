import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { generarTexto, generarJson, conReintentos } from './gemini-json';

const respuesta = (texto: string, status = 200) => new Response(
    JSON.stringify(status === 200
        ? { candidates: [{ content: { parts: [{ text: texto }] } }] }
        : { error: { message: texto } }),
    { status },
);

describe('llamadas directas a Gemini', () => {
    const peticion = vi.fn();
    const cuerpo = () => JSON.parse(peticion.mock.calls[0][1].body);

    beforeEach(() => {
        vi.stubEnv('GOOGLE_GENAI_API_KEY', 'clave-de-prueba');
        vi.stubGlobal('fetch', peticion);
        peticion.mockReset();
    });
    afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

    it('generarTexto devuelve el texto y manda instrucción de sistema, modelo y temperatura', async () => {
        peticion.mockResolvedValue(respuesta('INT. BAR - NOCHE'));

        const texto = await generarTexto([{ text: 'escribe' }], { modelo: 'gemini-flash-latest', sistema: 'eres guionista', temperatura: 0.9 });

        expect(texto).toBe('INT. BAR - NOCHE');
        expect(peticion.mock.calls[0][0]).toContain('/models/gemini-flash-latest:generateContent');
        expect(cuerpo().systemInstruction).toEqual({ parts: [{ text: 'eres guionista' }] });
        expect(cuerpo().generationConfig).toEqual({ temperature: 0.9 });
    });

    it('generarJson sigue pidiendo JSON con el pensamiento apagado', async () => {
        peticion.mockResolvedValue(respuesta('{"a":1}'));

        const datos = await generarJson([{ text: 'x' }], { type: 'OBJECT' });

        expect(datos).toEqual({ a: 1 });
        expect(cuerpo().generationConfig).toMatchObject({ responseMimeType: 'application/json', thinkingConfig: { thinkingBudget: 0 } });
    });

    it('conReintentos repite ante un 429 y devuelve el resultado', async () => {
        peticion.mockResolvedValueOnce(respuesta('cuota', 429)).mockResolvedValueOnce(respuesta('ya'));

        const texto = await conReintentos(() => generarTexto([{ text: 'x' }]), { esperaMs: 1 });

        expect(texto).toBe('ya');
        expect(peticion).toHaveBeenCalledTimes(2);
    });

    it('conReintentos no repite ante una clave inválida', async () => {
        peticion.mockResolvedValue(respuesta('API key not valid', 400));

        await expect(conReintentos(() => generarTexto([{ text: 'x' }]), { esperaMs: 1 })).rejects.toThrow('400');
        expect(peticion).toHaveBeenCalledTimes(1);
    });
});
