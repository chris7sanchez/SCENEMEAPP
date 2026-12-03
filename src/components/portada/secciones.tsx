'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

import { VideoAuto } from './video-auto';

/** Cómo instalar la app en el móvil, con el vídeo del icono. */
export function SeccionApp() {
    return (
        <section className="app" id="app" aria-labelledby="t-app">
            <div>
                <p className="etq rev">La app</p>
                <h2 id="t-app" className="rev">
                    Instálala en tu <span className="hl">móvil</span>
                </h2>
                <ol className="app-pasos rev">
                    <li>
                        <strong>En iPhone</strong>Abre scenemeapp.com en Safari, toca Compartir y elige <span className="hl">«Añadir a pantalla de inicio»</span>.
                    </li>
                    <li>
                        <strong>En Android</strong>Abre scenemeapp.com en Chrome, toca el menú ⋮ y elige <span className="hl">«Instalar aplicación»</span>.
                    </li>
                </ol>
                <Link className="btn btn-1 rev" href="/login">
                    Entrar en la app
                </Link>
            </div>
            <figure className="app-video rev">
                <VideoAuto
                    src="/portada/app.mp4"
                    poster="/portada/app-poster.jpg"
                    etiqueta="Animación: el icono de SCENE ME en la pantalla de inicio de un móvil"
                    conSonido
                />
            </figure>
        </section>
    );
}

/**
 * «Empieza hoy»: el montaje de fondo, las dos escenas y, detrás de la de abajo,
 * SCENE ME en transparencia ocupando todo el ancho.
 */
export function SeccionEmpieza({ onVisto }: { onVisto: (visto: boolean) => void }) {
    const marca = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const rotulo = marca.current;
        const caja = rotulo?.parentElement;
        if (!rotulo || !caja) return;
        // El rótulo ocupa todo el ancho, sea cual sea la pantalla.
        const ajustar = () => {
            rotulo.style.fontSize = '';
            const base = parseFloat(getComputedStyle(rotulo).fontSize);
            rotulo.style.fontSize = `${((base * caja.clientWidth) / rotulo.offsetWidth) * 0.99}px`;
        };
        document.fonts.ready.then(ajustar);
        addEventListener('resize', ajustar);
        // Mientras se ve, la marca de la barra se esconde: el nombre sale una sola vez.
        const vigia = new IntersectionObserver(([e]) => onVisto(e.isIntersecting));
        vigia.observe(caja);
        return () => {
            removeEventListener('resize', ajustar);
            vigia.disconnect();
        };
    }, [onVisto]);

    return (
        <section className="empieza" id="empieza" aria-labelledby="t-empieza">
            <VideoAuto className="emp-fondo" src="/videos/MIX-cine-loop.mp4" poster="/videos/MIX-cine-loop-poster.jpg" />
            <div className="emp-velo" aria-hidden="true" />
            <div className="cierre-marca" aria-hidden="true">
                <span ref={marca}>SCENE ME</span>
            </div>
            <h2 id="t-empieza" className="emp-tit rev">
                Empieza hoy tu <span className="hl">nueva versión</span>
            </h2>
            <div className="emp-in">
                <div className="botones rev">
                    <Link className="btn btn-1" href="/login">
                        Crear mi cuenta
                    </Link>
                    <Link className="btn btn-2" href="/booking">
                        Reservar sesión
                    </Link>
                </div>
                <div className="emp-escenas rev">
                    <figure className="esc esc-1">
                        <VideoAuto
                            src="/videos/SONIA_DORADO-loop.mp4"
                            poster="/videos/SONIA_DORADO-loop-poster.jpg"
                            etiqueta="Escena rodada por SCENE ME: una actriz ríe en un bar"
                        />
                    </figure>
                    <figure className="esc esc-2">
                        <VideoAuto
                            src="/videos/AMANDA-loop.mp4"
                            poster="/videos/AMANDA-loop-poster.jpg"
                            etiqueta="Escena rodada por SCENE ME: una actriz tras la barra de una cafetería"
                        />
                    </figure>
                </div>
            </div>
            <p className="emp-lema rev">
                ¡Te ofrecemos lo mejor de nosotros para que muestres lo <span className="hl">MEJOR DE TI</span>!
            </p>
        </section>
    );
}
