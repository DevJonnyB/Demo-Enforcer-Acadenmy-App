// src/data/coursesData.ts

export interface Course {
  id: number;
  title: string;
  instructorId: number;
  mongoId?: string;
  mongoInstructorId?: string | null;
  image: string;
  rating: number;
  students: number;
  duration: string;
  level: "Básico" | "Intermedio" | "Avanzado";
  category: string;
  price: string;
  originalPrice?: string;
  badge?: string;
  description: string;
  tags: string[];
  hasSimulation?: boolean;
  points?: number;
  objectives?: string[];
  requirements?: string[];
  benefits?: string[];
  deliverables?: string[];
  videoUrl?: string;
  curriculum?: {
    module: string;
    lessons: {
      title: string;
      duration: string;
      completed: boolean;
      hasSimulation?: boolean;
    }[];
  }[];
  published?: boolean;
  status?: 'activo' | 'pausado' | 'finalizado';
  updatedAt?: string;
  // 📚 Nuevos campos para contenido
  materials?: Array<{
    id: string;
    titulo: string;
    tipo: 'pdf' | 'video' | 'articulo' | 'enlace' | 'archivo';
    url?: string;
  }>;
  quizzes?: Array<{
    id: string;
    titulo: string;
    preguntas_count: number;
    publicado: boolean;
  }>;
  content_sections?: Array<{
    title: string;
    content: string;
    order: number;
  }>;
}

