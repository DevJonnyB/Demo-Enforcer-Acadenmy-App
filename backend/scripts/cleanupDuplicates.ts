import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('❌ MONGO_URI no definido');
  process.exit(1);
}

async function cleanupDuplicateCollections() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGO_URI!);
    console.log('✅ Conectado a MongoDB\n');

    const db = mongoose.connection.db;
    
    // Obtener todas las colecciones
    const collections = await db!.listCollections().toArray();
    console.log('📊 Colecciones encontradas:', collections.length);
    console.log('📋 Lista:', collections.map(c => c.name).join(', '));
    console.log('\n');

    // Verificar colecciones duplicadas
    const duplicates = [
      { old: 'usuarios', correct: 'users' },
      { old: 'instructors', correct: 'instructores' }
    ];

    for (const dup of duplicates) {
      const oldExists = collections.find(c => c.name === dup.old);
      const correctExists = collections.find(c => c.name === dup.correct);

      if (oldExists) {
        const count = await db!.collection(dup.old).countDocuments();
        console.log(`\n🔍 Colección duplicada encontrada: "${dup.old}"`);
        console.log(`   📊 Documentos: ${count}`);
        console.log(`   ✅ Colección correcta: "${dup.correct}" existe: ${correctExists ? 'SÍ' : 'NO'}`);

        if (count === 0) {
          console.log(`   🗑️  Eliminando "${dup.old}" (vacía)...`);
          await db!.collection(dup.old).drop();
          console.log(`   ✅ "${dup.old}" eliminada`);
        } else {
          console.log(`   ⚠️  "${dup.old}" tiene ${count} documentos`);
          if (!correctExists) {
            console.log(`   ⚠️  La colección correcta "${dup.correct}" NO existe`);
            console.log(`   ❌ NO se puede eliminar sin perder datos`);
          } else {
            const correctCount = await db!.collection(dup.correct).countDocuments();
            console.log(`   ℹ️  "${dup.correct}" tiene ${correctCount} documentos`);
            console.log(`   💡 Revisar manualmente si se deben migrar datos`);
          }
        }
      } else {
        console.log(`\n✅ "${dup.old}" no existe (ya limpio)`);
      }
    }

    // Verificar profiles vs perfiles
    const profilesExists = collections.find(c => c.name === 'profiles');
    const perfilesExists = collections.find(c => c.name === 'perfiles');

    if (profilesExists && perfilesExists) {
      const profilesCount = await db!.collection('profiles').countDocuments();
      const perfilesCount = await db!.collection('perfiles').countDocuments();
      
      console.log(`\n🔍 Posible duplicado: "profiles" vs "perfiles"`);
      console.log(`   📊 profiles: ${profilesCount} documentos`);
      console.log(`   📊 perfiles: ${perfilesCount} documentos`);
      console.log(`   💡 Revisar manualmente cuál usar`);
    }

    console.log('\n\n✅ Análisis completado');
    console.log('📝 Ver: docs/DATABASE_COLLECTIONS_ANALYSIS.md para más detalles');

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado');
  }
}

cleanupDuplicateCollections();
