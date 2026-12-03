import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { soloEnDesarrollo } from '@/lib/seguridad';

const DATA_FILE = path.join(process.cwd(), 'data', 'custom-knowledge.json');

export async function GET() {
    // Base de conocimiento interna: publicada, no se enseña a nadie.
    const fuera = soloEnDesarrollo();
    if (fuera) return fuera as any;

    try {
        if (!fs.existsSync(DATA_FILE)) {
            return NextResponse.json([]);
        }
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return NextResponse.json(JSON.parse(data));
    } catch (e) {
        return NextResponse.json({ error: 'Failed to read knowledge' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    // Herramienta de mantenimiento: escribe archivos en el servidor. Sólo en el
    // ordenador de desarrollo; en la web publicada responde 404.
    const fuera = soloEnDesarrollo();
    if (fuera) return fuera as any;

    try {
        const body = await req.json();

        // Ensure directory exists
        const dir = path.dirname(DATA_FILE);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(DATA_FILE, JSON.stringify(body, null, 2));
        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ error: 'Failed to save knowledge' }, { status: 500 });
    }
}
