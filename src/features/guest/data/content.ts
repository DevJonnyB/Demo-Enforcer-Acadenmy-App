export interface GuestTestimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
  rating?: number;
}

export interface GuestCertification {
  code: string;
  title: string;
  description: string;
  duration: string;
  format: 'Presencial' | 'Virtual' | 'Híbrido';
  compliance: string[];
}

export interface GuestService {
  title: string;
  summary: string;
  deliverables: string[];
}

export interface GuestCommunitySpace {
  name: string;
  description: string;
  cadence: string;
}

export interface GuestBlogPost {
  title: string;
  summary: string;
  publishedAt: string;
  category: string;
  readLength: string;
  slug: string;
}

export const guestTestimonials: GuestTestimonial[] = [
  {
    quote: 'Implementamos Enforcer Academy para nuestra cuadrilla offshore y logramos una auditoría sin hallazgos críticos por primera vez en tres años.',
    author: 'María Fernanda Ruiz',
    role: 'Gerente de HSE',
    company: 'Woodside México',
    rating: 5
  },
  {
    quote: 'El acompañamiento post-curso y los tableros de cumplimiento nos permiten anticipar vencimientos DC-3 y rotar personal sin riesgo.',
    author: 'Javier Álvarez',
    role: 'Coordinador de Capacitación Técnica',
    company: 'Grupo R',
    rating: 5
  },
  {
    quote: 'La ruta de certificación RIGPASS combinó simulador, realidad virtual y asesorías en vivo. El equipo quedó listo en menos de seis semanas.',
    author: 'Karla Mejía',
    role: 'Operational Excellence Lead',
    company: 'SLB',
    rating: 5
  },
  {
    quote: 'Gracias a la plataforma unificada podemos mostrar evidencia de competencias ante nuestros clientes internacionales en minutos.',
    author: 'Miguel Torres',
    role: 'Director Comercial',
    company: 'Oil Assessment Express',
    rating: 5
  }
];

export const guestCertifications: GuestCertification[] = [
  {
    code: 'EA-RIGPASS',
    title: 'RIGPASS IADC con extensión offshore',
    description: 'Programa intensivo con simulaciones de well control, respuesta a emergencias y protocolos de seguridad industrial.',
    duration: '24 horas',
    format: 'Híbrido',
    compliance: ['IADC', 'STPS DC-3', 'OSHA']
  },
  {
    code: 'EA-H2S',
    title: 'H2S Safety Awareness + Escape Pack',
    description: 'Entrenamiento en detección, equipos de protección y respuesta inmediata ante liberaciones de sulfhídrico.',
    duration: '16 horas',
    format: 'Presencial',
    compliance: ['API RP 49', 'IADC', 'STPS NOM-010']
  },
  {
    code: 'EA-WELL',
    title: 'Well Control Fundamentals (Supervisor Level)',
    description: 'Cobertura integral de BOP, kill sheets, shut-in procedures y reporteo en centros de control.',
    duration: '32 horas',
    format: 'Virtual',
    compliance: ['IADC WellSharp', 'NOM-020-STPS']
  },
  {
    code: 'EA-DC3',
    title: 'Gestión integral de evidencias DC-3/DC-4',
    description: 'Taller para áreas de RH y compliance que necesitan dominar expedientes y métricas de auditoría.',
    duration: '12 horas',
    format: 'Híbrido',
    compliance: ['STPS', 'CONOCER']
  }
];

export const guestServices: GuestService[] = [
  {
    title: 'Academia corporativa llave en mano',
    summary: 'Implementamos tu universidad técnica petrolera con catálogos personalizados y KPIs enlazados a tu ERP.',
    deliverables: [
      'Diagnóstico de brechas y matriz de competencias',
      'Dossier normativo STPS/CONOCER',
      'Operación académica, instructores y logística',
      'Dashboard ejecutivo y reportes automatizados'
    ]
  },
  {
    title: 'Planes de certificación express',
    summary: 'Rutas de alto impacto para cuadrillas que requieren recertificación acelerada sin sacrificar calidad.',
    deliverables: [
      'Calendario híbrido personalizado',
      'Simulaciones y evaluaciones proctorizadas',
      'Gestión centralizada de DC-3/DC-4',
      'Informe final de indicadores y ROI'
    ]
  },
  {
    title: 'Laboratorios especializados on-site',
    summary: 'Montamos experiencias inmersivas en tus instalaciones para prácticas de seguridad, geomecánica o mudlogging.',
    deliverables: [
      'Diseño instruccional basado en riesgos',
      'Tecnología inmersiva, visores y sensores',
      'Equipo de instructores senior',
      'Evidencias multimedia para auditorías'
    ]
  }
];

export const guestCommunitySpaces: GuestCommunitySpace[] = [
  {
    name: 'Foro técnico Enforcer',
    description: 'Canal privado de discusión y resolución de casos reales con profesionales de geociencias, perforación y seguridad.',
    cadence: 'Disponible 24/7'
  },
  {
    name: 'Mentorías ejecutivas',
    description: 'Sesiones grupales mensuales con directores técnicos invitados para revisar tendencias y decisiones clave.',
    cadence: 'Mensual'
  },
  {
    name: 'Hotline STPS/DC-3',
    description: 'Mesa de ayuda para recursos humanos y compliance con asesores que responden en menos de 24 horas.',
    cadence: 'Tiempo de respuesta < 24 h'
  }
];

export const guestBlogPosts: GuestBlogPost[] = [
  {
    title: 'Checklist definitivo para auditorías STPS en plataformas offshore',
    summary: 'Guía paso a paso con la documentación que necesitas preparar y cómo automatizar la evidencia con Enforcer Academy.',
    publishedAt: 'Octubre 2025',
    category: 'Compliance',
    readLength: '8 min',
    slug: 'checklist-auditorias-stps-offshore'
  },
  {
    title: 'Cómo reducir incidentes LTI con simulación inmersiva',
    summary: 'Tres casos prácticos donde el entrenamiento VR redujo desviaciones críticas en maniobras de izaje y well control.',
    publishedAt: 'Septiembre 2025',
    category: 'Seguridad Industrial',
    readLength: '6 min',
    slug: 'ltis-simulacion-inmersiva'
  },
  {
    title: 'Ruta de certificaciones petroleras 2026',
    summary: 'Mapeamos las credenciales más solicitadas por operadores y proveedores para consolidar tu plan de capacitación.',
    publishedAt: 'Agosto 2025',
    category: 'Talento',
    readLength: '9 min',
    slug: 'ruta-certificaciones-2026'
  }
];
