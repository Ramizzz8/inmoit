import FOTOS from "../../prisma/datos/fotos.json";

export type CreditoFoto = {
  titulo: string;
  autor: string;
  licencia: string;
  licenciaUrl: string;
  fuente: string;
  proveedor: string;
  credito: string;
};

export const CREDITOS = FOTOS as Record<string, CreditoFoto>;
