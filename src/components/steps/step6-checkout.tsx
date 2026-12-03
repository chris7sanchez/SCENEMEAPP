import { useState } from "react";
import { type FormData } from "@/lib/types";
import { PHOTO_PACKS_ACTOR, PHOTO_PACKS_EDITORIAL, PHOTO_PACKS_CONCEPTUAL } from "@/lib/data";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { ArrowLeft, CheckCircle2, Loader2, Send, ShoppingCart } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

interface Step6CheckoutProps {
    formData: FormData;
    updateForm: (data: Partial<FormData>) => void;
    setStep: (step: number) => void;
    summary: React.ReactNode;
}

export default function Step6Checkout({ formData, updateForm, setStep, summary }: Step6CheckoutProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isPhoto = formData.serviceType === 'photo';

    const calculateTotal = () => {
        if (isPhoto) {
            const getPacks = () => {
                switch (formData.photoType) {
                    case 'editorial': return PHOTO_PACKS_EDITORIAL;
                    case 'conceptual': return PHOTO_PACKS_CONCEPTUAL;
                    default: return PHOTO_PACKS_ACTOR;
                }
            };
            const packs = getPacks();
            const pack = packs.find(p => p.id === formData.photoPack);
            return pack ? parseInt(pack.price.replace(/\D/g, '')) : 0;
        }

        let basePrice = formData.packType === "one-scene" ? 499 : 699;
        const premiumCost = formData.shootingType === 'premium' ? 350 : 0;
        let subtotal = basePrice + premiumCost;
        const discountAmount = formData.discount > 0 ? Math.round(subtotal * (formData.discount / 100)) : 0;
        let discountedSubtotal = subtotal - discountAmount;
        const editingCost = formData.addEditing ? Math.round(discountedSubtotal * 0.10) : 0;

        return discountedSubtotal + editingCost;
    };

    const total = calculateTotal();

    const enviarSolicitud = async () => {
        setIsProcessing(true);
        setError(null);
        try {
            const { createOrder } = await import('@/lib/db');
            await createOrder(formData, total);
            setIsSuccess(true);
        } catch (e) {
            console.error("No se pudo enviar la solicitud:", e);
            setError('No se ha podido enviar. Comprueba que has iniciado sesión e inténtalo otra vez.');
        } finally {
            setIsProcessing(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="flex flex-col animate-in zoom-in duration-700 h-full py-20 px-6 text-center items-center justify-center bg-black">
                <div className="w-24 h-24 bg-primary flex items-center justify-center rounded-full mb-8 shadow-lg shadow-primary/20">
                    <CheckCircle2 className="w-12 h-12 text-black" />
                </div>
                <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter mb-4 italic">SOLICITUD ENVIADA</h1>
                <p className="text-white/80 text-lg max-w-md font-bold mb-12">
                    ¡Listo, <span className="text-primary">{formData.contact.name}</span>! No se ha cobrado nada. Te escribiremos para confirmar la fecha y la forma de pago.
                </p>
                <Button
                    size="lg"
                    onClick={() => window.location.href = '/creator'}
                    className="bg-white text-black hover:bg-zinc-200 font-black tracking-widest px-12 h-14 rounded-xl uppercase"
                >
                    VOLVER AL DASHBOARD
                </Button>
            </div>
        );
    }

    const packLabel = isPhoto ? (
        (() => {
            const packs = formData.photoType === 'editorial' ? PHOTO_PACKS_EDITORIAL :
                formData.photoType === 'conceptual' ? PHOTO_PACKS_CONCEPTUAL :
                    PHOTO_PACKS_ACTOR;
            return packs.find(p => p.id === formData.photoPack)?.label || 'Book Selection';
        })()
    ) : (
        formData.packType === "one-scene" ? "1 ESCENA PROFESIONAL" : "PACK 2 ESCENAS"
    );

    return (
        <div className="flex flex-col animate-in fade-in duration-700 max-w-2xl mx-auto w-full">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-black text-white uppercase tracking-tighter italic">TU SOLICITUD</h1>
                <p className="text-white/70 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">Finaliza tu reserva técnica</p>
            </div>

            <div className="bg-zinc-900/50 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl shadow-2xl">
                <div className="p-8 space-y-8">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <span className="text-[10px] font-black text-primary uppercase tracking-widest">PRODUCTO</span>
                            <h3 className="text-2xl font-black text-white uppercase italic">{packLabel}</h3>
                        </div>
                        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                            <ShoppingCart className="w-6 h-6 text-white/40" />
                        </div>
                    </div>

                    <div className="h-px bg-white/5" />

                    <div className="grid gap-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-black tracking-widest text-white/70">Nombre Completo</Label>
                            <Input
                                value={formData.contact.name}
                                onChange={e => updateForm({ contact: { ...formData.contact, name: e.target.value } })}
                                placeholder="Tu nombre"
                                className="bg-white/5 border-white/10 rounded-xl text-white h-12 px-4 focus:bg-white/10 transition-all font-bold"
                            />
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-black tracking-widest text-white/70">E-mail</Label>
                                <Input
                                    type="email"
                                    value={formData.contact.email}
                                    onChange={e => updateForm({ contact: { ...formData.contact, email: e.target.value } })}
                                    placeholder="hola@sceneme.com"
                                    className="bg-white/5 border-white/10 rounded-xl text-white h-12 px-4 transition-all font-bold"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-black tracking-widest text-white/70">Teléfono</Label>
                                <Input
                                    value={formData.contact.phone}
                                    onChange={e => updateForm({ contact: { ...formData.contact, phone: e.target.value } })}
                                    placeholder="+34"
                                    className="bg-white/5 border-white/10 rounded-xl text-white h-12 px-4 transition-all font-bold"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4">
                        <div className="flex items-start gap-3">
                            <Checkbox
                                id="terms_checkout"
                                checked={acceptedTerms}
                                onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
                                className="mt-1 rounded-md border-white/20 data-[state=checked]:bg-primary"
                            />
                            <label htmlFor="terms_checkout" className="text-xs font-bold text-white/70 uppercase tracking-tight leading-snug">
                                ACEPTO LOS TÉRMINOS Y LA <a href="/privacy" className="text-primary underline">POLÍTICA DE PRIVACIDAD</a>.
                            </label>
                        </div>
                    </div>
                </div>

                <div className="bg-white/5 p-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="text-center md:text-left">
                        <p className="text-[10px] font-black text-white/70 uppercase tracking-[0.2em] mb-1">Precio orientativo</p>
                        <p className="text-5xl font-black text-white italic tracking-tighter underline decoration-primary decoration-4 underline-offset-4">€{total}</p>
                    </div>

                    <div className="flex flex-col items-center md:items-end gap-3">
                        <Button
                            size="lg"
                            onClick={enviarSolicitud}
                            disabled={isProcessing || !formData.contact.name || !formData.contact.email || !acceptedTerms}
                            className="h-16 px-8 bg-primary text-black hover:bg-primary/90 font-black tracking-widest rounded-2xl text-base shadow-xl shadow-primary/20 transition-all uppercase active:scale-95"
                        >
                            {isProcessing ? <Loader2 className="mr-3 w-6 h-6 animate-spin" /> : <Send className="mr-3 w-5 h-5" />}
                            ENVIAR SOLICITUD
                        </Button>
                        <p className="text-xs text-zinc-300 text-center md:text-right max-w-xs">Ahora no pagas nada. Confirmamos fecha y forma de pago contigo.</p>
                        {error && <p role="alert" className="text-sm text-red-300 text-center md:text-right max-w-xs">{error}</p>}
                    </div>
                </div>
            </div>

            <div className="mt-8 mb-24">
                <Button
                    variant="ghost"
                    onClick={() => setStep(formData.serviceType === 'photo' ? 2 : 6)}
                    className="text-white/70 hover:text-white transition-all uppercase font-black text-[10px] tracking-widest group mx-auto"
                >
                    <ArrowLeft className="mr-2 w-3 h-3 group-hover:-translate-x-1 transition-transform" /> ATRÁS
                </Button>
            </div>
        </div>
    );
}
