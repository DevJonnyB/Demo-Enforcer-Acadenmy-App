// back/scripts/seedCommunity.ts
import mongoose from 'mongoose';
import { nanoid } from 'nanoid';
import { config } from 'dotenv';
import { CommunityPost } from '../src/models/CommunityPost.js';
import { CommunityComment } from '../src/models/CommunityComment.js';
import { CommunityMessage } from '../src/models/CommunityMessage.js';
import { CommunityReaction } from '../src/models/CommunityReaction.js';
import { getCollectionModel } from '../src/models/dynamicModel.js';

config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/enforcer-academy';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
}

async function seedCommunity() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Conectado a MongoDB');

    // Obtener usuarios reales de la base de datos
    console.log('👥 Obteniendo usuarios de la base de datos...');
    const Users = getCollectionModel('users');
    const allUsers = await Users.find({ is_active: true }).limit(10).lean();
    
    if (allUsers.length === 0) {
      console.error('❌ No hay usuarios en la base de datos. Primero ejecuta el seed de usuarios.');
      process.exit(1);
    }

    console.log(`✅ Encontrados ${allUsers.length} usuarios activos`);
    console.log('Usuarios:', allUsers.map((u: any) => `${u.full_name || u.nombre} (${u.rol})`).join(', '));
    
    // Mapear usuarios a un formato más fácil de usar
    const users: User[] = allUsers.map((user: any) => ({
      id: user.id,
      name: user.full_name || user.nombre || user.email,
      email: user.email,
      avatar: user.avatar_url || '👤',
      role: user.rol || 'student',
    }));

    // Limpiar datos existentes
    console.log('🧹 Limpiando datos de comunidad existentes...');
    await Promise.all([
      CommunityPost.deleteMany({}),
      CommunityComment.deleteMany({}),
      CommunityMessage.deleteMany({}),
      CommunityReaction.deleteMany({}),
    ]);

    // Crear Posts con usuarios reales
    console.log('📝 Creando posts de ejemplo...');
    
    // Buscar un admin/instructor para el post de bienvenida
    const adminUser: User = users.find((u: User) => u.role === 'admin' || u.role === 'instructor') || users[0];
    const user1: User = users[Math.min(1, users.length - 1)];
    const user2: User = users[Math.min(2, users.length - 1)];
    const user3: User = users[Math.min(3, users.length - 1)];
    
    const posts = [
      {
        id: nanoid(),
        author_id: adminUser.id,
        author_name: adminUser.name,
        author_avatar: adminUser.avatar,
        title: '¡Bienvenidos a la comunidad Enforcer Academy!',
        content: 'Nos complace darles la bienvenida a este espacio de colaboración. Aquí pueden compartir experiencias, hacer preguntas y aprender de otros profesionales de la industria petrolera. ¡Hagamos crecer esta comunidad juntos!',
        tags: ['bienvenida', 'comunidad'],
        views: 234,
        likes_count: 45,
        comments_count: 8,
        is_hot: false,
        is_pinned: true,
      },
      {
        id: nanoid(),
        author_id: user1.id,
        author_name: user1.name,
        author_avatar: user1.avatar,
        course_id: 'course-rigpass',
        course_name: 'RIGPASS',
        title: '¿Cuál es la mejor práctica para evacuación en plataformas offshore?',
        content: 'He estado revisando los protocolos de evacuación y me gustaría conocer experiencias reales de colegas que hayan trabajado en situaciones de emergencia. ¿Qué recomendaciones tienen?',
        tags: ['seguridad', 'offshore', 'evacuación'],
        views: 89,
        likes_count: 15,
        comments_count: 3,
        is_hot: true,
        is_pinned: false,
      },
      {
        id: nanoid(),
        author_id: user2.id,
        author_name: user2.name,
        author_avatar: user2.avatar,
        course_id: 'course-h2s',
        course_name: 'H2S Safety',
        title: 'Experiencia real: Detección de H2S en campo',
        content: 'Quiero compartir una experiencia que tuve la semana pasada en campo. Detectamos niveles de H2S más altos de lo esperado y tuvimos que activar protocolos de emergencia. Todo salió bien gracias al entrenamiento.',
        tags: ['h2s', 'seguridad', 'experiencia'],
        views: 156,
        likes_count: 23,
        comments_count: 5,
        is_hot: true,
        is_pinned: false,
      },
      {
        id: nanoid(),
        author_id: user3.id,
        author_name: user3.name,
        author_avatar: user3.avatar,
        course_id: 'course-drilling',
        course_name: 'Perforación',
        title: 'Nuevas tecnologías en perforación direccional',
        content: '¿Alguien ha trabajado con los nuevos sistemas de perforación direccional? Me gustaría conocer sus opiniones sobre la curva de aprendizaje y beneficios reales en campo.',
        tags: ['perforación', 'tecnología', 'innovación'],
        views: 67,
        likes_count: 12,
        comments_count: 2,
        is_hot: false,
        is_pinned: false,
      },
    ];

    const createdPosts = await CommunityPost.insertMany(posts);
    console.log(`✅ ${createdPosts.length} posts creados`);

    // Crear Comentarios con usuarios reales
    console.log('💬 Creando comentarios de ejemplo...');
    
    const user4: User = users[Math.min(4, users.length - 1)];
    const user5: User = users[Math.min(5, users.length - 1)];
    
    const comments = [
      {
        id: nanoid(),
        post_id: createdPosts[0].id,
        author_id: user1.id,
        author_name: user1.name,
        author_avatar: user1.avatar,
        content: '¡Gracias por esta plataforma! Estoy aprendiendo mucho de todos ustedes.',
        likes_count: 4,
      },
      {
        id: nanoid(),
        post_id: createdPosts[1].id,
        author_id: user2.id,
        author_name: user2.name,
        author_avatar: user2.avatar,
        content: 'En mi experiencia, lo más importante es la práctica regular de los simulacros. No basta con conocer la teoría, hay que entrenar el músculo memoria.',
        likes_count: 5,
      },
      {
        id: nanoid(),
        post_id: createdPosts[1].id,
        author_id: user3.id,
        author_name: user3.name,
        author_avatar: user3.avatar,
        content: 'Totalmente de acuerdo. También es clave mantener la calma y seguir el protocolo paso a paso. En situaciones de estrés, la preparación marca la diferencia.',
        likes_count: 3,
      },
      {
        id: nanoid(),
        post_id: createdPosts[2].id,
        author_id: user4.id,
        author_name: user4.name,
        author_avatar: user4.avatar,
        content: '¡Excelente que todo salió bien! ¿Qué detectores estaban usando? Estoy evaluando equipos para mi empresa.',
        likes_count: 2,
      },
      {
        id: nanoid(),
        post_id: createdPosts[2].id,
        author_id: user5.id,
        author_name: user5.name,
        author_avatar: user5.avatar,
        content: 'Gracias por compartir. Este tipo de experiencias son invaluables para el aprendizaje de toda la comunidad.',
        likes_count: 7,
      },
    ];

    const createdComments = await CommunityComment.insertMany(comments);
    console.log(`✅ ${createdComments.length} comentarios creados`);

    // Crear Mensajes del Chat con usuarios reales
    console.log('💬 Creando mensajes de chat de ejemplo...');
    const messages = [
      {
        id: nanoid(),
        author_id: adminUser.id,
        author_name: adminUser.name,
        author_avatar: adminUser.avatar,
        content: '¡Hola a todos! Bienvenidos al chat en vivo de Enforcer Academy 👋',
        message_type: 'text',
      },
      {
        id: nanoid(),
        author_id: user1.id,
        author_name: user1.name,
        author_avatar: user1.avatar,
        content: '¡Hola! Gracias por crear este espacio',
        message_type: 'text',
      },
      {
        id: nanoid(),
        author_id: user2.id,
        author_name: user2.name,
        author_avatar: user2.avatar,
        content: 'Excelente iniciativa. ¿Hay alguien conectado ahora?',
        message_type: 'text',
      },
      {
        id: nanoid(),
        author_id: user3.id,
        author_name: user3.name,
        author_avatar: user3.avatar,
        content: 'Aquí presente! 🙋‍♂️',
        message_type: 'text',
      },
      {
        id: nanoid(),
        author_id: user4.id,
        author_name: user4.name,
        author_avatar: user4.avatar,
        content: 'Me encanta poder conversar con otros profesionales de la industria en tiempo real',
        message_type: 'text',
      },
    ];

    const createdMessages = await CommunityMessage.insertMany(messages);
    console.log(`✅ ${createdMessages.length} mensajes creados`);

    // Crear algunas reacciones con usuarios reales
    console.log('❤️ Creando reacciones de ejemplo...');
    const reactions = [
      {
        id: nanoid(),
        user_id: adminUser.id,
        target_type: 'post' as const,
        target_id: createdPosts[0].id,
        reaction_type: 'like' as const,
      },
      {
        id: nanoid(),
        user_id: user1.id,
        target_type: 'post' as const,
        target_id: createdPosts[0].id,
        reaction_type: 'like' as const,
      },
      {
        id: nanoid(),
        user_id: user2.id,
        target_type: 'post' as const,
        target_id: createdPosts[1].id,
        reaction_type: 'love' as const,
      },
    ];

    const createdReactions = await CommunityReaction.insertMany(reactions);
    console.log(`✅ ${createdReactions.length} reacciones creadas`);

    console.log('\n🎉 ¡Seed completado exitosamente!');
    console.log('📊 Resumen:');
    console.log(`   - ${createdPosts.length} posts`);
    console.log(`   - ${createdComments.length} comentarios`);
    console.log(`   - ${createdMessages.length} mensajes`);
    console.log(`   - ${createdReactions.length} reacciones`);
    console.log(`   - Usando ${users.length} usuarios reales de la BD`);

  } catch (error) {
    console.error('❌ Error al hacer seed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Desconectado de MongoDB');
  }
}

seedCommunity();
