import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import sitemap from '../app/sitemap';

const DOMINIO = 'https://scenemeapp.com';
const leer = (ruta: string) => readFileSync(ruta, 'utf8');

describe('lo que leen los buscadores', () => {
    it('robots.txt apunta al sitemap de nuestro dominio', () => {
        expect(leer('public/robots.txt')).toContain(`Sitemap: ${DOMINIO}/sitemap.xml`);
    });

    it('el sitemap sólo lista páginas de nuestro dominio, con la portada', () => {
        const urls = sitemap().map((e) => e.url);
        expect(urls).toContain(`${DOMINIO}/`);
        expect(urls.every((u) => u.startsWith(`${DOMINIO}/`))).toBe(true);
    });

    it('la portada declara su URL canónica y quién está detrás', () => {
        const portada = leer('src/app/page.tsx');
        expect(portada).toContain(`canonical: '${DOMINIO}/'`);
        expect(portada).toContain('https://christiansanchez.es/#christian-sanchez');
        expect(portada).not.toContain('https://www.scenemeapp.com');
    });
});
