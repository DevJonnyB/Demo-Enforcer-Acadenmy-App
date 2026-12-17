// src/data/instructors.ts
// Regenerado a partir del "CATÁLOGO DE INSTRUCTORES" provisto por el cliente.
// Cada perfil resume experiencia, especialización, compañías y una bio concisa.

export interface Instructor {
  id: number;
  name: string;
  title: string;
  avatar?: string;
  experiencia: string; // resumen breve de trayectoria
  especializacion: string; // áreas clave / dominios técnicos
  companias: string[]; // compañías o instituciones destacadas
  bio: string; // 2-3 oraciones de contexto
}

export const instructorsData: Instructor[] = [
  {
    id: 1,
    name: "Rafael Rodríguez Ortiz",
    title: "Ing. Petrofísico",
    avatar: "/instructors/rafael_rodriguez.png",
    experiencia: "17+ años en sedimentología y petrofísica entre Venezuela y México.",
    especializacion:
      "Modelos sedimentológicos, petrofísicos y petrofacies; integración de núcleos, registros y sísmica; IA/ML para análisis de facies y predicción.",
    companias: ["PDVSA", "Schlumberger", "Emerson/Paradigm", "Kas Oil", "OGO"],
    bio: "Consultor senior que enlaza la sedimentología clásica con soluciones de vanguardia. Ha diseñado apps en Python/R para clasificación litológica, estimación de propiedades y visualización avanzada, aportando herramientas prácticas a equipos multidisciplinarios."
  },
  {
    id: 2,
    name: "Saileth Cortez",
    title: "Ing. Geólogo (MSc)",
    avatar: "/instructors/saileth_cortez.png",
    experiencia:
      "21+ años en exploración; generación de oportunidades y prospectos mediante modelos estáticos en cuencas de Venezuela y México; experiencia como geólogo de seguimiento en tiempo real.",
    especializacion:
      "Estratigrafía y bioestratigrafía, geomodelado, sismoestratigrafía, análisis de cuencas, SIG (ArcGIS/QGIS), interpretación básica de registros.",
    companias: ["PDVSA", "Instituto Francés del Petróleo (IFP)", "Universidad Central de Venezuela"],
    bio: "Ingeniera geóloga con posgrado en Ciencias Geológicas (UCV) y Diploma del IFP. Autora y coautora de trabajos presentados en STRATI, AAPG y congresos latinoamericanos; mención honorífica por palinoestratigrafía del delta del Orinoco."
  },
  {
    id: 3,
    name: "Ludys Marinia Martínez Guevara",
    title: "Consultor Petrofísico Senior",
    avatar: "/instructors/ludys_marinia.png",
    experiencia:
      "14+ años en exploración/producción en yacimientos clásticos y carbonatados de Venezuela y México.",
    especializacion:
      "Petrofísica aplicada (métodos deterministas y probabilísticos), registros sintéticos y RST, análisis e inversión sísmica/AVO, seguimiento y rehabilitación de pozos, integración multidisciplinaria FEL/VCD.",
    companias: ["OPEX G&G", "Oil & Gas Optimization (OGO)", "POLAGAS", "Sociedad de Construcciones Somor"],
    bio: "Integra geofísica, estratigrafía, sedimentología y yacimientos para caracterización y desarrollo. Formación en gerencia de proyectos y maestría en Geología del Petróleo (CESIC)."
  },
  {
    id: 4,
    name: "Viridiana Yamileth Parra Hernández",
    title: "Ing. Petrolero",
    avatar: "/instructors/viridiana_parra.png",
    experiencia:
      "13+ años en operaciones onshore y offshore; coordinación de operaciones de pozos, perforación y geomecánica.",
    especializacion:
      "Modelos geomecánicos 1D, ingeniería de perforación, planeación y optimización de etapas críticas, seguimiento operativo; Petrel, StressCheck, Predict.",
    companias: [
      "Consulting Solutions & Associates",
      "OPEX-Borr Drilling",
      "Grupo R",
      "PEMEX Exploración y Producción",
      "Industrial Perforadora de Campeche"
    ],
    bio: "Autora de guías y publicaciones técnicas (CMP 2020, 2024). Diplomada por Schlumberger NExT; experiencia en optimización geomecánica en cuencas del sureste de México."
  },
  {
    id: 5,
    name: "Marian Gabriela Lara Ordaz",
    title: "Ing. de Petróleo",
    avatar: "/instructors/marian_lara.png",
    experiencia:
      "18+ años en caracterización dinámica de yacimientos en Venezuela, México y Perú; trabajo con equipos multidisciplinarios.",
    especializacion:
      "Ingeniería de yacimientos, modelos dinámicos, análisis de producción, herramientas Kappa, OFM, MBAL/PROSPER y tNavigator.",
    companias: [
      "ESPOIL Engineering Consultants",
      "Petroleum Rock and Fluids Services",
      "Pemex (Samaria-Luna, Bellota-Jujo, Abkatún-Pol-Chuc, ATG)",
      "PDVSA",
      "Petrozuata"
    ],
    bio: "Orienta planes de explotación para maximizar el factor de recuperación. Amplio dominio de suites de análisis de yacimientos y cursos avanzados (IFP, CMG, NexT)."
  },
  {
    id: 6,
    name: "Luis Horacio Cara Montenegro",
    title: "Ing. Geofísico / Intérprete Sísmico",
    avatar: "/instructors/luis_horacio_cara.png",
    experiencia:
      "20+ años en exploración y producción en México y Venezuela; interpretación estructural 3D (PSTM/PSDM), modelos de velocidad y calibración sísmica-pozo.",
    especializacion:
      "Mapas en profundidad, evaluación de recursos/reservas, identificación de prospectos, integración con geología/petrofísica/ingeniería.",
    companias: [
      "PDVSA",
      "Empresas y proyectos CNH (Rondas R01/R02)",
      "Diversas consultoras E&P"
    ],
    bio: "Participó en descubrimientos de gas (138.18 MMMpc, 2020) y en la interpretación de >5000 km² de sísmica para licitaciones CNH. Manejo de Petrel, Landmark, SeisWare, Skua/Paradigm, ZMAP, entre otras."
  },
  {
    id: 7,
    name: "Alejandro Monier Castillo",
    title: "Biólogo (Micropaleontólogo)",
    avatar: "/instructors/alejandro_monier.png",
    experiencia:
      ">15 años entre micropaleontología aplicada, descripción litológica, microfacies y soporte de perforación en tiempo real.",
    especializacion:
      "Micropaleontología y bioestratigrafía, monitoreo estratigráfico en sitio, análisis de ambientes sedimentarios y gestión de muestras.",
    companias: [
      "Servicio Geológico Mexicano (SGM)",
      "The Mudlogging Company México",
      "Coil Assessment Express (OAE)",
      "CEINPET-CUPET"
    ],
    bio: "Ha liderado equipos de micropaleontología en sitio y apoyado perforación onshore/offshore con interpretación estratigráfica y control de calidad de datos geológicos."
  },
  {
    id: 8,
    name: "Milton Sedeth Pedraza Cabrera",
    title: "Ing. en Geociencias",
    avatar: "/instructors/milton_pedraza.png",
    experiencia:
      "Especialista en registro continuo de hidrocarburos y monitoreo de parámetros de perforación en múltiples regiones (terrestres y marinas).",
    especializacion:
      "Mudlogging, cromatografía de gases (SRI/PeakSimple), interpretación de parámetros de perforación y LWD básico, hidráulica y evaluación de zonas de interés.",
    companias: ["Oil Assessment Express", "The Mudlogging Company México", "Schlumberger", "Baker Hughes"],
    bio: "Participó en servicios para PEMEX (Regiones Sur/Norte y Marina) y proyectos Ayatsil-Tekel/Litoral de Tabasco con clientes como Schlumberger y Baker Hughes."
  },
  {
    id: 9,
    name: "Álvaro Jesús Mireles Álvarez",
    title: "Ing. Geólogo",
    avatar: "/instructors/alvaro_mireles.png",
    experiencia:
      "Experiencia onshore/offshore en litoral de Tabasco, Campeche y Tamaulipas, así como aguas profundas del Golfo de México; pozos de exploración y desarrollo (p.ej., Quesqui, Ixachi).",
    especializacion:
      "Mudlogging, interpretación de registros y herramientas de fondo, cromatografía de gases, supervisión operativa y mantenimiento/calibración de equipos.",
    companias: ["Oil Assessment Express", "The Mudlogging Company México"],
    bio: "Ha sido Supervisor de Geociencias y Operaciones, Responsable de Mantenimiento/Soporte Técnico y Geólogo Senior, con enfoque en calidad de entregables y capacitación de equipos."
  },
  {
    id: 10,
    name: "Jorge Manuel Dionicio Rodríguez",
    title: "Ing. Petrolero (Onshore-Offshore)",
    avatar: "/instructors/jorge_dionicio.png",
    experiencia:
      "Experiencia como Data Engineer/Logger en registros de hidrocarburos en tiempo real, instalación de sensores/cabinas, descripción de muestras y elaboración de reportes.",
    especializacion:
      "Monitoreo de parámetros de perforación, cromatografía de gases, análisis XRF y laboratorio (núcleos, lámina delgada); instrucción en seguridad industrial.",
    companias: ["Oil Assessment Express", "PETRICORE", "PROHISEG", "Capacitación y Consultoría Profesional"],
    bio: "Combina operación de campo con labores de capacitación y consultoría en seguridad (auditorías, planes de emergencia, SASISOPA, DC-3)."
  },
  {
    id: 11,
    name: "Jorge Artemio López González",
    title: "Ing. Industrial / Especialista SSPA",
    avatar: "/instructors/jorge_artemio.png",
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
      "Universidad Juárez Autónoma de Tabasco",
      "Universidad Tecnológica de Campeche",
      "Proveedora de Seguridad Industrial del Golfo-Vallen"
    ],
    bio: "Capacitador externo registrado ante STPS (DC-5). Ha colaborado como auditor/supervisor de seguridad y como docente en UJAT/UNACAR, orientado a prevención, cumplimiento y mejora continua."
  }
];

// Alias para compatibilidad (import { instructors } ...)
export { instructorsData as instructors };
