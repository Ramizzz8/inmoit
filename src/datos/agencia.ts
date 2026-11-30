// Datos de la agencia (ficticia).
export const AGENCIA = {
  nombre: "INMOIT",
  telefono: "+34 600 000 100",
  telefonoEnlace: "+34600000100",
  whatsapp: "34600000100",
  email: "hola@inmoit.test",
  direccion: "Calle de Cádiz 12, 46006 Valencia",
  // Punto de la calle de Cádiz, en Ruzafa (la agencia es ficticia).
  lat: 39.4628,
  lng: -0.3745,
  horario: "Lunes a viernes, de 10:00 a 14:00 y de 16:30 a 19:30",
  aviso: "INMOIT es una agencia ficticia creada como demostración. Las viviendas, precios y agentes no son reales.",
};

export const SITUACION_TEXTO = {
  DISPONIBLE: "Disponible",
  RESERVADA: "Reservada",
  VENDIDA: "Vendida",
} as const;

export const TIPO_TEXTO = {
  PISO: "Piso",
  ATICO: "Ático",
  DUPLEX: "Dúplex",
  CASA: "Casa",
  ESTUDIO: "Estudio",
} as const;

export const ESTADO_TEXTO = {
  A_REFORMAR: "Para reformar",
  BUEN_ESTADO: "Buen estado",
  REFORMADO: "Reformado",
  A_ESTRENAR: "A estrenar",
} as const;
