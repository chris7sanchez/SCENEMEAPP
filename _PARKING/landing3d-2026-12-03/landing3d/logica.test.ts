import { describe, expect, it } from 'vitest';
import { distanciaCamara, giroPara, indiceFrontal, moverCarrete, PAUSA_MS, REPLICAS, siguientePaso, type Mando, type Paso } from './logica';

const PASO = (Math.PI * 2) / 8;

describe('el carrete', () => {
    it('sin girar, delante está el primer fotograma', () => {
        expect(indiceFrontal(0, 8)).toBe(0);
    });
    it('girar un paso hacia la izquierda trae el siguiente', () => {
        expect(indiceFrontal(-PASO, 8)).toBe(1);
        expect(indiceFrontal(PASO, 8)).toBe(7);
    });
    it('aguanta muchas vueltas', () => {
        expect(indiceFrontal(-PASO * (8 * 5 + 3), 8)).toBe(3);
        expect(indiceFrontal(PASO * (8 * 5 + 3), 8)).toBe(5);
    });
    it('va a un fotograma por el camino corto', () => {
        expect(giroPara(7, 0, 8)).toBeCloseTo(PASO);
        expect(giroPara(1, 0, 8)).toBeCloseTo(-PASO);
        expect(giroPara(0, -Math.PI * 2 + 0.1, 8)).toBeCloseTo(-Math.PI * 2);
    });
    it('en vertical la cámara se aleja lo justo para que quepa el fotograma', () => {
        const d = distanciaCamara({ aspecto: 0.8, fov: 35, ancho: 3, alto: 2.2, fraccion: 0.8 });
        const anchoVisible = 2 * d * Math.tan((35 * Math.PI) / 360) * 0.8;
        expect(3 / anchoVisible).toBeLessThanOrEqual(0.8 + 1e-9);
    });
});

describe('el avance solo', () => {
    const mando = (): Mando => ({ giro: 0, destino: 0, tocado: 0, raton: { x: 0, y: 0 } });
    it('pasa al siguiente fotograma cuando nadie toca', () => {
        const m = mando();
        moverCarrete(m, { n: 8, dt: 0.016, ahora: PAUSA_MS + 1, movimiento: true });
        expect(m.destino).toBeCloseTo(-PASO);
        expect(m.giro).toBeLessThan(0);
    });
    it('no avanza mientras alguien sujeta la película o está en pausa', () => {
        for (const marca of [{ sujeto: true }, { pausa: true }]) {
            const m = { ...mando(), ...marca };
            moverCarrete(m, { n: 8, dt: 0.016, ahora: PAUSA_MS * 3, movimiento: true });
            expect(m.destino).toBeCloseTo(0);
        }
    });
    it('con «reducir movimiento» no se mueve solo y salta sin animar', () => {
        const m = { ...mando(), destino: -PASO };
        moverCarrete(m, { n: 8, dt: 0.016, ahora: PAUSA_MS * 3, movimiento: false });
        expect(m.destino).toBeCloseTo(-PASO);
        expect(m.giro).toBeCloseTo(-PASO);
    });
});

describe('el ensayo de muestra', () => {
    const inicio: Paso = { fase: 'parado', linea: 0 };
    it('empieza por la primera réplica, que es del compañero', () => {
        expect(REPLICAS[0].quien).toBe('otro');
        expect(siguientePaso(inicio)).toEqual({ fase: 'suena', linea: 0 });
    });
    it('tras el compañero te toca a ti, y se espera', () => {
        expect(siguientePaso({ fase: 'suena', linea: 0 })).toEqual({ fase: 'tuturno', linea: 1 });
    });
    it('al acabar la última réplica, termina y se puede repetir', () => {
        const ultima = REPLICAS.length - 1;
        const fase = REPLICAS[ultima].quien === 'otro' ? 'suena' : 'tuturno';
        expect(siguientePaso({ fase, linea: ultima })).toEqual({ fase: 'fin', linea: ultima });
        expect(siguientePaso({ fase: 'fin', linea: ultima })).toEqual({ fase: 'suena', linea: 0 });
    });
});
