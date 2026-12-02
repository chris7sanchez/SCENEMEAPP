# Seguridad de SCENE ME — repaso de los 20 puntos (18/10/2026)

Repaso completo de la app con la lista de «20 cosas antes de lanzar». Para cada
punto: cómo estaba, qué se ha hecho y qué queda.

| # | Punto | Estado |
|---|---|---|
| 1 | Ocultar API keys | ✅ Las claves de IA, email, voces, Replicate y Google viven sólo en el servidor. La de TMDB viajaba al navegador (`NEXT_PUBLIC_TMDB_KEY`): ahora se usa desde `/api/peliculas`. La config de Firebase del navegador es pública por diseño. |
| 2 | Eliminar secretos de Git | ✅ Revisado todo el historial: no hay claves privadas, tokens ni contraseñas. `.env.production` sólo lleva la config pública de Firebase. |
| 3 | Key pública para la DB | ✅ El navegador sólo usa la clave pública de Firebase; firebase-admin (service account) sólo en el servidor. |
| 4 | Row-Level Security | ✅ Firestore: reglas endurecidas (ver abajo). Supabase (Actorlogía): RLS en todas las tablas, políticas optimizadas. |
| 5 | Encriptar datos sensibles | ✅ Firestore, Storage y Supabase cifran en reposo; todo viaja por HTTPS. No se guardan contraseñas ni datos de pago. |
| 6 | Forzar la autenticación | ✅ Rutas de pago con tope por persona; `generate-script` sólo para el admin (token verificado en el servidor). Reglas: pedidos, publicaciones y comentarios exigen sesión. |
| 7 | Restringir acceso a registros | ✅ Cada usuario sólo lee/escribe lo suyo (Firestore `users/{uid}`, Storage por carpeta, Supabase por `user_id`). |
| 8 | Bloquear manipulación de campos | ✅ Ya no se pueden poner bravos a mano, ni reescribir la escena del día, ni crear pedidos en nombre de otro, ni cambiar el dueño de una publicación. |
| 9 | Proteger session cookies | ✅ La app no usa cookies de sesión: Firebase guarda la sesión en el navegador (IndexedDB). |
| 10 | Hashear contraseñas | ✅ Las gestiona Firebase Auth. La contraseña maestra del admin se compara en tiempo constante. |
| 11 | Rate limiting | ✅ `src/lib/seguridad.ts` (`frenar`) en reservas, contacto, voces, análisis de tomas, carta 3D, guiones, contraseña del admin, películas; y `frenarAccionIA` en todas las acciones de servidor que llaman a Gemini. |
| 12 | Protección contra bots | 🟡 El tope por IP frena los scripts sencillos. Para algo serio: una regla de Vercel Firewall (abajo). |
| 13 | Parametrizar queries | ✅ No hay SQL a mano: Firestore y Supabase usan su SDK. |
| 14 | Validar inputs | ✅ Longitudes y formatos en reservas, contacto, voces (`voice` sólo id), carta 3D (`id`), fondos (sólo 3 carpetas), guiones. |
| 15 | Sanitizar contenido | ✅ Todo lo que escribe un visitante se escapa antes de entrar en un email o en una página (`escaparHtml`). |
| 16 | Restringir archivos | ✅ `storage.rules` nuevas (sólo tu carpeta, sólo imagen/vídeo/audio/PDF, máx. 1 GB). Las herramientas que escriben en disco (`convert`, `ingest-folder`, `knowledge`, `tools/video`) sólo funcionan en desarrollo. |
| 17 | Devolver datos necesarios | ✅ Los errores ya no devuelven `error.message`, trazas ni respuestas de los proveedores; `send-email` ya no devuelve la respuesta de Resend. Borradas las rutas de prueba (`test-ai` enseñaba trozos de la clave de Gemini). |
| 18 | Security headers | ✅ `vercel.json`: HSTS, CSP (`frame-ancestors`, `object-src`, `base-uri`), nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy. |
| 19 | Forzar HTTPS | ✅ Vercel redirige a HTTPS y ahora además va HSTS + `upgrade-insecure-requests`. |
| 20 | Escanear dependencias | ✅ Next 16.0.7 → 16.4.6 (tenía 2 fallos críticos), `npm audit fix`, quitados `next-pwa` y `patch-package` (no se usaban). 02/12/2026: quitado Genkit (Gemini se llama por REST, `src/ai/gemini-json.ts`; lo antiguo está en `_PARKING/genkit-2026-12-02/`), `zod` 4 y `overrides` de `@grpc/grpc-js` y `uuid`. `npm audit`: 0 avisos. |

## Reglas de Firebase

`firestore.rules` y `storage.rules` se publican aparte de la web:

```
npm run reglas
```

