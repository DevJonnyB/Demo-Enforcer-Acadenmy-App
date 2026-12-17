/**
 * Elimina la colección duplicada "instructors" después de confirmar
 * MANTIENE: "instructores" (la correcta con 8 docs)
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import readline from 'readline';

dotenv.config();

const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGO_URI no está definido en .env');
  process.exit(1);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function deleteInstructorsOld() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGODB_URI!);
    console.log('✅ Conectado\n');

    const collections = await mongoose.connection.db?.listCollections().toArray();
    const hasInstructors = collections?.some(c => c.name === 'instructors');
    const hasInstructores = collections?.some(c => c.name === 'instructores');

    if (!hasInstructors) {
      console.log('✅ La colección "instructors" ya fue eliminada o no existe');
      console.log('✅ No hay nada que hacer\n');
      return;
    }

    if (!hasInstructores) {
      console.warn('⚠️  ¡CUIDADO! La colección correcta "instructores" no existe');
      console.warn('⚠️  No se eliminará "instructors" para evitar pérdida de datos\n');
      return;
    }

    const instructorsCount = await mongoose.connection.db?.collection('instructors').countDocuments();
    const instructoresCount = await mongoose.connection.db?.collection('instructores').countDocuments();

    console.log('📊 ESTADO ACTUAL:');
    console.log(`   "instructors" (a eliminar): ${instructorsCount} documentos`);
    console.log(`   "instructores" (a mantener): ${instructoresCount} documentos\n`);

    console.log('⚠️  ACCIÓN A REALIZAR:');
    console.log('   ❌ ELIMINAR colección "instructors" (${instructorsCount} docs)');
    console.log('   ✅ MANTENER colección "instructores" (${instructoresCount} docs)\n');

    const answer = await question('¿Estás seguro de eliminar "instructors"? (escribe "SI" para confirmar): ');

    if (answer.trim().toUpperCase() === 'SI') {
      await mongoose.connection.db?.dropCollection('instructors');
      console.log('\n✅ Colección "instructors" eliminada exitosamente');
      
      const remainingCollections = await mongoose.connection.db?.listCollections().toArray();
      const stillHasInstructors = remainingCollections?.some(c => c.name === 'instructors');
      
      if (!stillHasInstructors) {
        console.log('✅ Verificación: "instructors" ya no existe en la base de datos');
      } else {
        console.warn('⚠️  Advertencia: "instructors" todavía aparece en la lista de colecciones');
      }
      
      const stillHasInstructores = remainingCollections?.some(c => c.name === 'instructores');
      if (stillHasInstructores) {
        console.log('✅ Verificación: "instructores" se mantuvo correctamente\n');
      }
    } else {
      console.log('\n❌ Operación cancelada. No se eliminó nada.');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    rl.close();
    await mongoose.disconnect();
    console.log('🔌 Desconectado');
  }
}

deleteInstructorsOld();
