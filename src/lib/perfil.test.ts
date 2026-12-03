import { describe, it, expect } from 'vitest';
import { perfilAGuardar } from './perfil';
import type { UserProfile } from './types';

const formulario: UserProfile = {
    email: 'actor@example.test', firstName: 'Ana', lastName: 'Prueba', phone: '600000000',
    eyeColor: '', hairColor: '', height: '170', ethnicity: 'x', experience: '', languages: '',
    photos: [], video: null,
};

describe('perfilAGuardar', () => {
    it('sin archivos nuevos no toca las fotos ni el vídeo ya guardados (setDoc merge)', () => {
        const p = perfilAGuardar(formulario, [], null);
        expect(p).not.toHaveProperty('photos');
        expect(p).not.toHaveProperty('video');
        expect(p).toMatchObject({ firstName: 'Ana', height: '170' });
    });

    it('con archivos nuevos guarda sus URL', () => {
        expect(perfilAGuardar(formulario, ['https://a'], 'https://v')).toMatchObject({ photos: ['https://a'], video: 'https://v' });
    });

    it('no deja valores undefined, que Firestore rechaza', () => {
        expect(Object.values(perfilAGuardar({ ...formulario, videoUrl: undefined }, [], null))).not.toContain(undefined);
    });
});
