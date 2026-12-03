'use server';

import { generarTexto } from '@/ai/gemini-json';
import { frenarAccionIA } from '@/lib/seguridad-acciones';

export interface ScriptInput {
    language?: string;
    genre?: string;
    secondaryGenre?: string;
    logline?: string;
    numActors?: string | number;
    genderActors?: string;
    locationPreference?: string;
    length?: string;
    props?: string;
    endingType?: string;
    tones?: string[];
}

/**
 * SERVICIO PROFESIONAL DE GENERACIÓN
 * Restaurado con diagnósticos avanzados para producción.
 */
export async function generateVideoScript(input: ScriptInput): Promise<{ script?: string, error?: string }> {
    await frenarAccionIA();
    try {
        console.log("[AI Flow] Iniciando generación del guion...");

        // 1. Verificación de Seguridad (API Key o Service Account)
        if (!process.env.GOOGLE_GENAI_API_KEY && !process.env.GEMINI_API_KEY && !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL) {
            return { error: "CONFIGURACIÓN: No se detectaron credenciales de IA (API Key o Service Account) en el servidor." };
        }

        // 2. Generación
        const script = await generarTexto([{ text: `You are a professional screenwriter. Generate a complete screenplay in ${input.language || 'Spanish'}.
            
            CONTEXT:
            - Genre: ${input.genre} ${input.secondaryGenre ? ` / ${input.secondaryGenre}` : ''}
            - Logline: ${input.logline}
            - Cast: ${input.numActors} actors (${input.genderActors || 'Any'})
            - Location: ${input.locationPreference || 'Any'}
            - Estimated Length: ${input.length || '30 seconds'}
            - Props to include: ${input.props || 'None specific'}
            - Ending Type: ${input.endingType || 'Surprise me'}
            - Specific Tones: ${(input.tones || []).join(', ')}
            
            FORMATTING:
            - Professional Courier style (0 spaces for scenery, 35 for characters, 25 for dialogue).
            - NO MARKDOWN in the final text.
            - USE SPACES for indenting.` }], { temperatura: 0.9, tiempoMs: 90_000 });

        if (!script) {
            return { error: "La IA respondió pero no generó texto. Comprueba que el logline no viole políticas de seguridad." };
        }

        return { script };

    } catch (e: any) {
        console.error("[AI Flow] Error Crítico:", e);

        let errorMessage = "Error desconocido en el servidor de IA.";
        
        // Detección específica de error 429 o de cuota excedida
        if (e?.message?.includes("429") || e?.status === 429 || e?.message?.toLowerCase().includes("quota")) {
            errorMessage = "Has superado la cuota gratuita de tu API Key de Gemini. Por favor, asocia una tarjeta de crédito en Google AI Studio o genera una cuenta/API Key nueva para continuar.";
        } else if (e?.message) {
            errorMessage = e.message;
        }

        return {
            error: `Fallo de Engine AI: ${errorMessage}`
        };
    }
}




