'use client';

import { useEffect, useRef, useState } from 'react';

const LINEAS = ['Insumos y costos', 'Equipo', 'Arriendo', 'Gastos y créditos', 'Impuestos'];

// El botón del diagnóstico gratis es una boleta sin terminar: falta el total que solo el visitante puede averiguar.
// Se imprime una vez, al aparecer en pantalla. Sin JavaScript o con movimiento reducido se ve completa desde el inicio.
export default function BoletaDiagnostico() {
  const ref = useRef(null);
  const [fase, setFase] = useState('quieta'); // quieta | espera | imprime

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    // Si ya está a la vista al cargar, no se esconde para volver a mostrarla.
    if (el.getBoundingClientRect().top < window.innerHeight) return undefined;
    setFase('espera');
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setFase('imprime');
        obs.disconnect();
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <a ref={ref} href="/diagnostico" className={`bd bd-${fase}`} aria-label="Descúbrelo gratis: haz el diagnóstico y mira cuánto te queda de cada $100 que vendes">
      <span className="bd-ranura" aria-hidden="true" />
      <span className="bd-salida" aria-hidden="true">
        <span className="bd-papel">
          <span className="bd-cab">Tu negocio, este mes</span>
          <span className="bd-linea bd-venta"><span>Vendes</span><b>$100</b></span>
          {LINEAS.map((l) => (
            <span className="bd-linea" key={l}><span>{l}</span><b>−$ ?</b></span>
          ))}
          <span className="bd-total"><span>Te quedan</span><b>$<i>¿?</i></b></span>
          <span className="bd-cta">
            <span>Descúbrelo gratis</span>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3"><path d="M3 12h17M13 5l7 7-7 7" /></svg>
          </span>
          <span className="bd-nota">Tus números quedan solo en tu navegador</span>
        </span>
      </span>
    </a>
  );
}
