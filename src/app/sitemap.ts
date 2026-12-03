import type { MetadataRoute } from 'next';

const DOMINIO = 'https://scenemeapp.com';

/** Sólo las páginas que se ven sin cuenta. */
export default function sitemap(): MetadataRoute.Sitemap {
    return ['/', '/booking', '/estudios', '/privacy', '/terms'].map((ruta) => ({
        url: `${DOMINIO}${ruta}`,
    }));
}
