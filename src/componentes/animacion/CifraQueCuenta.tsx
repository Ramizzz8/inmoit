"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { euros } from "@/lib/formato";

/** Cifra en euros que cuenta desde 0 hasta `valor`. */
export function CifraQueCuenta({ valor, duracion = 1.4, className = "" }: { valor: number; duracion?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const quieto = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (quieto) {
      el.textContent = euros(valor);
      return;
    }
    const c = animate(0, valor, {
      duration: duracion,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = euros(Math.round(v / 1000) * 1000)),
    });
    return () => c.stop();
  }, [valor, duracion, quieto]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`} aria-label={euros(valor)}>
      {euros(valor)}
    </span>
  );
}
