'use client';

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ETHNICITIES } from "@/lib/data";
import { UserProfile } from "@/lib/types";
import { Upload, User, Video, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { perfilAGuardar } from "@/lib/perfil";
import PerfilVista from "@/components/perfil-vista";
import { useToast } from "@/hooks/use-toast";

interface ProfileFormProps {
    onComplete: (profile: UserProfile) => void;
    initialEmail: string;
    /** Lo ya guardado en la cuenta, para no enseñar el formulario vacío. */
    perfil?: UserProfile | null;
}

export default function ProfileForm({ onComplete, initialEmail, perfil }: ProfileFormProps) {
    const [profile, setProfile] = useState<UserProfile>({
        firstName: "",
        lastName: "",
        phone: "",
        eyeColor: "",
        hairColor: "",
        height: "",
        ethnicity: "",
        experience: "",
        languages: "",
        ...perfil,
        email: perfil?.email || initialEmail,
        // Aquí sólo van los archivos NUEVOS; los guardados son enlaces.
        photos: [],
        video: null
    });
    // Lo guardado son enlaces, aunque el tipo diga File.
    const guardadas = (perfil?.photos ?? []) as unknown as string[];
    const fotosGuardadas = guardadas.length;
    const nuevas = useMemo(() => profile.photos.map((f) => URL.createObjectURL(f)), [profile.photos]);
    useEffect(() => () => nuevas.forEach((u) => URL.revokeObjectURL(u)), [nuevas]);
    const miniaturas = nuevas.length ? nuevas : guardadas;

    const [errors, setErrors] = useState<Partial<Record<keyof UserProfile, string>>>({});

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'photos' | 'video') => {
        if (e.target.files && e.target.files.length > 0) {
            if (type === 'photos') {
                setProfile({ ...profile, photos: Array.from(e.target.files) });
            } else {
                const file = e.target.files[0];
                if (file.size > 100 * 1024 * 1024) { // 100MB limit
                    setErrors({ ...errors, video: "El video no puede superar los 100MB" });
                } else {
                    setProfile({ ...profile, video: file });
                    setErrors({ ...errors, video: undefined });
                }
            }
        }
    };

    const validate = () => {
        const newErrors: any = {};
        if (!profile.firstName) newErrors.firstName = "Requerido";
        if (!profile.lastName) newErrors.lastName = "Requerido";
        if (!profile.phone) newErrors.phone = "Requerido";
        if (!profile.ethnicity) newErrors.ethnicity = "Requerido";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const { toast } = useToast();
    const [isUploading, setIsUploading] = useState(false);
    // Con la ficha ya guardada se entra viéndola; el formulario, al pulsar «Editar».
    const [editando, setEditando] = useState(!perfil?.firstName);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        setIsUploading(true);
        try {
            // Dynamic import to avoid SSR issues with auth/storage
            const { auth } = await import('@/lib/auth');
            const { uploadUserAvatar, uploadFile } = await import('@/lib/storage');

            const user = await auth.getCurrentUser();
            if (!user) throw new Error("Inicia sesión para guardar tu perfil.");

            const fallos: string[] = [];
            const subir = async (nombre: string, subida: () => Promise<string>) => {
                try {
                    return await subida();
                } catch (error) {
                    console.error(`No se pudo subir ${nombre}`, error);
                    fallos.push(nombre);
                    return null;
                }
            };

            const fotos: string[] = [];
            // La primera foto es la de perfil.
            for (const [i, foto] of profile.photos.entries()) {
                const url = await subir(foto.name, () => i === 0
                    ? uploadUserAvatar(user.uid, foto)
                    : uploadFile(foto, `users/${user.uid}/photos/${foto.name}`));
                if (url) fotos.push(url);
            }
            const archivo = profile.video;
            const video = archivo
                ? await subir(archivo.name, () => uploadFile(archivo, `users/${user.uid}/videos/${archivo.name}`))
                : null;

            const guardado = perfilAGuardar({ ...profile, email: user.email }, fotos, video);
            await auth.updateProfile(guardado as unknown as UserProfile);
            onComplete(guardado as unknown as UserProfile);
            setProfile((p) => ({ ...p, photos: [], video: null }));
            setEditando(false);

            toast(fallos.length
                ? { title: "Datos guardados, pero faltan archivos", description: `No se pudo subir: ${fallos.join(', ')}`, variant: "destructive" }
                : { title: "Perfil guardado" });
        } catch (error: any) {
            console.error("Error guardando el perfil:", error);
            toast({ title: "No se ha guardado el perfil", description: error?.message || "Inténtalo de nuevo.", variant: "destructive" });
        } finally {
            setIsUploading(false);
        }
    };

    if (!editando && perfil) return <PerfilVista perfil={perfil} onEditar={() => setEditando(true)} />;

    return (
        <div className="max-w-3xl mx-auto p-6 bg-card border border-white/10 rounded-xl shadow-2xl">
            <div className="text-center mb-8">
                {/* La primera foto es la de perfil. */}
                <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
                    {miniaturas[0]
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={miniaturas[0]} alt="Tu foto de perfil" className="w-full h-full object-cover" />
                        : <User className="w-10 h-10 text-primary-foreground" />}
                </div>
                <h2 className="text-3xl font-display text-primary mb-2">Perfil del Actor</h2>
                <p className="text-muted-foreground">Completa tu ficha técnica para nuestra base de datos.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label>Nombre</Label>
                        <Input
                            value={profile.firstName}
                            onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                            className={errors.firstName ? "border-destructive" : ""}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Apellidos</Label>
                        <Input
                            value={profile.lastName}
                            onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                            className={errors.lastName ? "border-destructive" : ""}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input value={profile.email} disabled className="bg-muted/50" />
                    </div>
                    <div className="space-y-2">
                        <Label>Teléfono</Label>
                        <Input
                            value={profile.phone}
                            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                            className={errors.phone ? "border-destructive" : ""}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                        <Label>Altura (cm)</Label>
                        <Input
                            value={profile.height}
                            onChange={(e) => setProfile({ ...profile, height: e.target.value })}
                            placeholder="175"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Color Ojos</Label>
                        <Input
                            value={profile.eyeColor}
                            onChange={(e) => setProfile({ ...profile, eyeColor: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Color Pelo</Label>
                        <Input
                            value={profile.hairColor}
                            onChange={(e) => setProfile({ ...profile, hairColor: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Etnia</Label>
                        <Select value={profile.ethnicity} onValueChange={(val) => setProfile({ ...profile, ethnicity: val })}>
                            <SelectTrigger className={errors.ethnicity ? "border-destructive" : ""}>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                {ETHNICITIES.map(e => (
                                    <SelectItem key={e} value={e}>{e}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Idiomas</Label>
                    <Input
                        value={profile.languages}
                        onChange={(e) => setProfile({ ...profile, languages: e.target.value })}
                        placeholder="Español, Inglés, Francés..."
                    />
                </div>

                <div className="space-y-2">
                    <Label>Experiencia / CV (Resumen)</Label>
                    <Textarea
                        value={profile.experience}
                        onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                        placeholder="Breve resumen de tu experiencia o formación..."
                        className="h-24"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label>Fotos (Book) <span className="text-muted-foreground text-xs font-normal ml-1">(Opcional)</span></Label>
                        <div className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center hover:bg-white/5 transition-colors cursor-pointer relative">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={(e) => handleFileChange(e, 'photos')}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            <ImageIcon className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                                {profile.photos.length > 0
                                    ? `Sin guardar: ${profile.photos.length}. Pulsa «Guardar Perfil»`
                                    : fotosGuardadas
                                        ? `Fotos guardadas: ${fotosGuardadas}. Sube otras para cambiarlas`
                                        : "Arrastra o haz clic para subir fotos"}
                            </p>
                        </div>
                        {miniaturas.length > 1 && (
                            <div className="grid grid-cols-3 gap-2">
                                {miniaturas.slice(1).map((url, i) => (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img key={url} src={url} alt={`Foto ${i + 2}`} className="aspect-[3/4] w-full rounded-lg border border-white/20 object-cover" />
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Videobook (Archivo) <span className="text-muted-foreground text-xs font-normal ml-1">(Opcional, Max 100MB)</span></Label>
                            <div className={cn(
                                "border-2 border-dashed border-white/20 rounded-xl p-6 text-center hover:bg-white/5 transition-colors cursor-pointer relative",
                                errors.video ? "border-destructive/50 bg-destructive/10" : ""
                            )}>
                                <input
                                    type="file"
                                    accept="video/*"
                                    onChange={(e) => handleFileChange(e, 'video')}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                                <Video className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                                <p className="text-sm text-muted-foreground">
                                    {profile.video
                                        ? profile.video.name
                                        : perfil?.video ? "Tienes un vídeo guardado. Sube otro para cambiarlo" : "Sube tu videobook"}
                                </p>
                            </div>
                            {errors.video && <p className="text-xs text-destructive">{errors.video}</p>}
                        </div>

                        <div className="relative flex items-center py-2">
                            <div className="flex-grow border-t border-white/10"></div>
                            <span className="flex-shrink-0 mx-4 text-xs text-muted-foreground">O ENLACE</span>
                            <div className="flex-grow border-t border-white/10"></div>
                        </div>

                        <div className="space-y-2">
                            <Label>Enlace a Videobook / Web <span className="text-muted-foreground text-xs font-normal ml-1">(YouTube, Vimeo, Web)</span></Label>
                            <Input
                                value={profile.videoUrl || ""}
                                onChange={(e) => setProfile({ ...profile, videoUrl: e.target.value })}
                                placeholder="https://youtube.com/..."
                            />
                        </div>
                    </div>
                </div>

                <Button
                    type="submit"
                    className="w-full h-12 text-lg font-bold bg-primary text-black hover:bg-primary/90"
                    disabled={isUploading}
                >
                    {isUploading ? "Guardando Perfil..." : "Guardar Perfil"}
                </Button>
            </form>
        </div>
    );
}
