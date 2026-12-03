'use client';

// TOMA 03, EL SELF-TAPE: un visor que se inclina en 3D. Al dar «Acción» corre
// el contador, como cuando se está grabando. No graba nada: es la muestra.

import { useEffect, useRef, useState, type PointerEvent as Puntero } from 'react';
import { LazyVideo } from '@/components/landing/lazy-video';

const PACKS = [
    ['Pack de 5', 'Cinco self-tapes con dirección de casting'],
    ['Pack de 10', 'Diez self-tapes con dirección de casting'],
];

export function VisorSelfTape() {
    const [rodando, setRodando] = useState(false);
    const [segundos, setSegundos] = useState(0);
    const aparato = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!rodando) return;
        const t = window.setInterval(() => setSegundos((s) => s + 1), 1000);
        return () => window.clearInterval(t);
    }, [rodando]);

    const inclinar = (e: Puntero<HTMLDivElement>) => {
        const a = aparato.current;
        if (!a || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        a.style.transform = `rotateY(${((e.clientX - r.left) / r.width - 0.5) * 22}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 12}deg)`;
    };
    const enderezar = () => { if (aparato.current) aparato.current.style.transform = ''; };

    const reloj = `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`;

    return (
        <section id="selftape" aria-labelledby="selftape-titulo" className="l3-toma l3-selftape">
            <div className="l3-visor-sitio" onPointerMove={inclinar} onPointerLeave={enderezar}>
                <div ref={aparato} className="l3-visor" data-rodando={rodando ? 'si' : 'no'}>
                    <div className="l3-visor-pantalla">
                        <LazyVideo src="/videos/Mel_cuban-loop.mp4" poster="/videos/Mel_cuban-loop-poster.jpg" className="h-full w-full object-cover" />
                        <div className="l3-marco" aria-hidden="true" />
                        <p className="l3-chip l3-chip--izq" aria-hidden="true">{rodando ? '● Grabando' : 'En espera'}</p>
                        <p className="l3-chip l3-chip--der" aria-hidden="true">{reloj}</p>
                    </div>
                    <button
                        type="button"
                        className="l3-accion"
                        aria-pressed={rodando}
                        onClick={() => { if (!rodando) setSegundos(0); setRodando(!rodando); }}
                    >
                        {rodando ? 'Corten' : 'Acción'}
                    </button>
                </div>
            </div>

            <div className="l3-cabecera l3-cabecera--izq">
                <span className="pel-codigo pel-codigo--activo">Toma 03</span>
                <h2 id="selftape-titulo" className="l3-grande l3-oro">El self‑tape</h2>
                <p className="pel-cuerpo">
                    El que gana el papel: con dirección de casting delante. En packs de cinco y de diez, al mejor precio que vas a encontrar.
                </p>
                <ul className="l3-opciones l3-opciones--lista">
                    {PACKS.map(([que, detalle]) => (
                        <li key={que}><strong>{que}</strong><span>{detalle}</span></li>
                    ))}
                </ul>
                <a href="/booking" className="pel-enlace text-[1.0625rem]">Ver precios y pedir un self-tape</a>
            </div>
        </section>
    );
}
