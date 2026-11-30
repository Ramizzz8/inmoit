"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapaGl, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

export type Marca = { id: number; lat: number; lng: number; texto: string; href?: string; titulo?: string };
export type Vista = { lat: number; lng: number; zoom: number };

type Props = {
  etiqueta: string;
  marcas?: Marca[];
  activa?: number | null;
  alPasar?: (id: number | null) => void;
  /** Si cambia, el mapa vuela hasta aquí. Sin vista, encuadra todas las marcas. */
  vista?: Vista | null;
  /** Zona aproximada: un círculo en vez de la dirección exacta. */
  circulo?: { lat: number; lng: number; metros: number };
  className?: string;
};

// La marca: el precio en una pastilla; la activa (o con el ratón encima) se enciende en azulejo.
const CLASE_MARCA =
  "marca-mapa block rounded-full bg-white px-2.5 py-1 text-[13px] leading-snug font-medium whitespace-nowrap text-tinta no-underline shadow-[0_1px_4px_rgb(0_0_0/0.25)] transition-[background-color,color,scale] duration-200 hover:z-10 hover:scale-110 hover:bg-azulejo hover:text-white focus-visible:z-10 focus-visible:bg-azulejo focus-visible:text-white data-[activa]:z-10 data-[activa]:scale-110 data-[activa]:bg-azulejo data-[activa]:text-white";

// Teselas sin clave de OpenFreeMap (datos de OpenStreetMap); la atribución la pone el propio estilo.
const ESTILO = "https://tiles.openfreemap.org/styles/positron";

function poligonoCirculo(lat: number, lng: number, metros: number, pasos = 64) {
  const dLat = metros / 111_320;
  const dLng = metros / (111_320 * Math.cos((lat * Math.PI) / 180));
  const puntos = Array.from({ length: pasos + 1 }, (_, i) => {
    const a = (i / pasos) * Math.PI * 2;
    return [lng + dLng * Math.cos(a), lat + dLat * Math.sin(a)];
  });
  return { type: "Feature" as const, properties: {}, geometry: { type: "Polygon" as const, coordinates: [puntos] } };
}

export function Mapa({ etiqueta, marcas = [], activa = null, alPasar, vista = null, circulo, className = "" }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaGl | null>(null);
  const libreria = useRef<typeof import("maplibre-gl") | null>(null);
  const chinchetas = useRef(new Map<number, Marker>());
  const [listo, setListo] = useState(false);
  const [fallo, setFallo] = useState(false);
  const pasar = useRef(alPasar);
  useEffect(() => {
    pasar.current = alPasar;
  }, [alPasar]);

  // Carga diferida: MapLibre (y las teselas) solo cuando el mapa se acerca a la pantalla.
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    let cancelado = false;
    const obs = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting || mapa.current) return;
        obs.disconnect();
        try {
          const gl = await import("maplibre-gl");
          gl.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
          if (cancelado) return;
          const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          const m = new gl.Map({
            container: el,
            style: ESTILO,
            center: [circulo?.lng ?? vista?.lng ?? -0.376, circulo?.lat ?? vista?.lat ?? 39.47],
            zoom: circulo ? 15 : (vista?.zoom ?? 12),
            attributionControl: { compact: true },
            cooperativeGestures: true,
            fadeDuration: reducido ? 0 : 300,
          });
          m.addControl(new gl.NavigationControl({ showCompass: false }), "top-right");
          m.on("error", () => setFallo((f) => f || !m.loaded()));
          m.on("load", () => {
            if (circulo) {
              m.addSource("zona", { type: "geojson", data: poligonoCirculo(circulo.lat, circulo.lng, circulo.metros) });
              m.addLayer({ id: "zona-relleno", type: "fill", source: "zona", paint: { "fill-color": "#1e4b8f", "fill-opacity": 0.16 } });
              m.addLayer({ id: "zona-borde", type: "line", source: "zona", paint: { "line-color": "#1e4b8f", "line-width": 2 } });
            }
          });
          mapa.current = m;
          libreria.current = gl;
          setListo(true);
        } catch {
          setFallo(true);
        }
      },
      { rootMargin: "300px" },
    );
    obs.observe(el);
    return () => {
      cancelado = true;
      obs.disconnect();
      mapa.current?.remove();
      mapa.current = null;
    };
    // El círculo y la vista inicial solo cuentan al crear el mapa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Marcas: se crean una vez por lista y se reutilizan.
  useEffect(() => {
    const m = mapa.current;
    const gl = libreria.current;
    if (!listo || !m || !gl) return;
    const actuales = chinchetas.current;
    for (const [id, mk] of actuales) {
      if (!marcas.some((x) => x.id === id)) {
        mk.remove();
        actuales.delete(id);
      }
    }
    for (const x of marcas) {
      if (actuales.has(x.id)) continue;
      const el = document.createElement(x.href ? "a" : "div");
      if (x.href) (el as HTMLAnchorElement).href = x.href;
      el.className = CLASE_MARCA;
      el.textContent = x.texto;
      if (x.titulo) el.setAttribute("aria-label", x.titulo);
      el.addEventListener("mouseenter", () => pasar.current?.(x.id));
      el.addEventListener("mouseleave", () => pasar.current?.(null));
      el.addEventListener("focus", () => pasar.current?.(x.id));
      el.addEventListener("blur", () => pasar.current?.(null));
      actuales.set(x.id, new gl.Marker({ element: el, anchor: "bottom" }).setLngLat([x.lng, x.lat]).addTo(m));
    }
  }, [listo, marcas]);

  // Marca activa (al pasar por su tarjeta).
  useEffect(() => {
    for (const [id, mk] of chinchetas.current) {
      const el = mk.getElement();
      if (id === activa) el.dataset.activa = "1";
      else delete el.dataset.activa;
    }
  }, [activa, listo, marcas]);

  // Encuadre: vuela al barrio elegido o enseña todas las marcas.
  useEffect(() => {
    const m = mapa.current;
    if (!listo || !m || circulo) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (vista) {
      m.flyTo({ center: [vista.lng, vista.lat], zoom: vista.zoom, duration: reducido ? 0 : 1600, essential: false });
    } else if (marcas.length) {
      const lngs = marcas.map((x) => x.lng);
      const lats = marcas.map((x) => x.lat);
      m.fitBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: 60, maxZoom: 15, duration: reducido ? 0 : 1200 },
      );
    }
  }, [listo, vista?.lat, vista?.lng, vista?.zoom, marcas, circulo, vista]);

  return (
    <div className={`relative overflow-hidden rounded-inmoit bg-cal-2 ${className}`}>
      <div ref={caja} role="region" aria-label={etiqueta} className="h-full w-full" />
      {fallo && (
        <p className="absolute inset-0 grid place-items-center p-6 text-center text-[1rem] text-tinta-suave">
          No se ha podido cargar el mapa. Prueba a recargar la página.
        </p>
      )}
    </div>
  );
}
