import { describe, expect, it } from "vitest";
import { ipDeCabeceras } from "@/lib/ip";
import { privadoParaDemo } from "@/lib/panel";

describe("IP del visitante", () => {
  it("ignora una X-Real-IP puesta por el propio cliente", () => {
    const h = new Headers({ "x-real-ip": "1.2.3.4", "x-forwarded-for": "203.0.113.7" });
    expect(ipDeCabeceras(h)).toBe("203.0.113.7");
  });
  it("usa la última IP de X-Forwarded-For, la que añade el proxy", () => {
    expect(ipDeCabeceras(new Headers({ "x-forwarded-for": "9.9.9.9, 203.0.113.7" }))).toBe("203.0.113.7");
    expect(ipDeCabeceras(new Headers())).toBe("desconocida");
  });
});

describe("cuenta de ejemplo", () => {
  const real = { nombre: "Laura Gil", telefono: "+34 699 11 22 33", email: "laura@gmail.com", mensaje: "Llamadme por la tarde" };
  const sembrado = { nombre: "Rosa Llorens", telefono: "+34 600 100 301", email: "rosa.llorens@example.com", mensaje: "Hola" };

  it("oculta los datos de contacto de personas reales", () => {
    const r = privadoParaDemo(real, true);
    expect(r.telefono).not.toContain("699");
    expect(r.email).not.toContain("laura");
    expect(r.mensaje).toBeNull();
    expect(r.nombre).toBe("Laura G.");
  });
  it("deja intactos los datos de ejemplo y todo para un agente real", () => {
    expect(privadoParaDemo(sembrado, true)).toEqual(sembrado);
    expect(privadoParaDemo(real, false)).toEqual(real);
  });
});
