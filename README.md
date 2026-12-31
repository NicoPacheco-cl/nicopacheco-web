# nicopacheco.cl

Sitio personal de Nico Pacheco. Next.js, desplegado en Vercel.

- Textos y precios: `app/data.js`
- Página: `app/page.jsx`
- Estilos: `app/globals.css`
- Fotos: `public/fotos`
- Valorización Pyme: `/valoriza` y `/certificado/[token]`, cálculo en `lib/valorizacion.ts`, certificados en `lib/certificados-servidor.ts`, PDF en `lib/certificado-pdf.ts`, revisión en la pestaña Certificados de `/admin`
- Diagnóstico financiero gratis: `/diagnostico` (se llega por la boleta `app/BoletaDiagnostico.jsx` y el cupón celeste de la portada), cuentas y cálculo en `app/diagnostico/calculo.js`, PDF en `app/diagnostico/pdf.js`. Las respuestas quedan solo en el navegador del visitante. Antes de empezar se piden nombre, correo y teléfono (`app/diagnostico/Registro.jsx` → `/api/lead` → tabla `leads` en Supabase)
- Claves opcionales en Vercel: `ANTHROPIC_API_KEY` activa la lectura automática de documentos de Gold y Platinum (sin ella se revisan a mano en el panel); `RESEND_API_KEY` y `RESEND_FROM` activan los correos; `CRON_SECRET` protege las tareas diarias
- Planilla gratis de la portada: `public/planillas/flujo-de-caja-familiar.xlsx` (para actualizarla, reemplaza el archivo con el mismo nombre). Antes de descargar pide nombre, teléfono y correo (`app/PlanillaGratis.jsx` → `/api/lead` → tabla `leads`); los contactos se ven en `/admin`, pestaña Contactos
- Kit de prensa: `/prensa`, textos en `prensa` dentro de `app/data.js` (agrega cada nota en `prensa.apariciones`)
