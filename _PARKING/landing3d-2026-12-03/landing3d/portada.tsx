'use client';

// LA PORTADA: arriba, el carrete 3D; debajo, qué es esto y por dónde se entra.
// El texto no pisa nunca un fotograma: cada uno tiene su sitio.

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type PointerEvent as Puntero } from 'react';
import { BotonPelicula } from '@/components/landing/tira';
import { conexionPobre } from '@/components/landing/lazy-video';
import { LetrasSceneMe } from '@/components/marca/letras-scene-me';
import { giroPara, indiceFrontal, type Mando } from './logica';
import type { Pieza } from './carrete-3d';

const Carrete3D = dynamic(() => import('./carrete-3d'), { ssr: false, loading: () => null });

const pieza = (n: string): Pieza => ({ video: `/videos/${n}-loop.mp4`, poster: `/videos/${n}-loop-poster.jpg` });
const PIEZAS = ['AMANDA', 'SHOGUN', 'SONIA_DORADO', 'MUDANZA', 'SILVIA', 'Mel_cuban', 'OLIVER', 'MIX-cine'].map(pieza);
const ESCENAS = ['Amanda', 'Shogun', 'Sonia Dorado', 'Mudanza', 'Silvia', 'Self-tape', 'Oliver', 'Montaje de trabajos'];

function hayWebGL() {
    try {
        return !!document.createElement('canvas').getContext('webgl2');
    } catch {
        return false;
    }
}

export function Portada3D() {
    const [modo, setModo] = useState<'cargando' | '3d' | 'plano'>('cargando');
    const [movimiento, setMovimiento] = useState(true);
    const [videos, setVideos] = useState(0);
    const [visible, setVisible] = useState(true);
    const [frente, setFrente] = useState(0);
    const [pausado, setPausado] = useState(false);
    const sala = useRef<HTMLDivElement>(null);
    const mando = useRef<Mando>({ giro: 0.9, destino: 0, tocado: 0, raton: { x: 0, y: 0 } });
    const arrastre = useRef<{ x: number; giro: number } | null>(null);

    useEffect(() => {
        const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const pobre = conexionPobre();
        mando.current.tocado = performance.now();
        if (quieto) mando.current.giro = 0;
        queueMicrotask(() => {
            setMovimiento(!quieto);
            setModo(hayWebGL() && !pobre ? '3d' : 'plano');
        });
        if (quieto || pobre) return;
        // Primero los pósters; los vídeos, cuando la página ya ha pintado.
        const t = window.setTimeout(() => setVideos(window.innerWidth >= 900 ? 3 : 1), 1200);
        return () => window.clearTimeout(t);
    }, []);

    useEffect(() => {
        const s = sala.current;
        if (!s) return;
        const o = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
        o.observe(s);
        return () => o.disconnect();
    }, []);

    const ir = (i: number) => {
        const m = mando.current;
        const j = (i + PIEZAS.length) % PIEZAS.length;
        m.destino = giroPara(j, m.destino, PIEZAS.length);
        m.tocado = performance.now();
        if (modo !== '3d' || !movimiento) setFrente(j);
    };

    const bajar = (e: Puntero<HTMLDivElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const m = mando.current;
        // Se agarra donde está: con el 3D, en pleno giro; en plano, donde iba.
        if (modo === '3d') m.destino = m.giro;
        else m.giro = m.destino;
        m.tocado = performance.now();
        m.sujeto = true;
        arrastre.current = { x: e.clientX, giro: m.giro };
    };
    const mover = (e: Puntero<HTMLDivElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        const m = mando.current;
        if (e.pointerType === 'mouse') {
            m.raton = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
        }
        const a = arrastre.current;
        if (!a) return;
        m.destino = a.giro + ((e.clientX - a.x) / r.width) * 2.6;
        m.tocado = performance.now();
    };
    const soltar = () => {
        if (!arrastre.current) return;
        const m = mando.current;
        arrastre.current = null;
        m.sujeto = false;
        const empuje = (m.destino - m.giro) * 1.6;
        ir(indiceFrontal(m.destino + empuje, PIEZAS.length));
    };

    const pausar = () => {
        mando.current.pausa = !pausado;
        mando.current.tocado = performance.now();
        setPausado(!pausado);
    };

    return (
        <header className="l3-portada">
            <div
                ref={sala}
                className="l3-sala"
                onPointerDown={bajar}
                onPointerMove={mover}
                onPointerUp={soltar}
                onPointerCancel={soltar}
                onPointerLeave={() => { mando.current.raton = { x: 0, y: 0 }; }}
            >
                {modo === '3d' ? (
                    <Carrete3D
                        piezas={PIEZAS}
                        mando={mando}
                        movimiento={movimiento}
                        videos={videos}
                        activo={visible}
                        pausado={pausado}
                        alCambiar={setFrente}
                    />
                ) : (
                    // Sin WebGL, con ahorro de datos o mientras llega: el fotograma, plano.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={PIEZAS[frente].poster} alt="" className="l3-plano" draggable={false} />
                )}
            </div>

            <div className="l3-mandos">
                <button type="button" className="l3-flecha" onClick={() => ir(frente - 1)} aria-label="Escena anterior">‹</button>
                <p className="l3-rotulo">
                    <span>{ESCENAS[frente]}</span>
                    <small>Arrastra la película</small>
                </p>
                <button type="button" className="l3-flecha" onClick={() => ir(frente + 1)} aria-label="Escena siguiente">›</button>
                {modo === '3d' && movimiento && (
                    <button type="button" className="l3-flecha" onClick={pausar} aria-label={pausado ? 'Reanudar la película' : 'Pausar la película'}>
                        <span aria-hidden="true">{pausado ? '▶' : '❚❚'}</span>
                    </button>
                )}
            </div>

            <div className="l3-entrada">
                <div className="l3-nombre">
                    <LetrasSceneMe prioridad className="h-auto w-[min(250px,58vw)]" />
                    <h1 className="l3-titular">
                        <span className="l3-oro">De actor a estrella</span> <em>en 3 pasos</em>
                    </h1>
                    <p className="l3-subtitular">Tu book, tu escena y tu self‑tape</p>
                </div>

                <div className="l3-acciones">
                    <div className="flex flex-wrap items-center gap-3">
                        <BotonPelicula href="/booking">Reservar sesión</BotonPelicula>
                        <BotonPelicula href="/login" variante="secundario">Entrar a los Estudios</BotonPelicula>
                    </div>
                    {/* Los dos públicos, cada uno con su puerta. */}
                    <ul className="l3-puertas">
                        <li>
                            <a href="#book">
                                <span>Aún no tengo material</span>
                                <strong>Empieza por el book →</strong>
                            </a>
                        </li>
                        <li>
                            <a href="#escena">
                                <span>El mío ya no me representa</span>
                                <strong>Ve directo a la escena →</strong>
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </header>
    );
}
