import type { UserProfile } from './types';

/**
 * Lo que se escribe en users/{uid}.profile. Se guarda con setDoc merge, así que
 * lo que NO va aquí se conserva: sin fotos o vídeo nuevos, los de antes siguen.
 * Nunca van File ni undefined: Firestore los rechaza.
 */
export function perfilAGuardar(formulario: UserProfile, fotos: string[], video: string | null) {
    const { photos: _f, video: _v, ...datos } = formulario;
    return {
        ...Object.fromEntries(Object.entries(datos).filter(([, v]) => v !== undefined)),
        ...(fotos.length ? { photos: fotos } : {}),
        ...(video ? { video } : {}),
    };
}
