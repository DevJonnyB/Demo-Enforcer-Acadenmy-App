import mongoose from 'mongoose';
import argon2 from 'argon2';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Obtener __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
const envPath = path.join(__dirname, '../.env');
console.log('📁 Buscando .env en:', envPath);
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('❌ Error cargando .env:', result.error);
  process.exit(1);
}

console.log('✅ .env cargado correctamente');

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('❌ Error: MONGO_URI no está definido en el archivo .env');
  console.log('Variables disponibles:', Object.keys(process.env).filter(k => k.includes('MONGO')));
  process.exit(1);
}

console.log('🔗 Usando MongoDB URI:', MONGO_URI.substring(0, 30) + '...');

// Schemas simplificados
const userSchema = new mongoose.Schema({
  nombre: String,
  apellido: String,
  email: { type: String, unique: true },
  password_hash: String,
  rol: { type: String, enum: ['admin', 'instructor', 'alumno'], default: 'alumno' },
  activo: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const instructorSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  especialidad: String,
  biografia: String,
  cursos_impartidos: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const courseSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  descripcion: String,
  categoria: String,
  nivel: { type: String, enum: ['Principiante', 'Intermedio', 'Avanzado'], default: 'Principiante' },
  modalidad: { type: String, enum: ['Online', 'Presencial', 'Híbrido'], default: 'Online' },
  duracion: String,
  precio: Number,
  imagen_url: String,
  video_url: String,
  instructor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  etiquetas: [String],
  objetivos: [String],
  requisitos: [String],
  beneficios: [String],
  publicado: { type: Boolean, default: false },
  contenido_modulos: [{ type: mongoose.Schema.Types.Mixed }],
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema, 'users');
const Instructor = mongoose.model('Instructor', instructorSchema, 'instructores');
const Course = mongoose.model('Course', courseSchema, 'courses');

// Datos de instructores con sus cursos
const instructorsData = [
  {
    user: {
      nombre: 'Milton Sedeth',
      apellido: 'Pedraza Cabrera',
      email: 'instructor1@example.com',
      password: '123456',
      rol: 'instructor'
    },
    instructor: {
      especialidad: 'Geología y Caracterización de Yacimientos',
      biografia: 'Experto en geomodelado y caracterización estática de yacimientos petroleros con más de 15 años de experiencia en la industria.'
    },
    courses: [
      {
        titulo: 'Metodología para el Diseño de Sartas de Perforación',
        descripcion: 'Aprende las mejores prácticas y metodologías para diseñar sartas de perforación eficientes y seguras en operaciones petroleras.',
        categoria: 'Ingeniería de Perforación',
        nivel: 'Avanzado',
        modalidad: 'Online',
        duracion: '44 horas',
        precio: 2999,
        imagen_url: 'https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/diseno_sartas.jpg',
        etiquetas: ['Perforación', 'Diseño', 'Ingeniería', 'Sartas'],
        objetivos: [
          'Diseñar sartas de perforación optimizadas',
          'Calcular cargas y esfuerzos en la sarta',
          'Seleccionar componentes adecuados',
          'Analizar factores de seguridad'
        ],
        requisitos: [
          'Conocimientos básicos de ingeniería de perforación',
          'Fundamentos de mecánica de materiales',
          'Experiencia en operaciones petroleras'
        ],
        beneficios: [
          'Certificado de finalización',
          'Material descargable',
          'Casos prácticos reales',
          'Acceso de por vida'
        ]
      },
      {
        titulo: 'Cementaciones Operativas',
        descripcion: 'Domina las técnicas y procedimientos de cementación en pozos petroleros, incluyendo diseño, ejecución y evaluación de trabajos de cementación.',
        categoria: 'Completación de Pozos',
        nivel: 'Intermedio',
        modalidad: 'Online',
        duracion: '40 horas',
        precio: 2799,
        imagen_url: 'https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/cementaciones.jpg',
        etiquetas: ['Cementación', 'Completación', 'Pozos', 'Operaciones'],
        objetivos: [
          'Diseñar programas de cementación',
          'Calcular volúmenes y densidades de lechadas',
          'Evaluar trabajos de cementación',
          'Resolver problemas operativos'
        ],
        requisitos: [
          'Conocimientos de completación de pozos',
          'Fundamentos de fluidos de perforación',
          'Experiencia en campo petrolero'
        ],
        beneficios: [
          'Certificado profesional',
          'Simuladores de cementación',
          'Casos de estudio reales',
          'Soporte técnico'
        ]
      }
    ]
  },
  {
    user: {
      nombre: 'Viridiana Yamileth',
      apellido: 'Parra Hernández',
      email: 'instructor2@example.com',
      password: '123456',
      rol: 'instructor'
    },
    instructor: {
      especialidad: 'Química Analítica y Cromatografía',
      biografia: 'Especialista en técnicas cromatográficas aplicadas a la industria petrolera con certificaciones internacionales.'
    },
    courses: [
      {
        titulo: 'Cromatografía de Gases',
        descripcion: 'Curso completo sobre técnicas de cromatografía de gases aplicadas al análisis de hidrocarburos y productos petroleros.',
        categoria: 'Química Petrolera',
        nivel: 'Intermedio',
        modalidad: 'Online',
        duracion: '35 horas',
        precio: 2599,
        imagen_url: 'https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/cromatografia_gases.jpg',
        etiquetas: ['Cromatografía', 'Análisis', 'Química', 'Laboratorio'],
        objetivos: [
          'Operar equipos de cromatografía de gases',
          'Interpretar cromatogramas',
          'Identificar compuestos',
          'Realizar análisis cuantitativos'
        ],
        requisitos: [
          'Fundamentos de química orgánica',
          'Conocimientos básicos de laboratorio',
          'Experiencia en análisis instrumental'
        ],
        beneficios: [
          'Certificado de especialización',
          'Prácticas virtuales',
          'Software de análisis incluido',
          'Casos de laboratorio reales'
        ]
      }
    ]
  },
  {
    user: {
      nombre: 'Rafael',
      apellido: 'Rodríguez Ortiz',
      email: 'instructor3@example.com',
      password: '123456',
      rol: 'instructor'
    },
    instructor: {
      especialidad: 'Petrofísica y Evaluación de Formaciones',
      biografia: 'Ingeniero petrofísico con amplia experiencia en evaluación de yacimientos y análisis de registros geofísicos.'
    },
    courses: [
      {
        titulo: 'Modelo de Petrofasies',
        descripcion: 'Aprende a construir modelos de petrofacies para caracterizar yacimientos y predecir propiedades petrofísicas.',
        categoria: 'Petrofísica',
        nivel: 'Avanzado',
        modalidad: 'Online',
        duracion: '40 horas',
        precio: 2799,
        imagen_url: 'https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/petrofasies.jpg',
        etiquetas: ['Petrofísica', 'Yacimientos', 'Modelado', 'Caracterización'],
        objetivos: [
          'Definir petrofacies en yacimientos',
          'Integrar datos de registros y núcleos',
          'Construir modelos predictivos',
          'Aplicar machine learning en petrofísica'
        ],
        requisitos: [
          'Fundamentos de petrofísica',
          'Interpretación de registros',
          'Conocimientos de geología petrolera'
        ],
        beneficios: [
          'Certificado avanzado',
          'Software de modelado',
          'Proyectos prácticos',
          'Base de datos de yacimientos'
        ]
      }
    ]
  },
  {
    user: {
      nombre: 'Saileth',
      apellido: 'Cortez',
      email: 'instructor4@example.com',
      password: '123456',
      rol: 'instructor'
    },
    instructor: {
      especialidad: 'Geología Estructural y Geomodelado',
      biografia: 'Geóloga especializada en caracterización estática de yacimientos y modelado tridimensional de estructuras geológicas.'
    },
    courses: [
      {
        titulo: 'Geomodelado o Caracterización Estática en Arenas del Terciario',
        descripcion: 'Curso avanzado sobre técnicas de geomodelado aplicadas a yacimientos en arenas terciarias, integrando datos geológicos y geofísicos.',
        categoria: 'Geología',
        nivel: 'Avanzado',
        modalidad: 'Online',
        duracion: '44 horas',
        precio: 2999,
        imagen_url: 'https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/geomodelado_arenas.jpg',
        etiquetas: ['Geomodelado', 'Arenas', 'Terciario', 'Caracterización'],
        objetivos: [
          'Construir modelos geológicos 3D',
          'Caracterizar yacimientos en arenas',
          'Integrar datos sísmicos y de pozos',
          'Calcular volúmenes de hidrocarburos'
        ],
        requisitos: [
          'Geología estructural avanzada',
          'Interpretación sísmica',
          'Software de modelado geológico'
        ],
        beneficios: [
          'Certificado de especialización',
          'Licencias de software',
          'Proyectos reales de campo',
          'Mentoría personalizada'
        ]
      }
    ]
  },
  {
    user: {
      nombre: 'Álvaro Jesús',
      apellido: 'Mireles Álvarez',
      email: 'instructor5@example.com',
      password: '123456',
      rol: 'instructor'
    },
    instructor: {
      especialidad: 'Geomecánica y Fundamentos Operativos',
      biografia: 'Ingeniero especializado en geomecánica aplicada a operaciones de perforación y completación en yacimientos no convencionales.'
    },
    courses: [
      {
        titulo: 'Geomecánica Operativa y Fundamentos de Geomecánica Aplicada',
        descripcion: 'Fundamentos y aplicaciones de geomecánica en operaciones petroleras, incluyendo análisis de estabilidad de pozos y fracturamiento.',
        categoria: 'Geomecánica',
        nivel: 'Intermedio',
        modalidad: 'Online',
        duracion: '38 horas',
        precio: 2699,
        imagen_url: 'https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/geomecanica_operativa.jpg',
        etiquetas: ['Geomecánica', 'Perforación', 'Estabilidad', 'Fracturamiento'],
        objetivos: [
          'Analizar esfuerzos in-situ',
          'Predecir estabilidad de pozos',
          'Diseñar ventanas de lodo',
          'Optimizar operaciones de fracturamiento'
        ],
        requisitos: [
          'Mecánica de rocas básica',
          'Fundamentos de perforación',
          'Conocimientos de completación'
        ],
        beneficios: [
          'Certificado profesional',
          'Software de análisis geomecánico',
          'Casos de estudio internacionales',
          'Networking con expertos'
        ]
      }
    ]
  }
];

async function seedInstructorsAndCourses() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGO_URI!);
    console.log('✅ Conectado a MongoDB');

    console.log('\n🌱 Iniciando seed de instructores y cursos...\n');

    for (const data of instructorsData) {
      console.log(`\n👤 Procesando instructor: ${data.user.nombre} ${data.user.apellido}`);

      // Hash de contraseña
      const hashedPassword = await argon2.hash(data.user.password);

      // Crear o actualizar usuario
      const user = await User.findOneAndUpdate(
        { email: data.user.email },
        {
          nombre: data.user.nombre,
          apellido: data.user.apellido,
          email: data.user.email,
          password_hash: hashedPassword,
          rol: data.user.rol,
          activo: true,
          updated_at: new Date()
        },
        { upsert: true, new: true }
      );
      console.log(`   ✓ Usuario creado/actualizado: ${user.email}`);

      // Crear o actualizar perfil de instructor
      const instructor = await Instructor.findOneAndUpdate(
        { user_id: user._id },
        {
          user_id: user._id,
          ...data.instructor,
          updated_at: new Date()
        },
        { upsert: true, new: true }
      );
      console.log(`   ✓ Perfil de instructor creado`);

      // Crear cursos
      const courseIds = [];
      for (const courseData of data.courses) {
        const course = await Course.findOneAndUpdate(
          { 
            titulo: courseData.titulo,
            instructor_id: user._id 
          },
          {
            ...courseData,
            instructor_id: user._id,
            updated_at: new Date()
          },
          { upsert: true, new: true }
        );
        courseIds.push(course._id);
        console.log(`   📚 Curso creado: "${course.titulo}" - $${course.precio}`);
      }

      // Actualizar lista de cursos del instructor
      await Instructor.findByIdAndUpdate(instructor._id, {
        cursos_impartidos: courseIds
      });
      console.log(`   ✓ Total de cursos asignados: ${courseIds.length}`);
    }

    console.log('\n\n✅ Seed completado exitosamente!');
    console.log(`\n📊 Resumen:`);
    console.log(`   - Instructores creados: ${instructorsData.length}`);
    console.log(`   - Cursos totales: ${instructorsData.reduce((acc, i) => acc + i.courses.length, 0)}`);
    console.log(`\n🔐 Todos los usuarios tienen contraseña: 123456\n`);

  } catch (error: any) {
    console.error('❌ Error durante el seed:', error.message);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado de MongoDB');
  }
}

// Ejecutar seed
seedInstructorsAndCourses()
  .then(() => {
    console.log('\n✨ Proceso finalizado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });
