import { coursesData } from '../data/coursesData';

export type MockRow = Record<string, any>;

const now = () => new Date().toISOString();
const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
};
const daysFromNow = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

const makeUser = (
  id: string,
  email: string,
  rol: 'admin' | 'instructor' | 'student',
  fullName: string,
  extra: Partial<MockRow> = {}
): MockRow => ({
  id,
  email,
  rol,
  password: '123456',
  full_name: fullName,
  nombre: fullName,
  telefono: '55-5555-0000',
  apellido_paterno: fullName.split(' ')[1] ?? 'Pérez',
  apellido_materno: fullName.split(' ')[2] ?? 'López',
  is_active: true,
  is_verified: rol !== 'student',
  created_at: daysAgo(rol === 'admin' ? 180 : 60),
  updated_at: now(),
  last_sign_in_at: daysAgo(Math.floor(Math.random() * 10)),
  avatar_url: `https://i.pravatar.cc/150?u=${id}`,
  ...extra,
});

const initialUsers: MockRow[] = [
  makeUser('user-admin', 'admin@enforcer.academy', 'admin', 'Ana Mendoza'),
  makeUser('user-instructor-1', 'instructor1@enforcer.academy', 'instructor', 'Carlos López', {
    telefono: '55-1111-2222',
  }),
  makeUser('user-instructor-2', 'instructor2@enforcer.academy', 'instructor', 'María Rodríguez', {
    telefono: '55-3333-4444',
  }),
  makeUser('user-student-1', 'estudiante1@enforcer.academy', 'student', 'Jorge Martínez'),
  makeUser('user-student-2', 'estudiante2@enforcer.academy', 'student', 'Laura Hernández'),
];

const initialProfiles: MockRow[] = initialUsers.map((user) => ({
  id: `perfil-${user.id}`,
  user_id: user.id,
  nombre: user.full_name,
  telefono: user.telefono,
  empresa: 'Enforcer Academy',
  experiencia_anos: 3,
  area_especializacion: user.rol === 'instructor' ? 'Seguridad Industrial' : 'Operaciones',
  biografia:
    user.rol === 'instructor'
      ? 'Instructor certificado con experiencia en la industria petrolera.'
      : 'Profesional en formación dentro de programas de seguridad industrial.',
  avatar_url: user.avatar_url,
  onboarding_completed: true,
  created_at: user.created_at,
  updated_at: user.updated_at,
}));

const initialInstructors: MockRow[] = initialUsers
  .filter((user) => user.rol === 'instructor')
  .map((user, index) => ({
    id: `instr-${index + 1}`,
    user_id: user.id,
    nombre: user.full_name,
    experiencia: `${5 + index * 3} años en campo petrolero`,
    credenciales: 'EC0217, EC0301',
    especialidades: ['Seguridad', 'Operaciones'],
    created_at: user.created_at,
    updated_at: user.updated_at,
  }));

const initialAlumnos: MockRow[] = initialUsers
  .filter((user) => user.rol === 'student')
  .map((user, index) => ({
    id: `alumno-${index + 1}`,
    user_id: user.id,
    display_name: user.full_name,
    email: user.email,
    created_at: user.created_at,
  }));

const initialEnrollments: MockRow[] = [
  {
    id: 'enroll-1',
    user_id: 'user-student-1',
    course_id: 'course-101',
    progreso: 75,
    status: 'enrolled',
    enrolled_at: daysAgo(20),
  },
  {
    id: 'enroll-2',
    user_id: 'user-student-2',
    course_id: 'course-102',
    progreso: 40,
    status: 'enrolled',
    enrolled_at: daysAgo(15),
  },
];

const mongoCourses: MockRow[] = coursesData.slice(0, 50).map((course) => ({
  id: `course-${course.id}`,
  titulo: course.title,
  categoria: course.category,
  descripcion: course.description,
  objetivos: (course.objectives ?? []).join('\n') || null,
  entregables: (course.deliverables ?? []).join('\n') || null,
  imagen_url: course.image,
  video_url: course.videoUrl ?? null,
  precio: typeof course.price === 'string' ? Number(course.price.replace(/[^0-9.]/g, '')) : (course.price ?? 0),
  instructor_id: initialInstructors[course.instructorId % initialInstructors.length]?.id ?? initialInstructors[0]?.id,
  created_at: daysAgo(30 + (course.id % 60)),
  updated_at: daysAgo(course.id % 10),
  duracion: course.duration,
  nivel: course.level,
  publicado: course.published ?? true,
  calificacion_promedio: course.rating,
  enrollments: [{ count: course.students }],
  course_modules: (course.curriculum ?? []).map((module, idx) => ({
    id: `module-${course.id}-${idx}`,
    title: module.module,
    order_index: idx,
    course_lessons: (module.lessons ?? []).map((lesson, lessonIdx) => ({
      id: `lesson-${course.id}-${idx}-${lessonIdx}`,
      title: lesson.title,
      order_index: lessonIdx,
      duration_minutes: lesson.duration ? Number(lesson.duration.replace(/[^0-9]/g, '')) : 20,
      content_type: lesson.hasSimulation ? 'assignment' : 'video',
    })),
  })),
}));

const initialCourseStats: MockRow[] = mongoCourses.map((course) => ({
  course_id: course.id,
  titulo: course.titulo,
  inscritos: course.enrollments?.[0]?.count ?? 0,
  completados: Math.max(0, Math.round((course.enrollments?.[0]?.count ?? 0) * 0.6)),
  rating_promedio: course.calificacion_promedio ?? 4.8,
  ingresos_mxn: (course.enrollments?.[0]?.count ?? 0) * (course.precio ?? 0),
}));

const initialCourseSessions: MockRow[] = [
  {
    id: 'session-1',
  course_id: mongoCourses[0]?.id ?? 'course-101',
    instructor_id: initialInstructors[0]?.id ?? 'instr-1',
    fecha_inicio: daysFromNow(7),
    fecha_fin: daysFromNow(10),
    status: 'scheduled',
    capacidad: 20,
    inscritos: 8,
  },
  {
    id: 'session-2',
  course_id: mongoCourses[1]?.id ?? 'course-102',
    instructor_id: initialInstructors[1]?.id ?? 'instr-2',
    fecha_inicio: daysFromNow(15),
    fecha_fin: daysFromNow(20),
    status: 'scheduled',
    capacidad: 25,
    inscritos: 12,
  },
];

const initialCourseMaterials: MockRow[] = [
  {
    id: 'material-1',
  course_id: mongoCourses[0]?.id ?? 'course-101',
    titulo: 'Manual de Seguridad',
    descripcion: 'Documento PDF con lineamientos oficiales.',
    tipo: 'pdf',
    archivo_url: 'https://enforcerbckt.s3.us-east-2.amazonaws.com/materials/manual-seguridad.pdf',
    enlace_externo: null,
    contenido_html: null,
    tamaño_bytes: 2_048_000,
    orden: 0,
    publicado: true,
    descargas: 42,
    created_at: daysAgo(12),
    updated_at: daysAgo(3),
    created_by: initialInstructors[0]?.user_id ?? 'user-instructor-1',
  },
];

const initialQuizzes: MockRow[] = [
  {
    id: 'quiz-1',
  course_id: mongoCourses[0]?.id ?? 'course-101',
    titulo: 'Evaluación Inicial',
    descripcion: 'Quiz para evaluar conocimientos previos.',
    duracion_minutos: 20,
    intentos_permitidos: 3,
    aprobado_minimo: 80,
    publicado: true,
    created_at: daysAgo(14),
    updated_at: daysAgo(7),
  },
];

const initialQuizQuestions: MockRow[] = [
  {
    id: 'question-1',
    quiz_id: 'quiz-1',
    tipo: 'single',
    pregunta: '¿Cuál es el equipo esencial para trabajos en altura?',
    orden: 0,
  },
  {
    id: 'question-2',
    quiz_id: 'quiz-1',
    tipo: 'single',
    pregunta: '¿Cada cuándo debe inspeccionarse el arnés de seguridad?',
    orden: 1,
  },
];

const initialQuestionOptions: MockRow[] = [
  {
    id: 'option-1',
    question_id: 'question-1',
    texto: 'Arnés de cuerpo completo',
    es_correcta: true,
    orden: 0,
  },
  {
    id: 'option-2',
    question_id: 'question-1',
    texto: 'Casco de construcción',
    es_correcta: false,
    orden: 1,
  },
  {
    id: 'option-3',
    question_id: 'question-2',
    texto: 'Antes de cada uso',
    es_correcta: true,
    orden: 0,
  },
];

const initialQuizAttempts: MockRow[] = [
  {
    id: 'attempt-1',
    quiz_id: 'quiz-1',
    user_id: 'user-student-1',
    calificacion: 85,
    intentos: 1,
    aprobado: true,
    created_at: daysAgo(5),
  },
];

const initialQuizAnswers: MockRow[] = [
  {
    id: 'answer-1',
    attempt_id: 'attempt-1',
    question_id: 'question-1',
    option_id: 'option-1',
    correcta: true,
  },
  {
    id: 'answer-2',
    attempt_id: 'attempt-1',
    question_id: 'question-2',
    option_id: 'option-3',
    correcta: true,
  },
];

const initialForumPosts: MockRow[] = [
  {
    id: 'forum-1',
  course_id: mongoCourses[0]?.id ?? 'course-101',
    content: '¿Qué tipo de línea de vida recomiendan para estructuras temporales?',
    author_id: 'user-student-1',
    author_name: 'Jorge Martínez',
    created_at: daysAgo(2),
    replies: 3,
  },
];

