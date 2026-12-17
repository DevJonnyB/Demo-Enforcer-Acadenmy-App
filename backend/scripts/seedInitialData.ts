// back/scripts/seedInitialData.ts
import 'dotenv/config';
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import argon2 from 'argon2';

// Importar datos mock del frontend
import { coursesData } from '../../src/data/coursesData.js';
import { instructorsData } from '../../src/data/instructorsData.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/enforcer_academy';

interface CourseData {
  id: string;
  title: string;
  instructorId?: string;
  image: string;
  rating: number;
  students: number;
  level: string;
  category: string;
  duration: string;
  price: string;
  description?: string;
  published?: boolean;
  tags?: string[];
  objectives?: string[];
  requirements?: string[];
  benefits?: string[];
  deliverables?: string[];
  videoUrl?: string;
  hasSimulation?: boolean;
  points?: number;
}

interface InstructorData {
  id: string;
  name: string;
  email?: string;
  specialty?: string;
  avatar?: string;
  bio?: string;
  rating?: number;
  students?: number;
  courses?: number;
}

async function seedDatabase() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Conectado a MongoDB\n');

    const db = mongoose.connection.db;
    if (!db) throw new Error('Database connection not established');

    // ====================================
    // 1. SEED INSTRUCTORS
    // ====================================
    console.log('📚 Insertando instructores...');
    const instructorsCollection = db.collection('instructors');
    
    // Verificar si ya existen
    const existingInstructorsCount = await instructorsCollection.countDocuments();
    if (existingInstructorsCount > 0) {
      console.log(`⚠️  Ya existen ${existingInstructorsCount} instructores. Saltando...`);
    } else {
      const instructorsToInsert = (instructorsData as unknown as InstructorData[]).map((inst) => ({
        id: inst.id || uuidv4(),
        user_id: null, // Se vinculará después si se crean usuarios
        nombre: inst.name,
        email: inst.email || `${inst.name.toLowerCase().replace(/\s+/g, '.')}@enforceracademy.com`,
        especialidad: inst.specialty || 'General',
        avatar_url: inst.avatar || null,
        bio: inst.bio || `Instructor especializado en ${inst.specialty || 'capacitación'}`,
        calificacion_promedio: inst.rating || 4.5,
        total_estudiantes: inst.students || 0,
        total_cursos: inst.courses || 0,
        activo: true,
        created_at: new Date(),
        updated_at: new Date(),
      }));

      await instructorsCollection.insertMany(instructorsToInsert);
      console.log(`✅ ${instructorsToInsert.length} instructores insertados\n`);
    }

    // ====================================
    // 2. SEED COURSES
    // ====================================
    console.log('📘 Insertando cursos...');
    const coursesCollection = db.collection('courses');
    
    const existingCoursesCount = await coursesCollection.countDocuments();
    if (existingCoursesCount > 0) {
      console.log(`⚠️  Ya existen ${existingCoursesCount} cursos. Saltando...`);
    } else {
      const coursesToInsert = (coursesData as unknown as CourseData[]).map((course) => ({
        id: course.id || uuidv4(),
        titulo: course.title,
        categoria: course.category || 'General',
        descripcion: course.description || `Curso completo de ${course.title}`,
        imagen_url: course.image || null,
        nivel: course.level || 'Básico',
        duracion: course.duration || '8 horas',
        precio: parseFloat(course.price?.replace('$', '').replace(',', '') || '0'),
        calificacion_promedio: course.rating || 4.5,
        total_estudiantes: course.students || 0,
        instructor_id: course.instructorId || null,
        publicado: course.published !== false,
        tags: course.tags || [],
        objetivos: course.objectives || [],
        requisitos: course.requirements || [],
        beneficios: course.benefits || [],
        entregables: course.deliverables || [],
        video_intro_url: course.videoUrl || null,
        tiene_simulacion: course.hasSimulation || false,
        puntos_reward: course.points || 0,
        created_at: new Date(),
        updated_at: new Date(),
      }));

      await coursesCollection.insertMany(coursesToInsert);
      console.log(`✅ ${coursesToInsert.length} cursos insertados\n`);
    }

    // ====================================
    // 3. SEED USERS (Admin + Instructors)
    // ====================================
    console.log('👥 Insertando usuarios...');
    const usersCollection = db.collection('users');
    
    const existingUsersCount = await usersCollection.countDocuments();
    if (existingUsersCount > 0) {
      console.log(`⚠️  Ya existen ${existingUsersCount} usuarios. Saltando...`);
    } else {
      const password = await argon2.hash('password123');
      
      // Usuario admin
      const adminUser = {
        id: uuidv4(),
        email: 'admin@enforceracademy.com',
        password_hash: password,
        rol: 'admin',
        nombre: 'Admin',
        apellido_paterno: 'Sistema',
        apellido_materno: '',
        telefono: '5512345678',
        email_confirmed_at: new Date(),
        last_sign_in_at: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Usuarios instructor (primeros 5 de instructorsData)
      const instructorUsers = (instructorsData as unknown as InstructorData[]).slice(0, 5).map((inst, idx) => ({
        id: uuidv4(),
        email: inst.email || `instructor${idx + 1}@enforceracademy.com`,
        password_hash: password,
        rol: 'instructor',
        nombre: inst.name.split(' ')[0],
        apellido_paterno: inst.name.split(' ')[1] || '',
        apellido_materno: inst.name.split(' ')[2] || '',
        telefono: `551234567${idx}`,
        email_confirmed_at: new Date(),
        last_sign_in_at: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
      }));

      await usersCollection.insertMany([adminUser, ...instructorUsers]);
      console.log(`✅ ${1 + instructorUsers.length} usuarios insertados (admin + instructores)\n`);
      console.log('📋 Credenciales por defecto:');
      console.log('   Email: admin@enforceracademy.com');
      console.log('   Password: password123\n');
    }

    // ====================================
    // 4. SEED PROFILES
    // ====================================
    console.log('👤 Insertando perfiles...');
    const profilesCollection = db.collection('profiles');
    
    const existingProfilesCount = await profilesCollection.countDocuments();
    if (existingProfilesCount > 0) {
      console.log(`⚠️  Ya existen ${existingProfilesCount} perfiles. Saltando...`);
    } else {
      const users = await usersCollection.find({}).toArray();
      const profilesToInsert = users.map((user) => ({
        id: uuidv4(),
        user_id: user.id,
        full_name: `${user.nombre} ${user.apellido_paterno}`.trim(),
        avatar_url: null,
        bio: user.rol === 'admin' ? 'Administrador del sistema' : 'Instructor certificado',
        created_at: new Date(),
        updated_at: new Date(),
      }));

      if (profilesToInsert.length > 0) {
        await profilesCollection.insertMany(profilesToInsert);
        console.log(`✅ ${profilesToInsert.length} perfiles insertados\n`);
      }
    }

    // ====================================
    // 5. CREATE INDEXES
    // ====================================
    console.log('🔍 Creando índices...');
    await coursesCollection.createIndex({ titulo: 'text', descripcion: 'text' });
    await coursesCollection.createIndex({ categoria: 1, publicado: 1 });
    await instructorsCollection.createIndex({ nombre: 'text', especialidad: 'text' });
    await usersCollection.createIndex({ email: 1 }, { unique: true });
    console.log('✅ Índices creados\n');

    console.log('🎉 ¡Seed completado exitosamente!');
    console.log('\n📊 Resumen:');
    console.log(`   - Instructores: ${await instructorsCollection.countDocuments()}`);
    console.log(`   - Cursos: ${await coursesCollection.countDocuments()}`);
    console.log(`   - Usuarios: ${await usersCollection.countDocuments()}`);
    console.log(`   - Perfiles: ${await profilesCollection.countDocuments()}`);

  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado de MongoDB');
  }
}

seedDatabase().catch((error) => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});
