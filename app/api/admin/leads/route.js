import { cliente } from '../../../../lib/base-servidor';

export const dynamic = 'force-dynamic';

const ADMIN = 'nikolaspacheco@gmail.com';

// Contactos que dejaron sus datos en el sitio (diagnóstico y planilla gratis). Solo con la sesión del dueño en /admin.
export async function GET(req) {
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
  const sb = cliente();
  if (!token || !sb) return Response.json({ error: 'No autorizado' }, { status: 401 });
  const { data: sesion } = await sb.auth.getUser(token);
  if (sesion.user?.email?.toLowerCase() !== ADMIN) return Response.json({ error: 'No autorizado' }, { status: 401 });

  const { data, error } = await sb
    .from('leads')
    .select('id, creado_en, origen, nombre, correo, telefono, acepta_novedades')
    .order('creado_en', { ascending: false })
    .limit(1000);
  if (error) {
    console.error('No se pudieron leer los leads', error.message);
    return Response.json({ error: 'No pudimos cargar los contactos.' }, { status: 500 });
  }
  return Response.json({ leads: data });
}
