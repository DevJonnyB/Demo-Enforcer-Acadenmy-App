/**
 * Script para migrar instructores de la colección incorrecta a la correcta
 * Migra: instructors (21 docs) → instructores (8 docs)
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGO_URI no está definido en .env');
  process.exit(1);
}

// Schema flexible para leer cualquier estructura
const flexibleInstructorSchema = new mongoose.Schema({}, { strict: false, timestamps: true });

async function migrateInstructors() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado a MongoDB\n');

    // Modelos para ambas colecciones
    const InstructorsOld = mongoose.model('InstructorsOld', flexibleInstructorSchema, 'instructors');
    const InstructoresNew = mongoose.model('InstructoresNew', flexibleInstructorSchema, 'instructores');

    // Leer todos los documentos de la colección vieja
    const oldDocs = await InstructorsOld.find({}).lean();
    console.log(`📊 Documentos en "instructors" (vieja): ${oldDocs.length}`);

    // Leer documentos de la colección nueva
    const newDocs = await InstructoresNew.find({}).lean();
    console.log(`📊 Documentos en "instructores" (nueva): ${newDocs.length}\n`);

    if (oldDocs.length === 0) {
      console.log('✅ No hay documentos que migrar');
      return;
    }

    // Mostrar muestra de datos para revisión
    console.log('🔍 MUESTRA DE DATOS EN "instructors" (primeros 3):');
    oldDocs.slice(0, 3).forEach((doc, idx) => {
      console.log(`\n${idx + 1}. ID: ${doc._id}`);
      console.log(`   user_id: ${doc.user_id || 'N/A'}`);
      console.log(`   especialidades: ${doc.especialidades?.join(', ') || 'N/A'}`);
      console.log(`   cursos_impartidos: ${doc.cursos_impartidos?.length || 0} cursos`);
      console.log(`   calificacion: ${doc.calificacion || 'N/A'}`);
      console.log(`   experiencia_años: ${doc.experiencia_años || 'N/A'}`);
    });

    console.log('\n🔍 MUESTRA DE DATOS EN "instructores" (primeros 3):');
    newDocs.slice(0, 3).forEach((doc, idx) => {
      console.log(`\n${idx + 1}. ID: ${doc._id}`);
      console.log(`   user_id: ${doc.user_id || 'N/A'}`);
      console.log(`   especialidades: ${doc.especialidades?.join(', ') || 'N/A'}`);
      console.log(`   cursos_impartidos: ${doc.cursos_impartidos?.length || 0} cursos`);
      console.log(`   calificacion: ${doc.calificacion || 'N/A'}`);
      console.log(`   experiencia_años: ${doc.experiencia_años || 'N/A'}`);
    });

    console.log('\n❓ ¿Qué quieres hacer?\n');
    console.log('1. Migrar TODOS los documentos de "instructors" a "instructores"');
    console.log('   (se insertarán como nuevos documentos)');
    console.log('2. Migrar solo los que NO existan en "instructores"');
    console.log('   (compara por user_id)');
    console.log('3. REEMPLAZAR toda la colección "instructores" con "instructors"');
    console.log('   (elimina instructores actuales, copia instructors)');
    console.log('4. NO hacer nada, solo mostrar análisis');
    console.log('\n⚠️  IMPORTANTE: Este script NO ejecuta la migración automáticamente');
    console.log('   Para ejecutar, descomenta el código correspondiente al final del script\n');

    // ANÁLISIS DE DUPLICADOS POR user_id
    const oldUserIds = new Set(oldDocs.map(d => d.user_id?.toString()).filter(Boolean));
    const newUserIds = new Set(newDocs.map(d => d.user_id?.toString()).filter(Boolean));
    
    const onlyInOld = [...oldUserIds].filter(id => !newUserIds.has(id));
    const onlyInNew = [...newUserIds].filter(id => !oldUserIds.has(id));
    const inBoth = [...oldUserIds].filter(id => newUserIds.has(id));

    console.log('📊 ANÁLISIS DE DUPLICADOS POR user_id:');
    console.log(`   Solo en "instructors": ${onlyInOld.length} user_ids`);
    console.log(`   Solo en "instructores": ${onlyInNew.length} user_ids`);
    console.log(`   En ambas colecciones: ${inBoth.length} user_ids\n`);

    // ====== OPCIÓN 1: MIGRAR TODOS ======
    // Descomenta para ejecutar:
    /*
    console.log('🚀 Opción 1: Migrando TODOS los documentos...');
    const inserted = await InstructoresNew.insertMany(oldDocs.map(doc => {
      const { _id, ...rest } = doc; // Eliminar _id viejo, MongoDB generará uno nuevo
      return rest;
    }));
    console.log(`✅ ${inserted.length} documentos migrados\n`);
    */

    // ====== OPCIÓN 2: MIGRAR SOLO NUEVOS ======
    // Descomenta para ejecutar:
    /*
    console.log('🚀 Opción 2: Migrando solo user_ids que NO existan en "instructores"...');
    const toMigrate = oldDocs.filter(doc => 
      doc.user_id && !newUserIds.has(doc.user_id.toString())
    );
    if (toMigrate.length > 0) {
      const inserted = await InstructoresNew.insertMany(toMigrate.map(doc => {
        const { _id, ...rest } = doc;
        return rest;
      }));
      console.log(`✅ ${inserted.length} documentos migrados\n`);
    } else {
      console.log('✅ No hay documentos nuevos que migrar\n');
    }
    */

    // ====== OPCIÓN 3: REEMPLAZAR TODO ======
    // Descomenta para ejecutar:
    /*
    console.log('🚀 Opción 3: Reemplazando toda la colección "instructores"...');
    await InstructoresNew.deleteMany({});
    console.log('✅ Colección "instructores" vaciada');
    const inserted = await InstructoresNew.insertMany(oldDocs.map(doc => {
      const { _id, ...rest } = doc;
      return rest;
    }));
    console.log(`✅ ${inserted.length} documentos migrados desde "instructors"\n`);
    */

    // ====== DESPUÉS DE MIGRAR: ELIMINAR COLECCIÓN VIEJA ======
    // Descomenta para ejecutar (SOLO después de verificar que la migración fue exitosa):
    /*
    console.log('🗑️  Eliminando colección "instructors" (vieja)...');
    await mongoose.connection.dropCollection('instructors');
    console.log('✅ Colección "instructors" eliminada\n');
    */

    console.log('📝 Para ejecutar la migración, edita este script y descomenta la opción deseada');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado');
  }
}

migrateInstructors();
