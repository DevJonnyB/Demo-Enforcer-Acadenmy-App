/**
 * Análisis detallado de profiles vs perfiles
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGO_URI no está definido en .env');
  process.exit(1);
}

const flexibleSchema = new mongoose.Schema({}, { strict: false, timestamps: true });

interface ProfileDoc {
  _id: any;
  user_id?: string;
  nombre_completo?: string;
  telefono?: string;
  empresa?: string;
  puesto?: string;
  avatar_url?: string;
  [key: string]: any;
}

async function analyzeProfiles() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGODB_URI!);
    console.log('✅ Conectado\n');

    const ProfilesOld = mongoose.model('ProfilesOld', flexibleSchema, 'profiles');
    const PerfilesNew = mongoose.model('PerfilesNew', flexibleSchema, 'perfiles');

    const oldDocs = await ProfilesOld.find({}).lean() as ProfileDoc[];
    const newDocs = await PerfilesNew.find({}).lean() as ProfileDoc[];

    console.log(`📊 TOTALES:`);
    console.log(`   "profiles" (inglés): ${oldDocs.length}`);
    console.log(`   "perfiles" (español): ${newDocs.length}\n`);

    // Análisis de calidad de datos en "profiles"
    const oldWithUserId = oldDocs.filter(d => d.user_id);
    const oldWithoutUserId = oldDocs.filter(d => !d.user_id);
    const oldWithNombre = oldDocs.filter(d => d.nombre_completo);

    console.log(`🔍 CALIDAD DE DATOS EN "profiles":`);
    console.log(`   Con user_id: ${oldWithUserId.length}`);
    console.log(`   Sin user_id: ${oldWithoutUserId.length}`);
    console.log(`   Con nombre_completo: ${oldWithNombre.length}`);

    if (oldWithUserId.length > 0) {
      console.log(`\n   📋 user_ids en "profiles" (primeros 6):`);
      oldWithUserId.slice(0, 6).forEach((doc, idx) => {
        console.log(`      ${idx + 1}. ${doc.user_id} - ${doc.nombre_completo || 'sin nombre'} (${doc.puesto || 'sin puesto'})`);
      });
    }

    // Análisis de "perfiles"
    const newWithUserId = newDocs.filter(d => d.user_id);
    const newWithNombre = newDocs.filter(d => d.nombre_completo);

    console.log(`\n🔍 CALIDAD DE DATOS EN "perfiles":`);
    console.log(`   Con user_id: ${newWithUserId.length}`);
    console.log(`   Con nombre_completo: ${newWithNombre.length}`);

    console.log(`\n   📋 user_ids en "perfiles" (primeros 9):`);
    newWithUserId.slice(0, 9).forEach((doc, idx) => {
      console.log(`      ${idx + 1}. ${doc.user_id} - ${doc.nombre_completo || 'sin nombre'} (${doc.puesto || 'sin puesto'})`);
    });

    // Análisis de duplicados por user_id
    const oldUserIds = new Set(oldDocs.map(d => d.user_id?.toString()).filter(Boolean));
    const newUserIds = new Set(newDocs.map(d => d.user_id?.toString()).filter(Boolean));
    
    const onlyInOld = [...oldUserIds].filter(id => !newUserIds.has(id));
    const onlyInNew = [...newUserIds].filter(id => !oldUserIds.has(id));
    const inBoth = [...oldUserIds].filter(id => newUserIds.has(id));

    console.log('\n📊 ANÁLISIS DE DUPLICADOS POR user_id:');
    console.log(`   Solo en "profiles": ${onlyInOld.length} user_ids`);
    console.log(`   Solo en "perfiles": ${onlyInNew.length} user_ids`);
    console.log(`   En ambas colecciones: ${inBoth.length} user_ids`);

    // Comparar campos disponibles
    console.log('\n📋 ESTRUCTURA DE DATOS:');
    
    if (oldDocs.length > 0) {
      const sampleOld = oldDocs[0];
      console.log(`   "profiles" tiene campos: ${Object.keys(sampleOld).filter(k => k !== '_id' && k !== '__v').join(', ')}`);
    }
    
    if (newDocs.length > 0) {
      const sampleNew = newDocs[0];
      console.log(`   "perfiles" tiene campos: ${Object.keys(sampleNew).filter(k => k !== '_id' && k !== '__v').join(', ')}`);
    }

    // Recomendación
    console.log(`\n💡 RECOMENDACIÓN:`);
    if (inBoth.length === 0) {
      if (oldDocs.length > 0 && newDocs.length > 0) {
        console.log(`   📝 No hay overlaps - Son datos diferentes`);
        console.log(`   💡 Si "perfiles" es la convención correcta (español), migrar "profiles" a "perfiles" y luego eliminar "profiles"`);
      } else if (oldDocs.length === 0) {
        console.log(`   ✅ "profiles" está vacía - ELIMINAR`);
      } else if (newDocs.length === 0) {
        console.log(`   ⚠️  "perfiles" está vacía - Usar "profiles" o migrar a "perfiles"`);
      }
    } else {
      console.log(`   ⚠️  Hay ${inBoth.length} user_ids duplicados entre ambas colecciones`);
      console.log(`   📝 Revisar manualmente para decidir cuál mantener`);
    }

    console.log();

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado');
  }
}

analyzeProfiles();
