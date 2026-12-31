'use client';

import { useEffect, useState } from 'react';

const ORIGEN = { diagnostico: 'Diagnóstico gratis', 'planilla-flujo-familiar': 'Planilla Flujo de caja familiar' };
const fechaHora = (iso) =>
  new Date(iso).toLocaleString('es-CL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
// Los datos los escribe cualquier visitante: el apóstrofo evita que Excel los ejecute como fórmula.
const celda = (v) => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

// Personas que dejaron sus datos en el diagnóstico gratis o para descargar la planilla.
export default function Contactos({ token }) {
  const [leads, setLeads] = useState(null);
  const [origen, setOrigen] = useState('todos');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/leads', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'No pudimos cargar los contactos.');
        setLeads(j.leads);
      })
      .catch((e) => setError(e.message));
  }, [token]);

  if (error) return <p className="adm-error" role="alert">{error}</p>;
  if (!leads) return <p className="adm-vacio">Cargando…</p>;
  const lista = origen === 'todos' ? leads : leads.filter((l) => l.origen === origen);

  function exportar() {
    const filas = [['Fecha', 'Nombre', 'Teléfono', 'Correo', 'Llegó por', 'Quiere La Bitácora Pyme']];
    for (const l of lista) filas.push([fechaHora(l.creado_en), l.nombre, l.telefono?.replace(/^\+/, ''), l.correo, ORIGEN[l.origen] || l.origen, l.acepta_novedades ? 'Sí' : 'No']);
    const csv = filas.map((f) => f.map(celda).join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'contactos-nicopacheco.csv';
    a.click();
  }

  return (
    <div className="adm-seccion">
      <div className="adm-barra">
        <label>
          Llegó por{' '}
          <select value={origen} onChange={(e) => setOrigen(e.target.value)}>
            <option value="todos">Todos</option>
            {Object.entries(ORIGEN).map(([k, n]) => (
              <option key={k} value={k}>{n}</option>
            ))}
          </select>
        </label>
        <span className="adm-ayuda">{lista.length} contactos</span>
        <button type="button" className="adm-btn adm-btn-linea" onClick={exportar} disabled={!lista.length}>
          Descargar Excel (CSV)
        </button>
      </div>
      {!lista.length ? (
        <p className="adm-vacio">Todavía no hay contactos.</p>
      ) : (
        <div className="adm-tabla-caja">
          <table className="adm-tabla">
            <thead>
              <tr><th>Fecha</th><th>Contacto</th><th>Teléfono</th><th>Llegó por</th><th>Bitácora</th></tr>
            </thead>
            <tbody>
              {lista.map((l) => (
                <tr key={l.id}>
                  <td>{fechaHora(l.creado_en)}</td>
                  <td><strong>{l.nombre}</strong><small><a href={`mailto:${l.correo}`}>{l.correo}</a></small></td>
                  <td>{l.telefono ? <a href={`https://wa.me/${l.telefono.replace(/\D/g, '')}`}>{l.telefono}</a> : '—'}</td>
                  <td>{ORIGEN[l.origen] || l.origen}</td>
                  <td>{l.acepta_novedades ? 'Sí' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
