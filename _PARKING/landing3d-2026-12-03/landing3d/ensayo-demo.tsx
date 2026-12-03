'use client';

// EL ENSAYO, PROBADO AQUÍ MISMO: el compañero dice su réplica con la voz del
// navegador y se calla en la tuya. En la app las voces son otras y el guion es
// el tuyo; por eso se dice que esto es una muestra.

import { useEffect, useState } from 'react';
import { REPLICAS, siguientePaso, type Paso } from './logica';

export function EnsayoDemo() {
    const [paso, setPaso] = useState<Paso>({ fase: 'parado', linea: 0 });

    useEffect(() => {
        if (paso.fase !== 'suena') return;
        const { texto } = REPLICAS[paso.linea];
        let hecho = false;
        const seguir = () => { if (!hecho) { hecho = true; setPaso(siguientePaso(paso)); } };
        // Si el navegador no tiene voz o no la deja sonar, se da el tiempo de leerla.
        const tope = window.setTimeout(seguir, 1200 + texto.length * 90);
        const voz = window.speechSynthesis;
        if (voz) {
            const u = new SpeechSynthesisUtterance(texto);
            u.lang = 'es-ES';
            u.onend = () => window.setTimeout(seguir, 250);
            voz.cancel();
            voz.speak(u);
        }
        return () => { hecho = true; window.clearTimeout(tope); };
    }, [paso]);

    useEffect(() => () => window.speechSynthesis?.cancel(), []);

    const andando = paso.fase === 'suena' || paso.fase === 'tuturno';
    const boton = { parado: 'Empezar el ensayo', fin: 'Otra toma', tuturno: 'Ya la he dicho', suena: 'Te dan la réplica…' }[paso.fase];

    return (
        <div className="l3-ensayo">
            <div className="flex flex-col gap-2">
                <h3 className="pel-titulo-seccion text-[clamp(1.5rem,2.6vw,2rem)]">Pruébalo ahora</h3>
                <p className="pel-cuerpo text-[0.9375rem]">Una muestra de cinco líneas, con la voz de tu navegador.</p>
            </div>
            <ol className="l3-guion">
                {REPLICAS.map((r, i) => {
                    const activa = andando && i === paso.linea;
                    return (
                        <li key={r.texto} data-quien={r.quien} data-activa={activa ? 'si' : 'no'} aria-current={activa ? 'step' : undefined}>
                            <span>{r.quien === 'tu' ? 'Tú' : 'La réplica'}</span>
                            <p>{r.texto}</p>
                        </li>
                    );
                })}
            </ol>
            <p className="sr-only" aria-live="polite">{paso.fase === 'tuturno' ? 'Tu turno' : paso.fase === 'fin' ? 'Fin de la escena' : ''}</p>
            <button type="button" className="l3-accion" aria-disabled={paso.fase === 'suena'} onClick={() => { if (paso.fase !== 'suena') setPaso(siguientePaso(paso)); }}>{boton}</button>
        </div>
    );
}
