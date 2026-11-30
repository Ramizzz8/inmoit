export type AgenteDato = {
  slug: string;
  nombre: string;
  cargo: string;
  telefono: string;
  whatsapp: string;
  email: string;
  bio: string;
  color: string;
};

// Personas ficticias. El retrato es un monograma dibujado, no la foto de nadie.
export const AGENTES: AgenteDato[] = [
  {
    slug: "lucia-ferrer",
    nombre: "Lucía Ferrer",
    cargo: "Agente en Ruzafa y Ciutat Vella",
    telefono: "+34 600 000 101",
    whatsapp: "34600000101",
    email: "lucia@inmoit.test",
    bio: "Lleva doce años vendiendo pisos en el centro. Conoce cada finca de Ruzafa por su portal y sabe qué áticos tienen la terraza de verdad orientada al sur.",
    color: "#c2410c",
  },
  {
    slug: "marc-soler",
    nombre: "Marc Soler",
    cargo: "Agente en El Carmen",
    telefono: "+34 600 000 102",
    whatsapp: "34600000102",
    email: "marc@inmoit.test",
    bio: "Arquitecto técnico antes que agente. Cuando enseña una casa antigua de El Carmen te dice qué viga aguanta y cuál habrá que cambiar.",
    color: "#1d4ed8",
  },
  {
    slug: "nerea-climent",
    nombre: "Nerea Climent",
    cargo: "Agente en Cabanyal",
    telefono: "+34 600 000 103",
    whatsapp: "34600000103",
    email: "nerea@inmoit.test",
    bio: "Nació en la calle de la Reina. Sigue de cerca cada rehabilitación del barrio y sabe qué casas de azulejo tienen la fachada protegida.",
    color: "#0f766e",
  },
  {
    slug: "pau-ribes",
    nombre: "Pau Ribes",
    cargo: "Agente en Benimaclet",
    telefono: "+34 600 000 104",
    whatsapp: "34600000104",
    email: "pau@inmoit.test",
    bio: "Especialista en primera vivienda y pisos para estudiantes. Te calcula la hipoteca en la misma visita.",
    color: "#7c3aed",
  },
  {
    slug: "ines-albert",
    nombre: "Inés Albert",
    cargo: "Agente en Campanar",
    telefono: "+34 600 000 105",
    whatsapp: "34600000105",
    email: "ines@inmoit.test",
    bio: "Familias que buscan metros, garaje y un parque cerca: ese es su terreno. Conoce todas las urbanizaciones con piscina del barrio.",
    color: "#a16207",
  },
];
