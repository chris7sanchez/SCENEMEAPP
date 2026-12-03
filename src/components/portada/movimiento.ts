'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';

const REDUCIR = '(prefers-reduced-motion: reduce)';

function suscribir(avisar: () => void) {
    const consulta = matchMedia(REDUCIR);
    consulta.addEventListener('change', avisar);
    return () => consulta.removeEventListener('change', avisar);
}

/**
 * ¿Hay movimiento? Sí, salvo que el visitante haya pedido reducirlo. En el
 * servidor la respuesta es «no»: la portada sale abierta y quieta, y al
 * hidratar se pone en marcha.
 */
export function useHayMovimiento(): boolean {
    return useSyncExternalStore(
        suscribir,
        () => !matchMedia(REDUCIR).matches,
        () => false,
    );
}

/** Lo mismo, repartido por la portada sin volver a preguntar al navegador. */
export const Movimiento = createContext(false);
export const useMovimiento = () => useContext(Movimiento);
