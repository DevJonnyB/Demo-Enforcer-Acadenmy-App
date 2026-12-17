/**
 * Elimina la colección duplicada "profiles" después de confirmar
 * MANTIENE: "perfiles" (la correcta con 9 docs y más campos)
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

async function deleteProfilesOld() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGODB_URI!);
    console.log('✅ Conectado\n');

    const collections = await mongoose.connection.db?.listCollections().toArray();
    const hasProfiles = collections?.some(c => c.name === 'profiles');
    const hasPerfiles = collections?.some(c => c.name === 'perfiles');

    if (!hasProfiles) {
      console.log('✅ La colección "profiles" ya fue eliminada o no existe');
      console.log('✅ No hay nada que hacer\n');
      return;
    }

    if (!hasPerfiles) {
      console.warn('⚠️  ¡CUIDADO! La colección correcta "perfiles" no existe');
      console.warn('⚠️  No se eliminará "profiles" para evitar pérdida de datos\n');
      return;
    }

    const profilesCount = await mongoose.connection.db?.collection('profiles').countDocuments();
    const perfilesCount = await mongoose.connection.db?.collection('perfiles').countDocuments();

    console.log('📊 ESTADO ACTUAL:');
    console.log(`   "profiles" (inglés - a eliminar): ${profilesCount} documentos`);
    console.log(`   "perfiles" (español - a mantener): ${perfilesCount} documentos\n`);

    // Mostrar estructura
    const sampleProfile = await mongoose.connection.db?.collection('profiles').findOne({});
    const samplePerfil = await mongoose.connection.db?.collection('perfiles').findOne({});

    console.log('📋 ESTRUCTURA DE DATOS:');
    if (sampleProfile) {
      const fields = Object.keys(sampleProfile).filter(k => k !== '_id' && k !== '__v');
      console.log(`   "profiles": ${fields.join(', ')}`);
    }
    if (samplePerfil) {
      const fields = Object.keys(samplePerfil).filter(k => k !== '_id' && k !== '__v');
      console.log(`   "perfiles": ${fields.join(', ')}\n`);
    }

    console.log('⚠️  ACCIÓN A REALIZAR:');
    console.log(`   ❌ ELIMINAR colección "profiles" (${profilesCount} docs)`);
    console.log(`   ✅ MANTENER colección "perfiles" (${perfilesCount} docs)`);
    console.log('\n💡 RAZÓN: "perfiles" tiene estructura más completa y sigue convención español\n');

    const answer = await question('¿Estás seguro de eliminar "profiles"? (escribe "SI" para confirmar): ');

    if (answer.trim().toUpperCase() === 'SI') {
      await mongoose.connection.db?.dropCollection('profiles');
      console.log('\n✅ Colección "profiles" eliminada exitosamente');
      
      const remainingCollections = await mongoose.connection.db?.listCollections().toArray();
      const stillHasProfiles = remainingCollections?.some(c => c.name === 'profiles');
      
      if (!stillHasProfiles) {
        console.log('✅ Verificación: "profiles" ya no existe en la base de datos');
      } else {
        console.warn('⚠️  Advertencia: "profiles" todavía aparece en la lista de colecciones');
      }
      
      const stillHasPerfiles = remainingCollections?.some(c => c.name === 'perfiles');
      if (stillHasPerfiles) {
        console.log('✅ Verificación: "perfiles" se mantuvo correctamente');
        console.log(`\n🎉 Base de datos limpia: ${remainingCollections?.length} colecciones activas\n`);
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

deleteProfilesOld();
