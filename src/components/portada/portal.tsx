'use client';

/* eslint-disable @next/next/no-img-element -- la foto de la portada se escala con el scroll (transform) y ya es un webp ajustado; next/image no aporta nada aquí */

import { useEffect, useRef } from 'react';

import { useMovimiento } from './movimiento';

type Props = {
    /** Las puertas ya están abiertas del todo (la marca de la barra puede salir). */
    onAbierto: (abierto: boolean) => void;
    /** La portada está a la vista. */
    onVisto: (visto: boolean) => void;
    /** «¡y descubre…!» lleva al cuarto paso del método. */
    onDescubre: () => void;
};

// Suavizado entre dos puntos del recorrido (smoothstep).
const tramo = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

const SCENE =
    'M116 46C104 33 88 26 68 26C35 26 13 44 13 70C13 92 27 107 45 122L74 145C84 152 88 158 88 165C88 177 77 182 62 182C44 182 28 175 16 164Q8 167 9 176C22 191 40 199 63 199C99 199 125 176 125 143C125 119 112 104 92 89L66 69C58 62 55 58 55 52C55 45 61 42 70 42C84 42 98 48 110 57Q117 54 116 46ZM279 46C265 31 245 24 222 24C172 24 135 62 135 112C135 162 172 196 220 196C246 196 266 188 282 175Q282 166 274 161C258 174 238 180 214 180L208 180L208 41L220 41C242 41 258 47 274 58Q281 55 279 46ZM297 25L401 23Q409 23 409 31.5Q409 40 401 40L358 41L358 65L396 64Q403 64 403 72.5Q403 81 396 81L358 82L359 173L403 172Q411 172 411 181Q411 190 403 190L300 191ZM433 20Q433 13 440 17L554 106L554 28Q554 20 562.5 20Q571 20 571 28L573 189Q573 196 567 191L450 102L451 183Q451 192 442.5 192Q434 192 434 183ZM599 22L702 19Q711 19 711 27.5Q711 36 703 36.5L660 38L660 61L695 60Q703 60 703 68.7Q703 77.5 695 77.5L660 79L662 168L706 166Q714.5 166 714.5 175.5Q714.5 185 706 185L601 187Z';
const ME =
    'M756 178L815 13Q821 6 827 13L873.5 101L916 13Q920.5 7 925 13L987 175Q989 181 982 181L929 181Q924 182 922 177L891 101L855 181Q850 189 844 181L804 108L779 179Q776 187 769 186L761 184Q754 183 756 178ZM993 16L1099 12Q1102.5 12 1102.5 20Q1102.5 28 1099 28L1054 31L1054 55L1090 54Q1098 54 1098 62Q1098 70 1090 70.5L1054 72L1056 162L1100 161Q1108.5 161 1108.5 169.3Q1108.5 177.5 1100 177.5L997 180Z';

/** El rótulo cromado SCENE ME con su destello. */
function Rotulo() {
    const trazo = { fill: 'url(#pt-cromo)', stroke: '#fff', strokeOpacity: 0.7, strokeWidth: 0.8, strokeLinejoin: 'round' as const };
    return (
        <span className="marca">
            <span className="m1">
                <svg viewBox="0 0 735 209" focusable="false">
                    <use href="#pt-l-scene" {...trazo} />
                    <g clipPath="url(#pt-c-scene)">
                        <rect className="reflejo" x="-240" y="-20" width="170" height="260" fill="url(#pt-destello)" />
                    </g>
                </svg>
            </span>
            <span className="m2">
                <svg viewBox="735 0 382 209" focusable="false">
                    <use href="#pt-l-me" {...trazo} />
                    <g clipPath="url(#pt-c-me)">
                        <rect className="reflejo" x="-240" y="-20" width="170" height="260" fill="url(#pt-destello)" />
                    </g>
                </svg>
            </span>
        </span>
    );
}

/**
 * La portada: una foto entre dos puertas que se abren con el scroll. El rótulo
 * se parte por la mitad y cada mitad viaja pegada a su puerta; el lema baja
 * hasta el pie de la foto. Sin movimiento, sale ya abierta y quieta.
 */
