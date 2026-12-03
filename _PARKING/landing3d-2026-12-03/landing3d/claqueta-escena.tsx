'use client';

// TOMA 02, LA ESCENA: se monta jugando. Cada elección se escribe en una
// claqueta en 3D, la claqueta golpea y la luz del plató cambia con el género.
// Las opciones salen de la app (src/lib/data.ts); aquí no se inventa ninguna.

import { useRef, useState, type CSSProperties, type PointerEvent as Puntero } from 'react';
import { LazyVideo } from '@/components/landing/lazy-video';
import { BotonPelicula } from '@/components/landing/tira';
import { DYNAMICS, GENRES } from '@/lib/data';

const LUZ: Record<string, string> = {
    drama: '#C9911A', comedy: '#E8B43C', thriller: '#2F8C7A', scifi: '#4B6FE0',
    romance: '#C4496A', action: '#D9602B', monologue: '#8F969B',
};

const EN_ACTORES: Record<string, string> = { solo: 'Tú solo', triad: 'Tres', ensemble: 'Grupo' };
const ACTORES = ['Tú solo', 'Dos', 'Tres', 'Grupo'].filter((a) => DYNAMICS.some((d) => (EN_ACTORES[d.id] ?? 'Dos') === a));
const ESCENAS = ['1 escena', '2 escenas'];

function Grupo({ titulo, nombre, opciones, valor, elegir }: {
    titulo: string; nombre: string; opciones: string[]; valor: string; elegir: (v: string) => void;
}) {
    return (
        <fieldset className="l3-grupo">
            <legend>{titulo}</legend>
            <div>
                {opciones.map((o) => (
                    <label key={o}>
                        <input type="radio" name={nombre} checked={valor === o} onChange={() => elegir(o)} />
                        <span>{o}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

export function ClaquetaEscena() {
    const [escenas, setEscenas] = useState(ESCENAS[0]);
    const [genero, setGenero] = useState(GENRES[0].label);
    const [actores, setActores] = useState('Dos');
    const [golpe, setGolpe] = useState(0);
    const tabla = useRef<HTMLDivElement>(null);
    const id = GENRES.find((g) => g.label === genero)?.id ?? 'drama';

    const con = (poner: (v: string) => void) => (v: string) => { poner(v); setGolpe((g) => g + 1); };

    const inclinar = (e: Puntero<HTMLDivElement>) => {
        const t = tabla.current;
        if (!t || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        t.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 26}deg`);
        t.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 18}deg`);
    };
    const enderezar = () => {
        tabla.current?.style.removeProperty('--ry');
        tabla.current?.style.removeProperty('--rx');
    };

    return (
        <section id="escena" aria-labelledby="escena-titulo" className="l3-toma l3-toma--tinte">
            <div className="l3-cabecera">
                <span className="pel-codigo pel-codigo--activo">Toma 02</span>
                <h2 id="escena-titulo" className="l3-grande l3-oro">La escena</h2>
                <p className="pel-cuerpo">
                    Hecha entera a tu medida: guion, tono y horario. Y cuando un director quiere verte hoy, la rodamos en cuarenta y ocho horas.
                </p>
            </div>

            <div className="l3-banda-video">
                <LazyVideo src="/videos/MUDANZA-loop.mp4" poster="/videos/MUDANZA-loop-poster.jpg" className="h-full w-full object-cover" />
            </div>

            <div className="l3-plato" style={{ '--luz': LUZ[id] } as CSSProperties}>
                <div className="l3-claqueta-sitio" onPointerMove={inclinar} onPointerLeave={enderezar}>
                    <div className="l3-plato-luz" aria-hidden="true" />
                    <div ref={tabla} className="l3-claqueta3d">
                        <div key={golpe} className={`l3-brazo${golpe ? ' l3-golpea' : ''}`} aria-hidden="true" />
                        <div className="l3-brazo-fijo" aria-hidden="true" />
                        <dl className="l3-pizarra" aria-live="polite">
                            <div className="l3-ancha"><dt>Producción</dt><dd>Tu escena</dd></div>
                            <div><dt>Escenas</dt><dd>{escenas}</dd></div>
                            <div><dt>Reparto</dt><dd>{actores}</dd></div>
                            <div className="l3-ancha"><dt>Género</dt><dd>{genero}</dd></div>
                        </dl>
                    </div>
                </div>

                <div className="l3-elecciones">
                    <Grupo titulo="Elige 1 o 2 escenas" nombre="escenas" opciones={ESCENAS} valor={escenas} elegir={con(setEscenas)} />
                    <Grupo titulo="Elige el género" nombre="genero" opciones={GENRES.map((g) => g.label)} valor={genero} elegir={con(setGenero)} />
                    <Grupo titulo="¿Cuántos actores?" nombre="actores" opciones={ACTORES} valor={actores} elegir={con(setActores)} />
                    <p className="pel-cuerpo text-[0.9375rem]">
                        <strong>Y tu premisa:</strong> lo que tu personaje quiere en la escena. Con eso, escribimos el guion.
                    </p>
                    <BotonPelicula href="/creator" className="w-fit">Diseña tu escena en la app</BotonPelicula>
                    <p className="pel-nota">La escena EXPRESS en 48 h está todavía en el laboratorio.</p>
                </div>
            </div>
        </section>
    );
}
