// La lógica de la portada nueva, sin React ni DOM, para poder probarla.

const VUELTA = Math.PI * 2;

/** Qué fotograma del carrete está delante para un giro dado (radianes). */
export function indiceFrontal(giro: number, n: number): number {
    const i = Math.round(-giro / (VUELTA / n)) % n;
    return (i + n) % n;
}

/** El giro que trae el fotograma i delante, por el camino más corto desde `actual`. */
export function giroPara(i: number, actual: number, n: number): number {
    const objetivo = -i * (VUELTA / n);
    return objetivo + Math.round((actual - objetivo) / VUELTA) * VUELTA;
}

/**
 * A qué distancia del fotograma de delante va la cámara para que ocupe como
 * mucho `fraccion` del ancho y el carrete quepa también de alto.
 */
export function distanciaCamara(m: { aspecto: number; fov: number; ancho: number; alto: number; fraccion: number }): number {
    const t = 2 * Math.tan((m.fov * Math.PI) / 360);
    return Math.max(m.ancho / (m.fraccion * t * m.aspecto), (m.alto * 1.5) / t);
}

export interface Mando {
    giro: number;      // dónde está el carrete
    destino: number;   // adónde va
    tocado: number;    // cuándo lo tocó alguien por última vez (ms)
    raton: { x: number; y: number };
    sujeto?: boolean;  // hay un dedo o el ratón encima, arrastrando
    pausa?: boolean;   // han pulsado «pausar»
}

/** Sin nadie tocando, la película avanza sola un fotograma cada 4,5 s. */
export const PAUSA_MS = 4500;

/** Un cuadro de animación: escribe en el mando el giro que toca. */
export function moverCarrete(m: Mando, c: { n: number; dt: number; ahora: number; movimiento: boolean }) {
    if (c.movimiento && !m.sujeto && !m.pausa && c.ahora - m.tocado > PAUSA_MS) {
        m.destino = giroPara((indiceFrontal(m.destino, c.n) + 1) % c.n, m.destino, c.n);
        m.tocado = c.ahora;
    }
    m.giro += (m.destino - m.giro) * (c.movimiento ? 1 - Math.exp(-Math.min(c.dt, 0.05) * 6) : 1);
}

export interface Replica { quien: 'otro' | 'tu'; texto: string }

/** Una escena corta de muestra, escrita para la portada. */
export const REPLICAS: Replica[] = [
    { quien: 'otro', texto: 'Has vuelto tarde. Otra vez.' },
    { quien: 'tu', texto: 'La prueba se alargó.' },
    { quien: 'otro', texto: '¿Y? ¿Te han dicho algo?' },
    { quien: 'tu', texto: 'Que quieren verme mañana.' },
    { quien: 'otro', texto: 'Entonces no deshagas la maleta.' },
];

export interface Paso { fase: 'parado' | 'suena' | 'tuturno' | 'fin'; linea: number }

/** Del paso actual al siguiente. */
export function siguientePaso({ fase, linea }: Paso): Paso {
    if (fase === 'parado' || fase === 'fin') return { fase: 'suena', linea: 0 };
    const i = linea + 1;
    if (i >= REPLICAS.length) return { fase: 'fin', linea };
    return { fase: REPLICAS[i].quien === 'tu' ? 'tuturno' : 'suena', linea: i };
}
