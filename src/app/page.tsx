import type { Metadata } from 'next';
import { Sora } from 'next/font/google';

import '@/components/portada/portada.css';
import { Portada as PortadaCartelera } from '@/components/portada/portada';

// La letra de los textos de la portada; los titulares son Archivo, que ya carga el layout.
const sora = Sora({ subsets: ['latin'], variable: '--pt-sora', display: 'swap' });

// Antes de pintar: con movimiento, html.pt-mov (puertas cerradas desde el primer fotograma).
const SCRIPT_MOVIMIENTO = "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('pt-mov')";

export const metadata: Metadata = {
    title: 'SCENE ME — Un studio para el actor',
    description:
        'Book, escena a medida y self-tape con dirección de casting en Madrid. Y unos Estudios donde entrenar a diario: una escena al día, el guion entero con réplicas, y una comunidad que te devuelve otras miradas.',
    alternates: { canonical: 'https://scenemeapp.com/' },
};

/*
 * LA PORTADA.
 *
 * El mundo es una tira de 16 mm revelada a mano. La regla que lo ordena todo:
 * la emulsión vive en el soporte y nunca sobre la imagen. El grano, la raya y
 * la fuga de luz son del material fotográfico; lo que hay dentro del fotograma
 * es el trabajo del actor y sale limpio.
 *
 * El contrato de dirección está en .impeccable/surfaces/src-app-page-tsx.md.
 * La verdad del producto —qué existe y qué no, qué precios son reales, qué
 * está prohibido inventar— está en PRODUCT.md. Léelos antes de tocar esto.
 *
 * El landing anterior está entero en _PARKING/landing-anterior-2026-09-26/.
 *
 * 01/10/2026: la propuesta que se probó en /propuesta pasa a ser la portada
 * (Christian): fondo de placa antigua (.pel--placa), claqueta en oro, el
 * principio en galería con la columna central fija (InicioGaleria) y EL BOOK
 * en su marco, con el Relevo. Detrás, el resto del Método (la escena y el
 * self-tape), los Estudios, el Laboratorio, las Preguntas y el cierre.
 *
 * 03/12/2026 (Christian): la portada pasa a ser la maqueta «Cartelera» que
 * aprobó viéndola (public/maquetas/a.html, sin subir): portal con puertas que
 * se abren con el scroll, el método en cuatro pasos, la app y «Empieza hoy».
 * Letra: Archivo estrecha en titulares y Sora en el texto. Está en
 * components/portada. El scroll cinematográfico, las puertas, el marco del book
 * y el resto de components/landing siguen en el repositorio, sin usar aquí; la
 * landing 3D que se probó antes está en _PARKING/landing3d-2026-12-03/.
 */

export default function Portada() {
    return (
        <>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'LocalBusiness',
                        '@id': 'https://scenemeapp.com/#studio',
                        name: 'SCENE ME',
                        image: 'https://scenemeapp.com/apple-touch-icon.png',
                        description:
                            'Studio para actores en Madrid. Book, escenas a medida y self-tapes con dirección de casting, y unos Estudios donde entrenar a diario con escenas, ensayo de guion con réplicas y comunidad.',
                        url: 'https://scenemeapp.com/',
                        // El mismo @id que usa su web personal: así buscadores y
                        // asistentes saben que es la misma persona.
                        founder: {
                            '@type': 'Person',
                            '@id': 'https://christiansanchez.es/#christian-sanchez',
                            name: 'Christian Sánchez',
                            url: 'https://christiansanchez.es/',
                        },
                        address: {
                            '@type': 'PostalAddress',
                            addressLocality: 'Madrid',
                            addressCountry: 'ES',
                        },
                        priceRange: '150€ - 699€',
                    }),
                }}
            />

            <script dangerouslySetInnerHTML={{ __html: SCRIPT_MOVIMIENTO }} />
            <PortadaCartelera claseFuente={sora.variable} />
        </>
    );
}