const initialCertificates: MockRow[] = [
  {
    id: 'cert-1',
    folio: 'DC3-2025-0001',
    tipo: 'DC3',
    status: 'vigente',
    student_id: 'user-student-1',
    student_name: 'Jorge Martínez',
  course_id: mongoCourses[0]?.id ?? 'course-101',
  course_name: mongoCourses[0]?.titulo ?? 'Curso de Seguridad en Alturas',
    course_duration: '40 horas',
    instructor_id: initialInstructors[0]?.id ?? 'instr-1',
    instructor_name: initialInstructors[0]?.nombre ?? 'Carlos López',
    company_id: 'company-1',
    company_name: 'Pemex Exploración',
    company_rfc: 'PEM890123ABC',
    issued_at: daysAgo(40),
    start_date: daysAgo(45),
    end_date: daysAgo(40),
    expires_at: daysFromNow(320),
    pdf_url: '/certificates/dc3-2025-0001.pdf',
    qr_code_url: '/certificates/dc3-2025-0001.png',
    created_at: daysAgo(40),
    updated_at: daysAgo(10),
    stps_registered: true,
    stps_folio: 'STPS-2025-001',
    conocer_registered: false,
    conocer_folio: null,
    grade: 92,
    passed: true,
  },
];

const initialCertificatesDc3: MockRow[] = initialCertificates.map((cert) => ({
  ...cert,
  issue_date: cert.issued_at,
  folio_dc3: cert.folio,
}));

const initialPaymentSurveys: MockRow[] = [
  {
    id: 'survey-1',
  course_id: mongoCourses[0]?.id ?? 'course-101',
    user_id: 'user-student-1',
    score: 4.6,
    comments: 'Excelente experiencia y materiales muy completos.',
    created_at: daysAgo(5),
  },
];

const initialPaymentSurveyStats: MockRow[] = [
  {
  course_id: mongoCourses[0]?.id ?? 'course-101',
  titulo: mongoCourses[0]?.titulo ?? 'Curso de Seguridad en Alturas',
    promedio_satisfaccion: 4.6,
    respuestas: 12,
  },
  {
  course_id: mongoCourses[1]?.id ?? 'course-102',
  titulo: mongoCourses[1]?.titulo ?? 'Curso de Espacios Confinados',
    promedio_satisfaccion: 4.4,
    respuestas: 9,
  },
];

const initialCourseOffers: MockRow[] = [
  {
    id: 'offer-1',
    instructor_id: initialInstructors[0]?.id ?? 'instr-1',
  course_id: mongoCourses[0]?.id ?? 'course-101',
    status: 'published',
  precio: mongoCourses[0]?.precio ?? 1200,
    created_at: daysAgo(12),
    updated_at: daysAgo(5),
  },
];

const initialTables: Record<string, MockRow[]> = {
  users: initialUsers,
  perfiles: initialProfiles,
  instructores: initialInstructors,
  alumnos: initialAlumnos,
  enrollments: initialEnrollments,
  courses: mongoCourses,
  course_stats: initialCourseStats,
  course_sessions: initialCourseSessions,
  course_materials: initialCourseMaterials,
  course_quizzes: initialQuizzes,
  quiz_questions: initialQuizQuestions,
  question_options: initialQuestionOptions,
  quiz_attempts: initialQuizAttempts,
  quiz_answers: initialQuizAnswers,
  forum_posts: initialForumPosts,
  certificates: initialCertificates,
  certificates_dc3: initialCertificatesDc3,
  'dc3-certificates': initialCertificatesDc3,
  payment_surveys: initialPaymentSurveys,
  v_payment_surveys_course_stats: initialPaymentSurveyStats,
  course_offers: initialCourseOffers,
  contact_forms: [],
  payments: [],
  audit_logs: [],
};

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

export const initialTablesSnapshot = clone(initialTables);

let tables: Record<string, MockRow[]> = clone(initialTables);

export const mockDb = {
  getTable(name: string): MockRow[] {
    if (!tables[name]) {
      tables[name] = [];
    }
    return tables[name];
  },
  setTable(name: string, rows: MockRow[]) {
    tables[name] = rows;
  },
  insert(name: string, row: MockRow) {
    const table = this.getTable(name);
    table.push(row);
  },
  deleteWhere(name: string, predicate: (row: MockRow) => boolean) {
    const table = this.getTable(name);
    const remaining = table.filter((row) => !predicate(row));
    tables[name] = remaining;
  },
  updateWhere(name: string, predicate: (row: MockRow) => boolean, updater: (row: MockRow) => void) {
    const table = this.getTable(name);
    table.forEach((row) => {
      if (predicate(row)) {
        updater(row);
      }
    });
  },
  clone,
  reset() {
    tables = clone(initialTables);
  },
};

export const generateId = (prefix = 'id'): string => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;