export function Portal({ onAbierto, onVisto, onDescubre }: Props) {
    const mov = useMovimiento();
    const portalRef = useRef<HTMLElement>(null);
    const escenarioRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const portal = portalRef.current;
        const escenario = escenarioRef.current;
        if (!portal || !escenario) return;

        const vigia = new IntersectionObserver(([e]) => onVisto(e.isIntersecting));
        vigia.observe(portal);
        if (!mov) return () => vigia.disconnect();

        // Atado a la posición del scroll, así se cierra al subir.
        let pendiente = false;
        let abierto = false;
        const pintar = () => {
            pendiente = false;
            const recorrido = portal.offsetHeight - innerHeight;
            const p = recorrido > 0 ? Math.min(1, Math.max(0, -portal.getBoundingClientRect().top / recorrido)) : 1;
            const v = {
                abre: tramo(0.08, 0.62, p),
                zoom: 1.16 - 0.16 * tramo(0, 1, p),
                duo: 0.34 * tramo(0.25, 0.9, p),
                puntos: tramo(0.06, 0.72, p),
                baja: tramo(0, 0.45, p),
            };
            for (const [k, valor] of Object.entries(v)) escenario.style.setProperty(`--${k}`, valor.toFixed(4));
            const ahora = v.abre > 0.92;
            if (ahora !== abierto) {
                abierto = ahora;
                onAbierto(ahora);
            }
        };
        const alMover = () => {
            if (!pendiente) {
                pendiente = true;
                requestAnimationFrame(pintar);
            }
        };
        addEventListener('scroll', alMover, { passive: true });
        addEventListener('resize', pintar);
        pintar();
        return () => {
            vigia.disconnect();
            removeEventListener('scroll', alMover);
            removeEventListener('resize', pintar);
        };
    }, [mov, onAbierto, onVisto]);

    return (
        <section className="portal" aria-label="Portada" ref={portalRef}>
            <div className="escenario" ref={escenarioRef}>
                <img
                    className="portal-img"
                    src="/trabajos/web/5.webp"
                    alt="Una actriz con el pelo en movimiento a contraluz"
                    fetchPriority="high"
                />
                <div className="duotono" aria-hidden="true" />
                <div className="velo" aria-hidden="true" />
                <div className="hoja hoja-i" aria-hidden="true" />
                <div className="hoja hoja-d" aria-hidden="true" />
                <span className="punto p-a" aria-hidden="true" />
                <span className="punto p-t" aria-hidden="true" />
                <div className="titulo-portal">
                    <svg className="defs" aria-hidden="true" focusable="false">
                        <defs>
                            <linearGradient id="pt-cromo" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0" stopColor="#fff" />
                                <stop offset=".36" stopColor="#eef0f2" />
                                <stop offset=".56" stopColor="#b4b9be" />
                                <stop offset=".72" stopColor="#767c82" />
                                <stop offset=".88" stopColor="#c3c8cc" />
                                <stop offset="1" stopColor="#f4f5f6" />
                            </linearGradient>
                            <linearGradient id="pt-destello" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0" stopColor="#E4C46C" stopOpacity="0" />
                                <stop offset=".35" stopColor="#E4C46C" stopOpacity=".9" />
                                <stop offset=".55" stopColor="#fff" />
                                <stop offset=".75" stopColor="#E4C46C" stopOpacity=".9" />
                                <stop offset="1" stopColor="#E4C46C" stopOpacity="0" />
                            </linearGradient>
                            <path id="pt-l-scene" fillRule="evenodd" d={SCENE} />
                            <path id="pt-l-me" fillRule="evenodd" d={ME} />
                            <clipPath id="pt-c-scene">
                                <use href="#pt-l-scene" />
                            </clipPath>
                            <clipPath id="pt-c-me">
                                <use href="#pt-l-me" />
                            </clipPath>
                        </defs>
                    </svg>
                    <h1 className="titulos">
                        <span className="oculto">SCENE ME</span>
                        <span className="mitad mi" aria-hidden="true">
                            <Rotulo />
                        </span>
                        <span className="mitad md" aria-hidden="true">
                            <Rotulo />
                        </span>
                    </h1>
                    <p className="lema">
                        <span className="l-pre">
                            Lo que un <span className="hl">actor/actriz</span> necesita.
                        </span>
                        <span className="l-grito">
                            ¡Contrata ya tu <span className="hl">mejor material</span>!
                        </span>
                        <span className="l-sub">
                            <span className="hl">Sin esperas</span>, <span className="hl">sin intermediarios</span> y hecho{' '}
                            <span className="hl">a medida</span>.
                        </span>
                        <a className="l-cta" href="#app">
                            Entra y descarga la app<b>¡YA!</b>
                        </a>
                        <a className="l-descubre" href="#metodo" onClick={onDescubre}>
                            <span>
                                ¡y descubre <span className="hl">TU ESTUDIO VIRTUAL</span> PARA ACTORES!
                            </span>
                            <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true">
                                <path d="M5 0v10.5M1 7l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                            </svg>
                        </a>
                    </p>
                </div>
            </div>
        </section>
    );
}
