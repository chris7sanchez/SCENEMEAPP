import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { esAdmin } from './firebase-admin';
import { accesoAdmin } from './admin-acceso';

const ADMIN = 'chris.7sanchez@gmail.com';
const leer = (f: string) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');

describe('el admin por email exige correo verificado', () => {
    it('servidor: sin verificar no es admin; verificado sí; la contraseña maestra sigue', () => {
        expect(esAdmin({ uid: 'x', email: ADMIN, emailVerified: false })).toBe(false);
        expect(esAdmin({ uid: 'x', email: ADMIN })).toBe(false);
        expect(esAdmin({ uid: 'x', email: ADMIN, emailVerified: true })).toBe(true);
        expect(esAdmin({ uid: 'admin-dashboard' })).toBe(true);
    });

    it('panel: distingue sin verificar, y sin email configurado no abre a cualquiera', () => {
        expect(accesoAdmin({ uid: 'x', email: ADMIN, emailVerified: false }, ADMIN)).toBe('sin_verificar');
        expect(accesoAdmin({ uid: 'x', email: ADMIN.toUpperCase(), emailVerified: true }, ADMIN)).toBe('si');
        expect(accesoAdmin({ uid: 'admin-dashboard', email: null, emailVerified: false }, ADMIN)).toBe('si');
        expect(accesoAdmin({ uid: 'x', email: 'otra@example.test', emailVerified: true }, ADMIN)).toBe('no');
        expect(accesoAdmin({ uid: 'x', email: 'otra@example.test', emailVerified: true }, undefined)).toBe('no');
    });

    it('reglas de la base de datos', () => {
        expect(leer('firestore.rules')).toContain('request.auth.token.email_verified == true');
    });
});

describe('los archivos solo los lee su dueño', () => {
    it('ninguna regla de lectura se conforma con tener sesión', () => {
        const reglas = leer('storage.rules');
        expect(reglas).not.toMatch(/allow read[^;]*:\s*if request\.auth != null/);
        expect(reglas.match(/allow read: if esDueno\(uid\);/g)).toHaveLength(2);
    });
});
