'use client';

import { useEffect, useRef, useState } from 'react';
import { CORREO } from './data';

// Antes de descargar la planilla gratis se piden nombre, teléfono y correo (/api/lead, tabla `leads`).
const ARCHIVO = '/planillas/flujo-de-caja-familiar.xlsx';
const NOMBRE_ARCHIVO = 'Flujo de caja familiar - nicopacheco.cl.xlsx';
const CLAVE = 'np_planilla_registro_v1';

function descargar() {
  const a = document.createElement('a');
  a.href = ARCHIVO;
  a.download = NOMBRE_ARCHIVO;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function PlanillaGratis() {
  const [paso, setPaso] = useState('boton'); // boton | datos | listo
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const primero = useRef(null);
  const listo = useRef(null);

  useEffect(() => {
    if (paso === 'datos') primero.current?.focus();
    if (paso === 'listo') listo.current?.focus();
  }, [paso]);

  function abrir() {
    let registrado = false;
    try {
      registrado = Boolean(localStorage.getItem(CLAVE));
    } catch {}
    if (registrado) {
      descargar();
      setPaso('listo');
    } else setPaso('datos');
  }

  async function enviar(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEnviando(true);
    setError('');
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origen: 'planilla-flujo-familiar',
          nombre: f.get('nombre'),
          telefono: f.get('telefono'),
          correo: f.get('correo'),
          aceptaDatos: f.get('aceptaDatos') === 'on',
          aceptaNovedades: f.get('aceptaNovedades') === 'on',
        }),
      });
      const res = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(res.error || 'No pudimos guardar tus datos. Inténtalo de nuevo.');
      try {
        localStorage.setItem(CLAVE, new Date().toISOString());
      } catch {}
      descargar();
      setPaso('listo');
    } catch (err) {
      setError(err instanceof TypeError ? 'No hay conexión. Revisa tu internet e inténtalo de nuevo.' : err.message);
    } finally {
      setEnviando(false);
    }
  }

  if (paso === 'boton') {
    return (
      <button type="button" className="btn btn-negro" onClick={abrir}>
        Descargar planilla gratis
      </button>
    );
  }

  if (paso === 'listo') {
    return (
      <p className="pg-listo" role="status" tabIndex={-1} ref={listo}>
        <strong>Tu planilla se está descargando.</strong> Si no aparece,{' '}
        <a href={ARCHIVO} download={NOMBRE_ARCHIVO}>
          descárgala aquí
        </a>
        .
      </p>
    );
  }

  return (
    <form className="pg-form" onSubmit={enviar}>
      <label className="campo">
        <span>Nombre</span>
        <input ref={primero} name="nombre" required minLength={2} maxLength={120} autoComplete="name" />
      </label>
      <label className="campo">
        <span>Teléfono</span>
        <input name="telefono" type="tel" required minLength={8} maxLength={30} autoComplete="tel" placeholder="+56 9 1234 5678" />
      </label>
      <label className="campo">
        <span>Correo</span>
        <input name="correo" type="email" required maxLength={160} autoComplete="email" />
      </label>
      <label className="pg-casilla">
        <input type="checkbox" name="aceptaDatos" required />
        <span>
          Autorizo a Nico Pacheco a guardar mi nombre, teléfono y correo para contactarme sobre esta planilla y sus
          servicios. Puedo pedir que se borren escribiendo a {CORREO}.
        </span>
      </label>
      <label className="pg-casilla">
        <input type="checkbox" name="aceptaNovedades" />
        <span>Opcional: quiero recibir La Bitácora Pyme, un correo al mes.</span>
      </label>
      {error && (
        <p className="pg-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-negro" disabled={enviando}>
        {enviando ? 'Guardando…' : 'Descargar mi planilla'}
      </button>
    </form>
  );
}
