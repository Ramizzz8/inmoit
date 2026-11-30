"use client";

import { useEffect, useRef } from "react";

/**
 * Círculo que sigue al ratón y dice «Ver» (o lo que ponga data-cursor) sobre tarjetas y fotos.
 * Solo con ratón y sin «reducir movimiento»; el cursor normal sigue estando.
 */
export function CursorVer() {
  const bola = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bola.current;
    if (!el || !window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let x = 0;
    let y = 0;
    let cuadro = 0;
    const pintar = () => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      cuadro = 0;
    };
    const mover = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const objetivo = (e.target as Element | null)?.closest?.("[data-cursor]");
      const texto = objetivo?.getAttribute("data-cursor");
      if (texto) {
        el.textContent = texto;
        el.dataset.visible = "1";
      } else {
        delete el.dataset.visible;
      }
      if (!cuadro) cuadro = requestAnimationFrame(pintar);
    };
    const salir = () => delete el.dataset.visible;
    document.addEventListener("pointermove", mover, { passive: true });
    document.documentElement.addEventListener("pointerleave", salir);
    return () => {
      document.removeEventListener("pointermove", mover);
      document.documentElement.removeEventListener("pointerleave", salir);
      cancelAnimationFrame(cuadro);
    };
  }, []);

  return (
    <div
      ref={bola}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[70] grid size-20 scale-50 place-items-center rounded-full bg-azulejo text-[0.9375rem] font-medium text-white opacity-0 transition-[opacity,scale] duration-300 data-[visible]:scale-100 data-[visible]:opacity-100"
    />
  );
}
