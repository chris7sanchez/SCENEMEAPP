'use client';

// EL CARRETE: un trozo de película de verdad, cerrado en círculo, con el
// trabajo rodado en SCENE ME dentro de cada fotograma. Se gira arrastrando.
// La emulsión (perforaciones, tono) vive en el soporte; sobre la imagen no va
// nada: los fotogramas de los lados sólo pierden luz, como en una sala.

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { distanciaCamara, indiceFrontal, moverCarrete, type Mando } from './logica';

export interface Pieza { video: string; poster: string }

const RADIO = 4;
const FOV = 32;

/** Un rectángulo curvado sobre el cilindro del carrete, mirando hacia fuera. */
function curva(angulo: number, alto: number, radio: number) {
    const g = new THREE.PlaneGeometry(radio * angulo, alto, 32, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const t = p.getX(i) / radio;
        p.setXYZ(i, radio * Math.sin(t), p.getY(i), radio * Math.cos(t));
    }
    g.computeVertexNormals();
    return g;
}

/** La banda de perforaciones: película dorada con los agujeros calados. */
function perforaciones(vueltas: number) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const x = c.getContext('2d')!;
    x.fillStyle = '#7A6130';
    x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#E4C46C';
    x.fillRect(0, 0, 64, 3);
    x.fillRect(0, 61, 64, 3);
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    x.roundRect(17, 17, 30, 30, 7);
    x.fill();
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(vueltas, 1);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

/** Encaja una imagen de proporción `de` en un hueco `a` recortando, sin deformar. */
function recortar(t: THREE.Texture, de: number, a: number) {
    t.repeat.set(Math.min(1, a / de), Math.min(1, de / a));
    t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2);
}

