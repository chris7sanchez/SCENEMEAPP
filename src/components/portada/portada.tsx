'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { IndicePasos, usePasos } from './indice-pasos';
import { Movimiento, useHayMovimiento } from './movimiento';
import { Portal } from './portal';
import { SeccionApp, SeccionEmpieza } from './secciones';

// «¡y descubre TU ESTUDIO VIRTUAL…!» abre el cuarto paso: Tu estudio actoral.
const PASO_ESTUDIO = 3;

/**
 * La portada «Cartelera» (03/12/2026): portal con puertas, el método en cuatro
 * pasos, la app y «Empieza hoy». La maqueta aprobada está en
 * public/maquetas/a.html (sin subir).
 */
export function Portada({ claseFuente }: { claseFuente: string }) {
    const mov = useHayMovimiento();
    const raiz = useRef<HTMLDivElement>(null);
    const [abierto, setAbierto] = useState(false);
    const [portalVisto, setPortalVisto] = useState(true);
    const [marcaVisto, setMarcaVisto] = useState(false);
    const { paso, saliendo, elegir, desdeEnlace, quieto } = usePasos();

    // html.pt-mov ya lo pone el script en línea al cargar; esto cubre la llegada
    // desde otra página de la app y lo quita al salir.
    useEffect(() => {
        document.documentElement.classList.toggle('pt-mov', mov);
        return () => document.documentElement.classList.remove('pt-mov');
    }, [mov]);

    // Entradas: una vez, sin deshacerse.
    useEffect(() => {
        const caja = raiz.current;
        if (!mov || !caja) return;
        const io = new IntersectionObserver(
            (entradas) =>
                entradas.forEach((e) => {
                    if (!e.isIntersecting) return;
                    e.target.classList.add('visto');
                    io.unobserve(e.target);
                }),
            { rootMargin: '0px 0px -8% 0px' },
        );
        caja.querySelectorAll('.rev:not(.visto)').forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [mov]);

    // El nombre de la barra sólo aparece cuando ningún rótulo grande está a la vista.
    const conMarca = (abierto || !portalVisto) && !marcaVisto;

    return (
        <Movimiento.Provider value={mov}>
            <div ref={raiz} id="arriba" className={`pt ${claseFuente}`}>
                <header className={conMarca ? 'nav con-marca' : 'nav'}>
                    <a className="marca-nav" href="#arriba">
                        SCENE ME<i>.</i>
                    </a>
                    <ul>
                        <li>
                            <a href="#metodo">El método</a>
                        </li>
                        <li>
                            <a href="#app">La app</a>
                        </li>
                        <li>
                            <a href="#empieza">Empieza</a>
                        </li>
                    </ul>
                    <Link className="btn btn-2" href="/booking">
                        Reservar sesión
                    </Link>
                </header>

                <Portal onAbierto={setAbierto} onVisto={setPortalVisto} onDescubre={() => desdeEnlace(PASO_ESTUDIO)} />

                <section className="metodo" id="metodo" aria-labelledby="t-metodo">
                    <div className="m-cab rev">
                        <p className="m-etq">El método</p>
                        <h2 className="m-tit" id="t-metodo">
                            ¡3 pasos para el <span className="hl">ÉXITO</span>!
                        </h2>
                    </div>
                    <IndicePasos paso={paso} saliendo={saliendo} elegir={elegir} quieto={quieto} />
                </section>

                <SeccionApp />
                <SeccionEmpieza onVisto={setMarcaVisto} />

                <footer className="cierre">
                    <div className="pie etq">
                        <span>
                            <Link href="/privacy">Cookies</Link>
                            <a href="#arriba">Volver arriba</a>
                        </span>
                    </div>
                </footer>
            </div>
        </Movimiento.Provider>
    );
}
