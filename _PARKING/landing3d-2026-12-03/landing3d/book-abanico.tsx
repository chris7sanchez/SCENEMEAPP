'use client';

// TOMA 01, EL BOOK: los retratos reales en un abanico 3D que se pasa con el
// dedo, con el ratón o con las flechas.

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as Puntero } from 'react';

const FOTOS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '1.2', '4.2', '9.2', '10.2'];

const OPCIONES = [
    ['Básico', '8 fotos retocadas, 2 cambios'],
    ['Completo', '12-15 fotos, 2-3 cambios'],
    ['Premium', 'Maquillaje y peluquería, reel en 4K'],
];

export function BookAbanico() {
    const [centro, setCentro] = useState(4);
    const [tiron, setTiron] = useState(0);
    const desde = useRef<number | null>(null);
    const n = FOTOS.length;

    const pasar = (k: number) => setCentro((c) => (((c + k) % n) + n) % n);

    const bajar = (e: Puntero<HTMLDivElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        desde.current = e.clientX;
    };
    const mover = (e: Puntero<HTMLDivElement>) => {
        if (desde.current === null) return;
        setTiron((e.clientX - desde.current) / Math.min(240, e.currentTarget.clientWidth * 0.35));
    };
    const soltar = (e: Puntero<HTMLDivElement>) => {
        if (desde.current === null) return;
        const recorrido = e.clientX - desde.current;
        desde.current = null;
        if (Math.abs(recorrido) < 6) {
            // Un toque: a la derecha avanza, a la izquierda retrocede.
            const r = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - r.left;
            if (x > r.width * 0.65) pasar(1);
            else if (x < r.width * 0.35) pasar(-1);
        } else if (Math.abs(tiron) > 0.15) {
            pasar(-Math.sign(tiron) * Math.max(1, Math.round(Math.abs(tiron))));
        }
        setTiron(0);
    };
    const tecla = (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); pasar(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); pasar(-1); }
    };

    return (
        <section id="book" aria-labelledby="book-titulo" className="l3-toma">
            <div className="l3-cabecera">
                <span className="pel-codigo pel-codigo--activo">Toma 01</span>
                <h2 id="book-titulo" className="l3-grande l3-oro">El book</h2>
                <p className="pel-cuerpo">
                    Fotografía pensada para una dirección de casting, no para un perfil. Sales tú, y sale el personaje que de verdad puedes defender.
                </p>
            </div>

            <div
                className="l3-abanico"
                role="group"
                aria-roledescription="carrusel"
                aria-label="Retratos de book realizados en SCENE ME. Flechas izquierda y derecha para pasar."
                tabIndex={0}
                onKeyDown={tecla}
                onPointerDown={bajar}
                onPointerMove={mover}
                onPointerUp={soltar}
                onPointerCancel={() => { desde.current = null; setTiron(0); }}
                data-tirando={tiron ? 'si' : 'no'}
            >
                {FOTOS.map((f, i) => {
                    let d = i - centro;
                    if (d > n / 2) d -= n;
                    if (d < -n / 2) d += n;
                    const x = d + tiron;
                    const lejos = Math.abs(x);
                    return (
                        <figure
                            key={f}
                            className="l3-copia"
                            style={{
                                '--x': Math.max(-4, Math.min(4, x)),
                                '--l': Math.min(4, lejos),
                                opacity: lejos > 3.4 ? 0 : 1,
                                zIndex: 100 - Math.round(lejos * 10),
                                filter: `brightness(${Math.max(0.28, 1 - lejos * 0.3)})`,
                            } as CSSProperties}
                            aria-hidden={d !== 0}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/trabajos/web/${f}.webp`} alt="Retrato de book actoral realizado en SCENE ME" loading="lazy" decoding="async" draggable={false} />
                        </figure>
                    );
                })}
            </div>

            <div className="l3-mandos">
                <button type="button" className="l3-flecha" onClick={() => pasar(-1)} aria-label="Retrato anterior">‹</button>
                <p className="l3-rotulo" aria-live="polite"><span>{String(centro + 1).padStart(2, '0')} / {n}</span></p>
                <button type="button" className="l3-flecha" onClick={() => pasar(1)} aria-label="Retrato siguiente">›</button>
            </div>

            <ul className="l3-opciones">
                {OPCIONES.map(([que, detalle]) => (
                    <li key={que}>
                        <strong>{que}</strong>
                        <span>{detalle}</span>
                    </li>
                ))}
            </ul>
            <a href="/booking" className="pel-enlace text-[1.0625rem]">Ver precios y reservar el book</a>
        </section>
    );
}
