export interface Instructor {
  id: number;
  name: string;
  title: string;
  avatar?: string;
  experiencia: string;
  especializacion: string;
  companias: string[];
  bio: string;
}

export const instructorsData: Instructor[] = [
  {
    id: 1,
    name: "Rafael Rodríguez Ortiz",
    title: "Ing. Petrofísico",
    experiencia: "17+ años en sedimentología y petrofísica entre Venezuela y México.",
    especializacion:
      "Modelos sedimentológicos, petrofísicos y petrofacies; integración de núcleos, registros y sísmica; IA/ML para análisis de facies y predicción.",
    companias: ["PDVSA", "Schlumberger", "Emerson/Paradigm", "Kas Oil", "OGO"],
    bio: "Consultor que enlaza sedimentología clásica con soluciones de vanguardia. Ha desarrollado apps en Python/R para clasificación litológica y estimación de propiedades, sumando valor a equipos multidisciplinarios.",
  },
  {
    id: 2,
    name: "Saileth Cortez",
    title: "Ing. Geólogo (MSc)",
    experiencia:
      "21+ años en exploración; modelos estáticos en cuencas de Venezuela y México; experiencia como geólogo de seguimiento en tiempo real.",
    especializacion:
      "Estratigrafía y bioestratigrafía, geomodelado, sismoestratigrafía, análisis de cuencas, SIG (ArcGIS/QGIS), interpretación básica de registros.",
    companias: ["PDVSA", "Instituto Francés del Petróleo (IFP)", "UCV"],
    bio: "Maestría en Ciencias Geológicas (UCV) y Diploma del IFP. Autora y coautora de trabajos presentados en STRATI y AAPG.",
  },
  {
    id: 3,
    name: "Ludys Marinia Martínez Guevara",
    title: "Consultor Petrofísico Senior",
    experiencia:
      "14+ años en E&P en yacimientos clásticos y carbonatados de Venezuela y México.",
    especializacion:
      "Petrofísica determinista/probabilística, registros sintéticos y RST, AVO e inversión sísmica, seguimiento/rehabilitación de pozos, integración multidisciplinaria (FEL/VCD).",
    companias: ["OPEX G&G", "Oil & Gas Optimization (OGO)", "POLAGAS", "Sociedad de Construcciones Somor"],
    bio: "Integra geofísica, estratigrafía y yacimientos para caracterización y desarrollo. Diplomado de Gerencia de Proyectos y Maestría en Geología del Petróleo (CESIC).",
  },
  {
    id: 4,
    name: "Viridiana Yamileth Parra Hernández",
    title: "Ing. Petrolero",
    experiencia:
      "13+ años en operaciones onshore/offshore; coordinación de operaciones de pozos, perforación y geomecánica.",
    especializacion:
      "Modelos geomecánicos 1D, ingeniería de perforación, planeación y optimización de etapas críticas; manejo de Petrel, StressCheck, Predict.",
    companias: [
      "Consulting Solutions & Associates",
      "OPEX-Borr Drilling",
      "Grupo R",
      "PEMEX Exploración y Producción",
      "Industrial Perforadora de Campeche",
    ],
    bio: "Autora de guías y publicaciones (CMP 2020, 2024). Diplomado Schlumberger NExT; enfoque en optimización geomecánica en cuencas del sureste.",
  },
  {
    id: 5,
    name: "Marian Gabriela Lara Ordaz",
    title: "Ing. de Petróleo",
    experiencia:
      "18+ años en caracterización dinámica en Venezuela, México y Perú; trabajo con equipos multidisciplinarios.",
    especializacion:
      "Ingeniería de yacimientos, modelos dinámicos, análisis de producción; dominio de Kappa, OFM, MBAL/PROSPER y tNavigator.",
    companias: [
      "ESPOIL Engineering Consultants",
      "Petroleum Rock and Fluids Services",
      "Pemex (Samaria-Luna, Bellota-Jujo, Abkatún-Pol-Chuc, ATG)",
      "PDVSA",
      "Petrozuata",
    ],
    bio: "Orienta planes de explotación para maximizar factor de recuperación; formación en IFP, CMG, NexT.",
  },
  {
    id: 6,
    name: "Luis Horacio Cara Montenegro",
    title: "Ing. Geofísico / Intérprete Sísmico",
    experiencia:
      "20+ años en exploración y producción en México y Venezuela; interpretación estructural 3D (PSTM/PSDM), modelos de velocidad y calibración sísmica-pozo.",
    especializacion:
      "Mapas en profundidad, evaluación de recursos/reservas, identificación de prospectos; integración con geología/petrofísica/ingeniería.",
    companias: ["PDVSA", "Proyectos CNH (Rondas R01/R02)", "Consultoras E&P"],
    bio: "Participó en descubrimientos de gas y realizó interpretación de >5000 km² para licitaciones CNH; manejo de Petrel, Landmark, SeisWare, Skua/Paradigm.",
  },
  {
    id: 7,
    name: "Alejandro Monier Castillo",
    title: "Biólogo (Micropaleontólogo)",
    experiencia:
      "15+ años en micropaleontología aplicada, descripción litológica/microfacies y soporte de perforación en tiempo real.",
    especializacion:
      "Micropaleontología y bioestratigrafía, monitoreo estratigráfico, ambientes sedimentarios y gestión de muestras.",
    companias: [
      "Servicio Geológico Mexicano (SGM)",
      "The Mudlogging Company México",
      "Coil Assessment Express (OAE)",
      "CEINPET-CUPET",
    ],
    bio: "Ha liderado equipos en sitio y apoyado perforación onshore/offshore con interpretación estratigráfica y control de calidad de datos.",
  },
  {
    id: 8,
    name: "Milton Sedeth Pedraza Cabrera",
    title: "Ing. en Geociencias",
    experiencia:
      "Especialista en registro continuo de hidrocarburos y monitoreo de parámetros de perforación en múltiples regiones (tierra y mar).",
    especializacion:
      "Mudlogging, cromatografía de gases (SRI/PeakSimple), interpretación de parámetros de perforación y LWD básico, hidráulica y evaluación de zonas de interés.",
    companias: ["Oil Assessment Express", "The Mudlogging Company México", "Schlumberger", "Baker Hughes"],
    bio: "Servicios para PEMEX (Regiones Sur/Norte y Marina) y proyectos Ayatsil-Tekel/Litoral de Tabasco con SLB y Baker Hughes.",
  },
  {
    id: 9,
    name: "Álvaro Jesús Mireles Álvarez",
    title: "Ing. Geólogo",
    experiencia:
      "Experiencia onshore/offshore en litoral de Tabasco, Campeche y Tamaulipas, y en aguas profundas del Golfo de México (Quesqui, Ixachi, entre otros).",
    especializacion:
      "Mudlogging, interpretación de registros y herramientas de fondo, cromatografía de gases; supervisión y mantenimiento/calibración de equipos.",
    companias: ["Oil Assessment Express", "The Mudlogging Company México"],
    bio: "Supervisor de Geociencias/Operaciones y Responsable de Mantenimiento; enfoque en calidad de entregables y capacitación.",
  },
  {
    id: 10,
    name: "Jorge Manuel Dionicio Rodríguez",
    title: "Ing. Petrolero (Onshore-Offshore)",
    experiencia:
      "Data Engineer/Logger en registros en tiempo real, instalación de sensores/cabinas, descripción de muestras y elaboración de reportes.",
    especializacion:
      "Monitoreo de parámetros de perforación, cromatografía de gases, análisis XRF y laboratorio (núcleos, lámina delgada); capacitación en seguridad industrial.",
    companias: ["Oil Assessment Express", "PETRICORE", "PROHISEG", "Capacitación y Consultoría Profesional"],
    bio: "Combina operación de campo con capacitación y consultoría en seguridad (auditorías, planes de emergencia, SASISOPA, DC-3).",
  },
  {
    id: 11,
    name: "Jorge Artemio López González",
    title: "Ing. Industrial / Especialista SSPA",
    experiencia:
      "Gestión operativa y administrativa SSPA; cumplimiento normativo STPS/IMSS; auditorías y capacitación con certificaciones CONOCER.",
    especializacion:
      "Seguridad industrial, protección civil (ENAPROC CENAPRED), formación de instructores (EC0217, EC0301, EC0680), H2S y auditoría en campo/academia.",
    companias: [
      "QMAX México",
      "Perfolat de México",
      "Proveedora de Fluidos Mexicanos",
      "Protección Civil (Carmen, Campeche)",
      "World Class Consulting Group",
      "UJAT",
      "Universidad Tecnológica de Campeche",
      "Proveedora de Seguridad Industrial del Golfo-Vallen",
    ],
    bio: "Capacitador externo STPS (DC-5). Auditor/supervisor de seguridad y docente (UJAT/UNACAR), orientado a prevención y mejora continua.",
  },
];
