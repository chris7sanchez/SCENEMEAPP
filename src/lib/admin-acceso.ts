/**
 * Quién puede ver el panel de administración. El mismo criterio que
 * firestore.rules y esAdmin: la contraseña maestra, o el email del admin
 * SIEMPRE que esté verificado (cualquiera puede registrarse con un email ajeno).
 */
export type AccesoAdmin = 'si' | 'sin_verificar' | 'no';

export function accesoAdmin(
    u: { uid: string; email?: string | null; emailVerified?: boolean },
    adminEmail: string | undefined,
): AccesoAdmin {
    if (u.uid === 'admin-dashboard') return 'si';
    if (!u.email || !adminEmail || u.email.toLowerCase() !== adminEmail.toLowerCase()) return 'no';
    return u.emailVerified ? 'si' : 'sin_verificar';
}
