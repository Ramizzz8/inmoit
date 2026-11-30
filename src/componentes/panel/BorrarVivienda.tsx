"use client";

export function BorrarVivienda({ id, accion, visitas }: { id: number; accion: (f: FormData) => Promise<void>; visitas: number }) {
  return (
    <form
      action={accion}
      onSubmit={(e) => {
        const aviso = visitas ? ` También se borrarán sus ${visitas} visitas.` : "";
        if (!confirm(`¿Borrar esta vivienda y sus fotos?${aviso} No se puede deshacer.`)) e.preventDefault();
      }}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-terracota/30 bg-white p-5"
    >
      <input type="hidden" name="id" value={id} />
      <p className="text-[0.9375rem] text-tinta-suave">Si ya no se va a vender, mejor márcala como vendida o quítala de destacadas. Borrar es definitivo.</p>
      <button type="submit" className="rounded-lg border border-terracota px-4 py-2 text-[0.9375rem] text-terracota hover:bg-terracota hover:text-white">
        Borrar vivienda
      </button>
    </form>
  );
}
