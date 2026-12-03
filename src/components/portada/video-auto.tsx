'use client';

import { useEffect, useRef, useState } from 'react';

import { useMovimiento } from './movimiento';

type Props = {
    src: string;
    poster: string;
    /** Lo que dice un lector de pantalla. Sin etiqueta, el vídeo es decorativo. */
    etiqueta?: string;
    className?: string;
    /** Los del índice de pasos sólo se reproducen si su paso está elegido. */
    activo?: boolean;
    /** Pinta el botón «Activar sonido» encima (el contenedor va con position:relative). */
    conSonido?: boolean;
};

/**
 * Vídeo mudo en bucle que sólo se reproduce mientras se ve. Con «reducir
 * movimiento» no arranca solo: se queda el póster hasta que alguien pide sonido.
 */
export function VideoAuto({ src, poster, etiqueta, className, activo = true, conSonido = false }: Props) {
    const ref = useRef<HTMLVideoElement>(null);
    const mov = useMovimiento();
    const [aLaVista, setALaVista] = useState(false);
    const [conVoz, setConVoz] = useState(false);
    const [pulsado, setPulsado] = useState(false);

    useEffect(() => {
        const video = ref.current;
        if (!video) return;
        const ojo = new IntersectionObserver(([e]) => setALaVista(e.isIntersecting), { threshold: 0.15 });
        ojo.observe(video);
        return () => ojo.disconnect();
    }, []);

    useEffect(() => {
        const video = ref.current;
        if (!video) return;
        video.muted = !conVoz;
        const toca = aLaVista && activo && (mov || pulsado);
        if (toca && video.paused) video.play().catch(() => {});
        if (!toca && !video.paused) video.pause();
    }, [aLaVista, activo, mov, pulsado, conVoz]);

    return (
        <>
            <video
                ref={ref}
                className={className}
                muted
                loop
                playsInline
                preload="none"
                poster={poster}
                aria-label={etiqueta}
                aria-hidden={etiqueta ? undefined : true}
            >
                <source src={src} type="video/mp4" />
            </video>
            {conSonido && (
                <button
                    className="sonido"
                    type="button"
                    aria-pressed={conVoz}
                    onClick={() => {
                        setConVoz((antes) => !antes);
                        setPulsado(true);
                    }}
                >
                    {conVoz ? 'Quitar sonido' : 'Activar sonido'}
                </button>
            )}
        </>
    );
}