function Pelicula({ piezas, mando, movimiento, videos, rodando, alCambiar }: {
    piezas: Pieza[];
    mando: MutableRefObject<Mando>;
    movimiento: boolean;
    videos: number;
    rodando: boolean;
    alCambiar: (i: number) => void;
}) {
    const n = piezas.length;
    const paso = (Math.PI * 2) / n;
    const angulo = paso * 0.955;
    const ancho = RADIO * angulo;
    const alto = ancho * (9 / 16);
    const banda = alto * 0.13;
    const total = alto + banda * 2;

    const grupo = useRef<THREE.Group>(null);
    const caras = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
    const frente = useRef(-1);
    const conVideos = useRef(videos);
    const fijas = useRef<(THREE.Texture | null)[]>([]);
    const vivos = useRef(new Map<number, { el: HTMLVideoElement; tex: THREE.VideoTexture }>());
    const invalidar = useThree((s) => s.invalidate);

    const geoCara = useMemo(() => curva(angulo, alto, RADIO), [angulo, alto]);
    const texPerf = useMemo(() => perforaciones(n * 7), [n]);

    useEffect(() => () => { geoCara.dispose(); texPerf.dispose(); }, [geoCara, texPerf]);

    // Los pósters: lo que se ve desde el primer momento.
    useEffect(() => {
        let vivo = true;
        const carga = new THREE.TextureLoader();
        const texturas = fijas.current;
        piezas.forEach((p, i) => {
            carga.load(p.poster, (t) => {
                if (!vivo) { t.dispose(); return; }
                t.colorSpace = THREE.SRGBColorSpace;
                const im = t.image as HTMLImageElement;
                recortar(t, im.width / im.height, ancho / alto);
                texturas[i] = t;
                const m = caras.current[i];
                if (m && !(m.map instanceof THREE.VideoTexture)) { m.map = t; m.needsUpdate = true; }
                invalidar();
            });
        });
        return () => { vivo = false; texturas.forEach((t) => t?.dispose()); texturas.length = 0; };
    }, [piezas, ancho, alto, invalidar]);

    /** Suelta un vídeo: deja de descargar y su fotograma vuelve al póster. */
    const soltarVideo = (i: number) => {
        const v = vivos.current.get(i);
        if (!v) return;
        vivos.current.delete(i);
        const m = caras.current[i];
        if (m && m.map === v.tex) { m.map = fijas.current[i] ?? null; m.needsUpdate = true; }
        v.el.pause();
        v.el.removeAttribute('src');
        v.el.load();
        v.tex.dispose();
    };

    /** Sólo se mueven el de delante y, en pantalla ancha, sus dos vecinos. */
    const encender = (centro: number) => {
        const quiero = new Set<number>();
        if (videos > 0) quiero.add(centro);
        if (videos >= 3) { quiero.add((centro + 1) % n); quiero.add((centro + n - 1) % n); }
        Array.from(vivos.current.keys()).forEach((i) => { if (!quiero.has(i)) soltarVideo(i); });
        quiero.forEach((i) => {
            let v = vivos.current.get(i);
            if (!v) {
                const el = document.createElement('video');
                el.muted = true; el.loop = true; el.playsInline = true; el.preload = 'auto';
                el.src = piezas[i].video;
                const tex = new THREE.VideoTexture(el);
                tex.colorSpace = THREE.SRGBColorSpace;
                el.addEventListener('playing', () => {
                    if (vivos.current.get(i)?.el !== el) return;
                    recortar(tex, el.videoWidth / el.videoHeight, ancho / alto);
                    const m = caras.current[i];
                    if (m) { m.map = tex; m.needsUpdate = true; }
                });
                v = { el, tex };
                vivos.current.set(i, v);
            }
            // Si el navegador no deja reproducir (ahorro de batería), queda el póster.
            v.el.play().catch(() => {});
        });
    };

    useEffect(() => {
        const abiertos = vivos.current;
        return () => {
            abiertos.forEach((v) => { v.el.pause(); v.el.removeAttribute('src'); v.el.load(); v.tex.dispose(); });
            abiertos.clear();
        };
    }, [piezas]);

    // Fuera de pantalla o en pausa no se reproduce ni se descarga nada nuevo.
    useEffect(() => {
        if (rodando) frente.current = -1;
        else vivos.current.forEach((v) => v.el.pause());
        invalidar();
    }, [rodando, invalidar]);

    useFrame((estado, dt) => {
        const g = grupo.current;
        if (!g) return;
        const m = mando.current;
        moverCarrete(m, { n, dt, ahora: performance.now(), movimiento });
        g.rotation.y = m.giro;
        const px = movimiento ? m.raton.x : 0;
        const py = movimiento ? m.raton.y : 0;
        g.rotation.x = 0.11 + py * 0.06;
        g.rotation.z = -0.055 - px * 0.025;

        const cam = estado.camera as THREE.PerspectiveCamera;
        const aspecto = estado.size.width / estado.size.height;
        const d = distanciaCamara({ aspecto, fov: FOV, ancho, alto: total, fraccion: aspecto < 1 ? 0.86 : 0.5 });
        cam.position.set(px * 0.35, -py * 0.2, RADIO + d);
        cam.lookAt(0, 0, RADIO * 0.6);

        caras.current.forEach((mat, i) => {
            if (!mat) return;
            const cerca = Math.max(0, Math.cos(i * paso + m.giro));
            mat.color.setScalar(mat.map ? 0.16 + 0.84 * Math.pow(cerca, 3) : 0.06);
        });

        const ahora = indiceFrontal(m.giro, n);
        if (ahora !== frente.current || conVideos.current !== videos) {
            frente.current = ahora;
            conVideos.current = videos;
            if (rodando) encender(ahora);
            alCambiar(ahora);
        }
    });

    return (
        <group ref={grupo}>
            {piezas.map((p, i) => (
                <mesh key={p.video} geometry={geoCara} rotation-y={i * paso}>
                    <meshBasicMaterial ref={(m) => { caras.current[i] = m; }} toneMapped={false} />
                </mesh>
            ))}
            {/* El reverso: lo que se ve del otro lado del carrete. */}
            <mesh>
                <cylinderGeometry args={[RADIO - 0.015, RADIO - 0.015, alto, 128, 1, true]} />
                <meshBasicMaterial color="#1B140A" side={THREE.BackSide} toneMapped={false} />
            </mesh>
            {[1, -1].map((s) => (
                <mesh key={s} position-y={(s * (alto + banda)) / 2}>
                    <cylinderGeometry args={[RADIO, RADIO, banda, 128, 1, true]} />
                    <meshBasicMaterial map={texPerf} alphaTest={0.5} side={THREE.DoubleSide} toneMapped={false} />
                </mesh>
            ))}
        </group>
    );
}

export default function Carrete3D({ activo, pausado, ...resto }: {
    piezas: Pieza[];
    mando: MutableRefObject<Mando>;
    movimiento: boolean;
    videos: number;
    activo: boolean;
    pausado: boolean;
    alCambiar: (i: number) => void;
}) {
    return (
        <Canvas
            flat
            dpr={[1, 1.75]}
            frameloop={activo ? 'always' : 'demand'}
            camera={{ fov: FOV, position: [0, 0, 12] }}
            gl={{ antialias: true, alpha: true }}
            aria-hidden="true"
            style={{ touchAction: 'pan-y' }}
        >
            <Pelicula {...resto} rodando={activo && !pausado} />
        </Canvas>
    );
}