Antes de publicarlas se prueban en el emulador (`scripts/reglas/`): 12 pruebas
de Firestore y 2 de Storage. Con las reglas antiguas, 7 de los abusos pasaban.

## Pendiente, fuera del código

- **Permiso de Firestore para el servidor** (visto el 10/11/2026): la cuenta
  de servicio que hay en Vercel (`GOOGLE_SERVICE_ACCOUNT_EMAIL`) es la del
  calendario de reservas y no tiene acceso a Firestore. Todo lo que el servidor
  lee o escribe en la base de datos responde `PERMISSION_DENIED`: los canjes de
  puntos (`/api/puntos`, `/api/admin/canjes`) y, en Fotogramas, compartir un
  deck y el plan Pro. Se arregla en Google Cloud → IAM dando a esa cuenta el
  rol **Usuario de Cloud Datastore** en el proyecto `xperimental-hub`. Mientras
  tanto los puntos se enseñan con un recuento provisional hecho en el navegador
  (`src/lib/puntos-cliente.ts`) y los canjes quedan apagados.
- **Vercel Firewall**: una regla de rate limit para `/api/*` (p. ej. 60
  peticiones/minuto por IP) hace el tope a prueba de varias instancias.
- **Supabase → Auth → «Leaked password protection»**: rechaza contraseñas que
  aparecen en filtraciones (sólo en plan Pro).
- **Supabase**: el trigger `auto_confirm_email` confirma los emails sin
  verificarlos. Se puede quitar cuando Resend tenga el dominio verificado.
- **Quitar el `override` de `@grpc/grpc-js`** de `package.json` cuando Firebase
  publique el arreglo (firebase-js-sdk#10400, PR #10412): a 02/12/2026 ni la
  última versión (13.4.0) lo corrige, porque sigue pidiendo `~1.9.0`.
- **La clave de TMDB**: no está configurada en Vercel (nunca llegó a filtrarse).
  Cuando se quiera la búsqueda de películas, se guarda como `TMDB_KEY`, sin
  `NEXT_PUBLIC_`.
- **Vercel → variables «Sensitive»**: `ADMIN_PASSWORD`, `RESEND_API_KEY`,
  `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` y las claves de Gemini están guardadas
  como legibles desde el panel. Marcarlas como *Sensitive* hace que nadie
  (ni con acceso al panel) pueda volver a leerlas.

## Fotogramas (referencias de cine con suscripción Pro)

**Por qué no trae imágenes de nadie (26/10/2026):** los fotogramas de cine actual son de los estudios. TMDB exige licencia comercial (149 USD/mes) para usarlos en una app de pago; OMDb prohíbe montar un negocio con sus datos; la API de imágenes de Google no admite clientes nuevos y se apaga el 1/1/2027. Por eso:

- La IA (Gemini) sólo **recomienda** películas y escenas en texto (`/api/fotogramas/ideas`).
- Los clips se ven **incrustados desde YouTube** (`/api/fotogramas/youtube`); si falta la clave, se enlaza a la búsqueda de YouTube.
- Hay un **enlace a Google Imágenes** con la búsqueda escrita (un enlace normal, sin API).
- Las capturas las **sube el propio usuario** a su carpeta `users/{uid}/fotogramas/` (storage.rules ya lo limita a su dueño). La app actúa como alojador: decks privados, enlace compartido sin indexar (`robots: noindex`) y **«Denunciar»**, que retira el enlace al momento (`/api/fotogramas/denuncia`, guarda en `denunciasFotogramas` y avisa por correo al admin). Las condiciones de uso (`/terms`, punto 7) lo explican.
- La IA etiqueta la captura (`/api/fotogramas/etiquetar`, sólo Pro): plano, ángulo, luz, color, emoción, composición.

Antes de empezar a cobrar, conviene que un abogado revise las condiciones de uso.

Variables del servidor en Vercel, todas «Sensitive» y sin `NEXT_PUBLIC_`:

- `YOUTUBE_API_KEY` (opcional): clips incrustados. Gratis hasta 10.000 unidades al día (unas 100 búsquedas; se cachean un día).
- `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` (el precio se crea en Stripe, no está en el código) y `STRIPE_WEBHOOK_SECRET`.
- Las ideas y el etiquetado usan la clave de Gemini que ya existe (`GOOGLE_GENAI_API_KEY`).

La colección `suscripciones/{uid}` sólo la escribe `/api/fotogramas/webhook` (firma de Stripe comprobada, `src/lib/stripe-firma.ts`). Las reglas de Firestore no nombran `suscripciones`, `decksPublicos` ni `denunciasFotogramas`, así que el navegador no puede tocarlas. El tope de decks y capturas del plan gratis se aplica en la pantalla; compartir y el etiquetado con IA se comprueban en el servidor.
