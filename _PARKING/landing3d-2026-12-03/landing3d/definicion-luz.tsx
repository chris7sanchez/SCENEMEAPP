'use client';

// La definición abre el Método: las palabras se encienden según se baja.
// Apagadas siguen leyéndose (más de 5:1); encender es cambiar de color.

import { useEffect, useRef } from 'react';

const FRASES = [
    'Un actor interpreta historias a través de un personaje.',
    'Una estrella inspira y transforma a otros, a través de un personaje.',
];

export function DefinicionLuz() {
    const caja = useRef<HTMLElement>(null);

    useEffect(() => {
        const s = caja.current;
        if (!s) return;
        const palabras = Array.from(s.querySelectorAll<HTMLElement>('[data-p]'));
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            palabras.forEach((p) => p.classList.add('l3-encendida'));
            return;
        }
        let raf = 0;
        const pintar = () => {
            raf = 0;
            const r = s.getBoundingClientRect();
            const h = window.innerHeight;
            const avance = Math.min(1, Math.max(0, (h * 0.8 - r.top) / (r.height * 0.8)));
            const hasta = Math.round(avance * palabras.length);
            palabras.forEach((p, i) => p.classList.toggle('l3-encendida', i < hasta));
        };
        const pedir = () => { if (!raf) raf = requestAnimationFrame(pintar); };
        pedir();
        window.addEventListener('scroll', pedir, { passive: true });
        window.addEventListener('resize', pedir);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', pedir);
            window.removeEventListener('resize', pedir);
        };
    }, []);

    return (
        <section ref={caja} id="metodo" className="l3-definicion" aria-label="De actor a estrella">
            {FRASES.map((f, k) => (
                <p key={f} className={k ? 'l3-estrella' : undefined}>
                    {f.split(' ').map((palabra, i) => (
                        <span key={i}><span data-p="">{palabra}</span> </span>
                    ))}
                </p>
            ))}
        </section>
    );
}
