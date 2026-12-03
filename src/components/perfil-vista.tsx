/* eslint-disable @next/next/no-img-element */
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserProfile } from "@/lib/types";

/** La ficha tal y como está guardada. Sólo enseña lo que se ha rellenado. */
export default function PerfilVista({ perfil, onEditar }: { perfil: UserProfile; onEditar: () => void }) {
    // Lo guardado son enlaces, aunque el tipo diga File.
    const fotos = (perfil.photos ?? []) as unknown as string[];
    const video = perfil.video as unknown as string | null;
    // Sólo http(s): el enlace lo escribe la persona.
    const enlace = /^https?:\/\//i.test(perfil.videoUrl ?? "") ? perfil.videoUrl : undefined;
    const datos = [
        ["Email", perfil.email],
        ["Teléfono", perfil.phone],
        ["Altura", perfil.height && `${perfil.height} cm`],
        ["Ojos", perfil.eyeColor],
        ["Pelo", perfil.hairColor],
        ["Etnia", perfil.ethnicity],
        ["Idiomas", perfil.languages],
    ].filter(([, valor]) => valor);

    return (
        <div className="max-w-3xl mx-auto p-6 bg-card border border-white/10 rounded-xl shadow-2xl space-y-6">
            <div className="text-center">
                <div className="w-32 h-32 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
                    {fotos[0]
                        ? <img src={fotos[0]} alt="Tu foto de perfil" className="w-full h-full object-cover" />
                        : <User className="w-12 h-12 text-primary-foreground" />}
                </div>
                <h2 className="text-3xl font-display text-primary">{perfil.firstName} {perfil.lastName}</h2>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {datos.map(([nombre, valor]) => (
                    <div key={nombre}>
                        <dt className="text-xs text-muted-foreground">{nombre}</dt>
                        <dd className="text-foreground break-words">{valor}</dd>
                    </div>
                ))}
            </dl>

            {perfil.experience && <p className="text-foreground whitespace-pre-line">{perfil.experience}</p>}

            {fotos.length > 1 && (
                <div className="grid grid-cols-3 gap-2">
                    {fotos.slice(1).map((url, i) => (
                        <img key={url} src={url} alt={`Foto ${i + 2}`} className="aspect-[3/4] w-full rounded-lg object-cover" />
                    ))}
                </div>
            )}

            {video && <video src={video} controls preload="metadata" className="w-full rounded-lg" />}
            {enlace && (
                <a href={enlace} target="_blank" rel="noopener noreferrer" className="block text-primary underline break-all">
                    {enlace}
                </a>
            )}

            <Button onClick={onEditar} className="w-full h-12 text-lg font-bold bg-primary text-black hover:bg-primary/90">
                Editar perfil
            </Button>
        </div>
    );
}
