// La web no cobra todavía: un pedido es una SOLICITUD y no puede decir otra cosa.
// Y la base de conocimiento es una herramienta interna: publicada, no existe.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, test, vi } from 'vitest';

const guardado = vi.hoisted(() => ({ pedido: null as any }));
vi.mock('./firebase', () => ({ db: {}, auth: { currentUser: { uid: 'ana' } } }));
vi.mock('firebase/firestore', () => ({
    collection: () => ({}),
    serverTimestamp: () => 'ahora',
    addDoc: async (_c: unknown, datos: unknown) => { guardado.pedido = datos; return { id: 'p1' }; },
}));

const leer = (ruta: string) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8');

describe('pedidos sin cobro', () => {
    test('el pedido nace pendiente y sin nada pagado', async () => {
        const { createOrder } = await import('./db');
        await createOrder({} as any, 499);
        expect(guardado.pedido).toMatchObject({ userId: 'ana', status: 'pending', totalAmount: 499, depositAmount: 0, remainingAmount: 499, paymentMethod: 'sin_cobro' });
    });

    test('el pago no ofrece métodos que no existen', () => {
        const pantalla = leer('src/components/steps/step6-checkout.tsx');
        expect(pantalla).not.toMatch(/apple pay|google pay|pago 100% seguro|tarjeta de crédito|handlePayment/i);
        expect(pantalla).toMatch(/no se ha cobrado nada/i);
    });

    test('las reglas sólo admiten pedidos pendientes', () => {
        const reglas = leer('firestore.rules');
        expect(reglas).toContain("request.resource.data.status == 'pending'");
        expect(reglas).not.toContain("request.resource.data.status == 'deposit_paid'");
    });
});

describe('base de conocimiento', () => {
    afterEach(() => vi.unstubAllEnvs());

    test('publicada, no se puede leer', async () => {
        vi.stubEnv('NODE_ENV', 'production');
        const { GET } = await import('../app/api/knowledge/route');
        expect((await GET()).status).toBe(404);
    });
});
