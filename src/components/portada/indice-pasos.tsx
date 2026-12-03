'use client';

/* eslint-disable @next/next/no-img-element -- fotos ya ajustadas en webp, y la de las salas lleva <picture> con otra para el móvil */

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import { VideoAuto } from './video-auto';

const PESTANAS = [
    { etq: 'Paso 1', tit: 'Tu book' },
    { etq: 'Paso 2', tit: 'Tu videobook' },
    { etq: 'Paso 3', tit: 'Tus self-tapes' },
    { etq: 'Además', tit: 'Tu estudio actoral', extra: true },
];

/**
 * El paso elegido, el que se va (para la animación de salida) y la elección.
 * Tras un enlace que elige paso la página baja sola y la lista puede pasar bajo
 * el ratón: durante 1,5 s ese «hover» no cuenta.
 */
export function usePasos() {
    const [paso, setPaso] = useState(0);
    const [saliendo, setSaliendo] = useState<number | null>(null);
    const actual = useRef(0);
    const espera = useRef<number | undefined>(undefined);
    const quieto = useRef(0);

    const elegir = useCallback((n: number) => {
        const antes = actual.current;
        if (n === antes) return;
        actual.current = n;
        setPaso(n);
        setSaliendo(antes);
        window.clearTimeout(espera.current);
        espera.current = window.setTimeout(() => setSaliendo(null), 700);
    }, []);

    const desdeEnlace = useCallback(
        (n: number) => {
            quieto.current = performance.now() + 1500;
            elegir(n);
        },
        [elegir],
    );

    useEffect(() => () => window.clearTimeout(espera.current), []);

    return { paso, saliendo, elegir, desdeEnlace, quieto };
}

type Props = {
    paso: number;
    saliendo: number | null;
    elegir: (n: number) => void;
    quieto: { current: number };
};

function Flecha() {
    return (
        <span className="ip-flecha" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                <path d="M4 10h11M10.5 5.5L15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </span>
    );
}

function Reservar() {
    return (
        <Link className="btn btn-1" href="/booking">
            Reservar sesión
        </Link>
    );
}

/** Los cuatro pasos: lista a la izquierda (ratón, clic, foco o flechas) y escena a la derecha. */
export function IndicePasos({ paso, saliendo, elegir, quieto }: Props) {
    const tabs = useRef<Array<HTMLButtonElement | null>>([]);

    const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
        const total = PESTANAS.length;
        const salto: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        let n: number | null = null;
        if (e.key in salto) n = (paso + salto[e.key] + total) % total;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = total - 1;
        if (n === null) return;
        e.preventDefault();
        elegir(n);
        tabs.current[n]?.focus();
    };

    const panel = (i: number, hijos: ReactNode) => {
        const clase = ['ip-panel', paso === i && 'activo', saliendo === i && paso !== i && 'saliendo'].filter(Boolean).join(' ');
        return (
            <article className={clase} role="tabpanel" id={`panel-${i + 1}`} aria-labelledby={`tab-${i + 1}`}>
                {hijos}
            </article>
        );
    };

    return (
        <div className="indice-pasos">
            <div className="ip-lista rev" role="tablist" aria-orientation="vertical" aria-label="Los pasos del método" onKeyDown={teclas}>
                {PESTANAS.map((t, i) => (
                    <button
                        key={t.tit}
                        ref={(el) => {
                            tabs.current[i] = el;
                        }}
                        className={t.extra ? 'ip-fila ip-extra' : 'ip-fila'}
                        type="button"
                        role="tab"
                        id={`tab-${i + 1}`}
                        aria-controls={`panel-${i + 1}`}
                        aria-selected={paso === i}
                        tabIndex={paso === i ? 0 : -1}
                        onClick={() => elegir(i)}
                        onFocus={() => elegir(i)}
                        onMouseEnter={() => {
                            if (matchMedia('(hover: hover)').matches && performance.now() > quieto.current) elegir(i);
                        }}
                    >
                        <span className="ip-texto">
                            <span className="etq">{t.etq}</span>
                            <span className="ip-tit">{t.tit}</span>
                        </span>
                        <Flecha />
                    </button>
                ))}
            </div>

            <div className="ip-escena rev">
                {panel(
                    0,
                    <>
                        <div className="ip-media">
                            <img src="/trabajos/web/6.3.webp" alt="Retrato a contraluz de una actriz con cazadora vaquera" style={{ objectPosition: '50% 30%' }} loading="lazy" />
                        </div>
                        <div className="ip-txt">
                            <h3>
                                <span className="hl">RESERVA HOY MISMO</span> tu mejor SHOOTING.
                            </h3>
                            <p>Fotografía profesional de actor.</p>
                            <p>
                                <span className="hl">EXCLUSIVA Y DEDICADA</span> sesión dirigida a fotografiar <span className="hl">la verdad en la mirada</span> del actor, la
                                sensibilidad, aquello que lo hace ÚNICO/A.
                            </p>
                            <Reservar />
                        </div>
                    </>,
                )}
                {panel(
                    1,
                    <>
                        <div className="ip-media">
                            <img src="/portada/videobook.webp" alt="Monitor de rodaje con una escena entre un actor y una actriz" loading="lazy" />
                        </div>
                        <div className="ip-txt">
                            <h3>
                                ¡NO ESPERES MÁS y reserva hoy tu siguiente <span className="hl">ESCENA PROFESIONAL</span>!
                            </h3>
                            <p>
                                El personaje, la situación, la premisa, la decides <span className="hl">TÚ</span> <em>(si quieres)</em>. ¡Diseña YA tu guion a través de nuestra
                                app y RUEDA cuando quieras <span className="hl">TU MEJOR SECUENCIA</span>! Equipo profesional en un rodaje ÚNICO.
                            </p>
                            <p className="express">
                                <b>¡DESCUBRE NUESTRA OPCIÓN EXPRESS!</b> y recibe tu escena esta semana.
                            </p>
                            <Reservar />
                        </div>
                    </>,
                )}
                {panel(
                    2,
                    <>
                        <div className="ip-media">
                            <VideoAuto
                                src="/portada/selftapes.mp4"
                                poster="/portada/selftapes-poster.jpg"
                                etiqueta="Presentaciones de actores grabadas como self-tape"
                                activo={paso === 2}
                                conSonido
                            />
                        </div>
                        <div className="ip-txt">
                            <h3>
                                El self-tape que <span className="hl">gana el papel</span>.
                            </h3>
                            <p>
                                Con <span className="hl">dirección de casting</span> delante. En packs de cinco y de diez, al mejor precio que vas a encontrar.
                            </p>
                            <Reservar />
                        </div>
                    </>,
                )}
                {panel(
                    3,
                    <>
                        <div className="ip-media">
                            <picture>
                                <source media="(max-width:860px)" srcSet="/portada/estudios-salas-movil.webp" />
                                <img
                                    className="contiene"
                                    src="/portada/estudios-salas.webp"
                                    alt="Las tres salas de los Estudios SCENE ME: Sala de producción, Plató y Sala de visionado"
                                    loading="lazy"
                                />
                            </picture>
                        </div>
                        <div className="ip-txt">
                            <h3>
                                Descubre además un <span className="hl">ESPACIO digital</span> HECHO PARA TI.
                            </h3>
                            <p>
                                <span className="hl">Entrena, comparte y disfruta</span> de tu proceso.
                            </p>
                            <Link className="btn btn-1" href="/login">
                                Descúbrelo
                            </Link>
                        </div>
                    </>,
                )}
            </div>
        </div>
    );
}