export const coursesData: Course[] = [
  // 📌 Geología y Geoquímica
  {
    id: 1,
    title: "Geología del Petróleo",
    instructorId: 1,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Geolog%C3%ADa+del+petr%C3%B3leo.png",
    rating: 4.9,
    students: 3200,
    duration: "60 horas",
    level: "Intermedio",
    category: "Geología y Geoquímica",
    price: "$3,499",
    description: "Fundamentos completos de geología aplicada a la exploración y producción petrolera.",
    tags: ["Geología", "Exploración", "Reservorios"]
  },
  {
    id: 2,
    title: "Geoquímica de Rocas Sedimentarias",
    instructorId: 2,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Geoqu%C3%ADmica+de+rocas+sedimentarias.png",
    rating: 4.8,
    students: 1800,
    duration: "45 horas",
    level: "Avanzado",
    category: "Geología y Geoquímica",
    price: "$2,899",
    description: "Análisis geoquímico de rocas generadoras y almacenadoras de hidrocarburos.",
    tags: ["Geoquímica", "TOC", "Pirólisis"]
  },
  {
    id: 3,
    title: "Geoquímica del Petróleo: Detección, Análisis y Control de Gases en Perforación",
    instructorId: 2,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Geoqu%C3%ADmica+del+petr%C3%B3leo%2C+detecci%C3%B3n%2C+an%C3%A1lisis+y+control+de+gases+en+perforaci%C3%B3n.png",
    rating: 4.7,
    students: 1600,
    duration: "40 horas",
    level: "Intermedio",
    category: "Geología y Geoquímica",
    price: "$2,799",
    description: "Técnicas modernas para detección y control de gases durante perforación.",
    tags: ["Geoquímica", "Perforación", "Gases"]
  },
  {
    id: 4,
    title: "Petrología Sedimentaria Integrada y su Contexto Geodinámico Global",
    instructorId: 6,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Petrolog%C3%ADa+sedimentaria+integrada+y+su+contexto+geodin%C3%A1mico+global.png",
    rating: 4.9,
    students: 1400,
    duration: "50 horas",
    level: "Avanzado",
    category: "Geología y Geoquímica",
    price: "$3,299",
    description: "Integración de sedimentología y geoquímica en contextos globales.",
    tags: ["Sedimentología", "Geodinámica", "Rocas"]
  },

  // 📌 Registros y Petrofísica
  {
    id: 5,
    title: "Registros Geofísicos de Pozos",
    instructorId: 3,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Registros+geof%C3%ADsicos+de+pozos.png",
    rating: 4.9,
    students: 2900,
    duration: "55 horas",
    level: "Intermedio",
    category: "Registros y Petrofísica",
    price: "$3,199",
    description: "Interpretación de registros para caracterización de yacimientos.",
    tags: ["Registros", "Petrofísica", "Geofísica"]
  },
  {
    id: 6,
    title: "Interpretación Petrofísica de Registros Geofísicos de Pozos",
    instructorId: 3,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Interpretaci%C3%B3n+petrof%C3%ADsica+de+registros+geof%C3%ADsicos+de+pozos.png",
    rating: 4.8,
    students: 2100,
    duration: "48 horas",
    level: "Avanzado",
    category: "Registros y Petrofísica",
    price: "$3,299",
    description: "Técnicas avanzadas de interpretación de registros para yacimientos.",
    tags: ["Petrofísica", "Registros", "Análisis"]
  },
  {
    id: 7,
    title: "Caracterización Petrofísica de Yacimientos",
    instructorId: 5,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Caracterizaci%C3%B3n+petrof%C3%ADsica+de+yacimientos.png",
    rating: 4.8,
    students: 1876,
    duration: "58 horas",
    level: "Avanzado",
    category: "Registros y Petrofísica",
    price: "$3,599",
    description: "Metodologías avanzadas de caracterización de yacimientos.",
    tags: ["Caracterización", "Modelado", "Reservorios"]
  },
  {
    id: 8,
    title: "Modelo de Petrofasies",
    instructorId: 1,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Modelo+de+petrofasies.png",
    rating: 4.7,
    students: 1200,
    duration: "40 horas",
    level: "Avanzado",
    category: "Registros y Petrofísica",
    price: "$2,799",
    description: "Construcción y aplicación de modelos de petrofacies.",
    tags: ["Petrofacies", "Modelado", "Reservorios"]
  },
  {
    id: 9,
    title: "Parametrización de Modelos Petrofísicos Multiminerales",
    instructorId: 1,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Parametrizaci%C3%B3n+de+modelos+petrof%C3%ADsicos+multiminerales.png",
    rating: 4.7,
    students: 1100,
    duration: "42 horas",
    level: "Avanzado",
    category: "Registros y Petrofísica",
    price: "$2,999",
    description: "Aplicación de modelos multiminerales en yacimientos.",
    tags: ["Petrofísica", "Modelos", "Minerales"]
  },

  // 📌 Micropaleontología y Bioestratigrafía
  {
    id: 10,
    title: "Introducción y Fundamentos a la Micropaleontología",
    instructorId: 10,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Introducci%C3%B3n+y+fundamentos+a+la+micropaleontolog%C3%ADa.png",
    rating: 4.6,
    students: 1300,
    duration: "40 horas",
    level: "Básico",
    category: "Micropaleontología y Bioestratigrafía",
    price: "$2,499",
    description: "Fundamentos de micropaleontología aplicada a la industria.",
    tags: ["Micropaleontología", "Fósiles", "Exploración"]
  },
  {
    id: 11,
    title: "Bioestratigrafía: Su Aporte en la Industria Petrolera",
    instructorId: 10,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Bioestratigraf%C3%ADa_+su+aporte+en+la+industria+petrolera.png",
    rating: 4.8,
    students: 1456,
    duration: "48 horas",
    level: "Intermedio",
    category: "Micropaleontología y Bioestratigrafía",
    price: "$2,799",
    description: "Aplicación de la bioestratigrafía en exploración de campos.",
    tags: ["Bioestratigrafía", "Correlación", "Zonación"]
  },
  {
    id: 12,
    title: "Microfósiles del Cretácico",
    instructorId: 7,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Microf%C3%B3siles+del+Cret%C3%A1cico.png",
    rating: 4.7,
    students: 789,
    duration: "42 horas",
    level: "Avanzado",
    category: "Micropaleontología y Bioestratigrafía",
    price: "$2,699",
    description: "Estudio de microfósiles cretácicos y su importancia.",
    tags: ["Microfósiles", "Cretácico", "Perforación"]
  },

  // 📌 Estratigrafía y Modelado
  {
    id: 13,
    title: "Estratigrafía y Sedimentología en la Industria Petrolera",
    instructorId: 6,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Estratigraf%C3%ADa+y+sedimentolog%C3%ADa+en+la+industria+petrolera.png",
    rating: 4.8,
    students: 1000,
    duration: "50 horas",
    level: "Intermedio",
    category: "Estratigrafía y Modelado",
    price: "$2,899",
    description: "Fundamentos de estratigrafía y sedimentología aplicados.",
    tags: ["Estratigrafía", "Sedimentología", "Exploración"]
  },
  {
    id: 14,
    title: "Geomodelado o Caracterización Estática en Arenas del Terciario",
    instructorId: 2,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Geomodelado+o+caracterizaci%C3%B3n+est%C3%A1tica+en+arenas+del+Terciario.png",
    rating: 4.7,
    students: 1200,
    duration: "48 horas",
    level: "Avanzado",
    category: "Estratigrafía y Modelado",
    price: "$3,099",
    description: "Modelado estático aplicado a arenas terciarias.",
    tags: ["Geomodelado", "Reservorios", "Terciario"]
  },
  {
    id: 15,
    title: "Shale Gas en Cuencas Mexicanas y Análogas",
    instructorId: 6,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Shale+Gas+en+cuencas+mexicanas+y+an%C3%A1logas.png",
    rating: 4.7,
    students: 1000,
    duration: "46 horas",
    level: "Intermedio",
    category: "Estratigrafía y Modelado",
    price: "$3,199",
    description: "Exploración y análisis de shale gas en cuencas mexicanas.",
    tags: ["Shale Gas", "Exploración", "Reservorios"]
  },
  {
    id: 16,
    title: "Análisis de Sistemas Depositacionales mediante Icnofacies",
    instructorId: 6,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/An%C3%A1lisis+de+sistemas+depositacionales+mediante+icnofacies.png",
    rating: 4.8,
    students: 900,
    duration: "44 horas",
    level: "Avanzado",
    category: "Estratigrafía y Modelado",
    price: "$2,799",
    description: "Interpretación de sistemas depositacionales con icnofacies.",
    tags: ["Icnofacies", "Sistemas", "Estratigrafía"]
  },
  {
    id: 17,
    title: "Modelos Diagenéticos en Carbonatos y Terrígenos",
    instructorId: 1,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Modelos+diagen%C3%A9ticos+en+carbonatos+y+terr%C3%ADgenos.png",
    rating: 4.7,
    students: 1100,
    duration: "42 horas",
    level: "Avanzado",
    category: "Estratigrafía y Modelado",
    price: "$2,899",
    description: "Procesos diagenéticos en ambientes carbonatados y terrígenos.",
    tags: ["Diagenesis", "Carbonatos", "Terrígenos"]
  },
  {
    id: 18,
    title: "Modelos de Distribución Capilar en Carbonatos y Terrígenos",
    instructorId: 1,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Modelos+de+distribuci%C3%B3n+capilar+en+carbonatos+y+terr%C3%ADgenos.png",
    rating: 4.7,
    students: 950,
    duration: "40 horas",
    level: "Avanzado",
    category: "Estratigrafía y Modelado",
    price: "$2,799",
    description: "Distribución capilar aplicada en carbonatos y terrígenos.",
    tags: ["Capilaridad", "Modelos", "Reservorios"]
  },
  {
    id: 19,
    title: "Inversión Sísmica de Pozos",
    instructorId: 7,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Inversi%C3%B3n+s%C3%ADsmica+de+pozos.png",
    rating: 4.8,
    students: 1050,
    duration: "45 horas",
    level: "Avanzado",
    category: "Estratigrafía y Modelado",
    price: "$3,099",
    description: "Aplicación de inversión sísmica en pozos.",
    tags: ["Sísmica", "AVO", "Interpretación"]
  },
  {
    id: 20,
    title: "Análisis de Secuencialidad Diagenética",
    instructorId: 6,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/An%C3%A1lisis+de+secuencialidad+diagen%C3%A9tica.png",
    rating: 4.7,
    students: 980,
    duration: "42 horas",
    level: "Avanzado",
    category: "Estratigrafía y Modelado",
    price: "$2,899",
    description: "Secuencialidad diagenética en diferentes ambientes.",
    tags: ["Diagenesis", "Estratigrafía", "Reservorios"]
  },

  // 📌 Perforación y Operaciones
  {
    id: 21,
    title: "Cromatografía de Gases",
    instructorId: 4,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Cromatograf%C3%ADa+de+gases.png",
    rating: 4.7,
    students: 1234,
    duration: "35 horas",
    level: "Avanzado",
    category: "Perforación y Operaciones",
    price: "$2,599",
    description: "Técnicas avanzadas de cromatografía para hidrocarburos.",
    tags: ["Cromatografía", "Laboratorio", "Análisis"]
  },
  {
    id: 22,
    title: "Registro de Hidrocarburos y Control Geológico (Nivel I)",
    instructorId: 3,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Registro+de+hidrocarburos+y+control+geol%C3%B3gico+(Nivel+I).png",
    rating: 4.6,
    students: 1100,
    duration: "40 horas",
    level: "Intermedio",
    category: "Perforación y Operaciones",
    price: "$2,799",
    description: "Control geológico y registros de hidrocarburos básicos.",
    tags: ["Registro", "Geología", "Control de Pozo"]
  },
  {
    id: 23,
    title: "Metodologías para el Control Geológico (Nivel II)",
    instructorId: 3,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Metodolog%C3%ADas+para+el+control+geol%C3%B3gico+(Nivel+II).png",
    rating: 4.7,
    students: 980,
    duration: "42 horas",
    level: "Avanzado",
    category: "Perforación y Operaciones",
    price: "$2,899",
    description: "Control geológico avanzado en operaciones de perforación.",
    tags: ["Geología", "Control", "Perforación"]
  },
  {
    id: 24,
    title: "Metodología para el Diseño de Sartas de Perforación",
    instructorId: 8,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Metodolog%C3%ADa+para+el+dise%C3%B1o+de+sartas+de+perforaci%C3%B3n.png",
    rating: 4.7,
    students: 1250,
    duration: "44 horas",
    level: "Avanzado",
    category: "Perforación y Operaciones",
    price: "$2,999",
    description: "Diseño de sartas aplicadas a perforación de pozos.",
    tags: ["Perforación", "Diseño", "Sartas"]
  },
  {
    id: 25,
    title: "Hidráulica del Fluido de Perforación",
    instructorId: 8,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Hidr%C3%A1ulica+del+fluido+de+perforaci%C3%B3n.png",
    rating: 4.8,
    students: 1987,
    duration: "48 horas",
    level: "Intermedio",
    category: "Perforación y Operaciones",
    price: "$2,999",
    description: "Principios y aplicaciones de hidráulica en fluidos.",
    tags: ["Hidráulica", "Fluidos", "Perforación"]
  },
  {
    id: 26,
    title: "Cementaciones Operativas",
    instructorId: 8,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Cementaciones+operativas.png",
    rating: 4.6,
    students: 1150,
    duration: "40 horas",
    level: "Intermedio",
    category: "Perforación y Operaciones",
    price: "$2,799",
    description: "Métodos prácticos para cementación de pozos.",
    tags: ["Cementación", "Operaciones", "Pozos"]
  },
  {
    id: 27,
    title: "Geomecánica Operativa y Fundamentos de Geomecánica Aplicada",
    instructorId: 9,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Geomec%C3%A1nica+operativa+y+fundamentos+de+geomec%C3%A1nica+aplicada.png",
    rating: 4.7,
    students: 1200,
    duration: "46 horas",
    level: "Intermedio",
    category: "Perforación y Operaciones",
    price: "$3,099",
    description: "Aplicación de geomecánica en operaciones de perforación.",
    tags: ["Geomecánica", "Pozos", "Operaciones"]
  },
  {
    id: 28,
    title: "Equipos y Herramientas de Perforación",
    instructorId: 8,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Equipos+y+herramientas+de+perforaci%C3%B3n.png",
    rating: 4.7,
    students: 1400,
    duration: "42 horas",
    level: "Intermedio",
    category: "Perforación y Operaciones",
    price: "$2,899",
    description: "Uso y mantenimiento de equipos de perforación.",
    tags: ["Perforación", "Herramientas", "Equipos"]
  },
  {
    id: 29,
    title: "Matemáticas para Operaciones de Perforación de Pozos",
    instructorId: 4,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Matem%C3%A1ticas+para+operaciones+de+perforaci%C3%B3n+de+pozos.png",
    rating: 4.6,
    students: 1000,
    duration: "38 horas",
    level: "Básico",
    category: "Perforación y Operaciones",
    price: "$2,499",
    description: "Fundamentos matemáticos aplicados a perforación de pozos.",
    tags: ["Matemáticas", "Perforación", "Cálculos"]
  },
  {
    id: 30,
    title: "Cabezales y Preventores de Pozo",
    instructorId: 11,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Cabezales+y+preventores+de+pozo.png",
    rating: 4.8,
    students: 1876,
    duration: "42 horas",
    level: "Intermedio",
    category: "Perforación y Operaciones",
    price: "$2,799",
    description: "Sistemas de control de pozo (BOP y cabezales).",
    tags: ["BOP", "Control", "Seguridad"]
  },
  {
    id: 31,
    title: "Viajes de Tubería de Perforación",
    instructorId: 11,
    image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Viajes+de+tuber%C3%ADa+de+perforaci%C3%B3n.png",
    rating: 4.6,
    students: 950,
    duration: "36 horas",
    level: "Intermedio",
    category: "Perforación y Operaciones",
    price: "$2,499",
    description: "Procedimientos de viajes de tubería en perforación.",
    tags: ["Perforación", "Tubería", "Pozos"]
  }
];

export const categories = [
  "Geología y Geoquímica",
  "Registros y Petrofísica",
  "Micropaleontología y Bioestratigrafía",
  "Estratigrafía y Modelado",
  "Perforación y Operaciones"
];
