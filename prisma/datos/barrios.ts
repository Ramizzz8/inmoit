export type BarrioDato = {
  slug: string;
  nombre: string;
  texto: string;
  lat: number;
  lng: number;
  zoom: number;
  precioM2Ref: number;
  agente: string;
};

export const BARRIOS: BarrioDato[] = [
  {
    slug: "ruzafa",
    nombre: "Ruzafa",
    texto:
      "Calles en cuadrícula, balcones de hierro y el mercado como centro de todo. Ruzafa es el barrio de los cafés, las galerías y las terrazas que se llenan al caer la tarde, a diez minutos andando de la estación del Norte.",
    lat: 39.4623,
    lng: -0.3727,
    zoom: 15,
    precioM2Ref: 3600,
    agente: "lucia-ferrer",
  },
  {
    slug: "el-carmen",
    nombre: "El Carmen",
    texto:
      "El casco antiguo de siempre: casas de dos y tres alturas, vigas de madera, plazas pequeñas y las Torres de Serranos a la vuelta de la esquina. Se vive a pie y con el antiguo cauce del Turia como jardín.",
    lat: 39.4785,
    lng: -0.381,
    zoom: 15.5,
    precioM2Ref: 3900,
    agente: "marc-soler",
  },
  {
    slug: "cabanyal",
    nombre: "Cabanyal",
    texto:
      "El antiguo pueblo de pescadores frente a la playa de la Malvarrosa. Fachadas de azulejo, calles paralelas al mar y casas bajas que se están reformando una a una. El mar está a tres calles.",
    lat: 39.469,
    lng: -0.3305,
    zoom: 15,
    precioM2Ref: 3000,
    agente: "nerea-climent",
  },
  {
    slug: "benimaclet",
    nombre: "Benimaclet",
    texto:
      "Un pueblo dentro de la ciudad: plaza con iglesia, vecinos de toda la vida y estudiantes de las universidades cercanas. Al norte empieza la huerta, y el metro te deja en el centro en un cuarto de hora.",
    lat: 39.4865,
    lng: -0.36,
    zoom: 15,
    precioM2Ref: 2600,
    agente: "pau-ribes",
  },
  {
    slug: "ciutat-vella",
    nombre: "Ciutat Vella",
    texto:
      "La Catedral, la plaza de la Virgen, la Lonja y el Mercado Central en un paseo de quince minutos. Pisos señoriales de techos altos y áticos con vistas a los campanarios.",
    lat: 39.4752,
    lng: -0.3753,
    zoom: 15.5,
    precioM2Ref: 4300,
    agente: "lucia-ferrer",
  },
  {
    slug: "campanar",
    nombre: "Campanar",
    texto:
      "Edificios amplios con garaje y piscina junto al parque de Cabecera, y en el centro el antiguo pueblo de Campanar con su iglesia y sus casas bajas. Tranquilo, verde y bien comunicado.",
    lat: 39.483,
    lng: -0.396,
    zoom: 15,
    precioM2Ref: 3100,
    agente: "ines-albert",
  },
];
