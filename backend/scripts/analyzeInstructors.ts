/**
 * Análisis detallado de instructors vs instructores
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

interface InstructorDoc {
  _id: any;
  user_id?: string;
  especialidades?: string[];
  cursos_impartidos?: any[];
  [key: string]: any;
}

async function analyzeInstructors() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGODB_URI!);
    console.log('✅ Conectado\n');

    const InstructorsOld = mongoose.model('InstructorsOld', flexibleSchema, 'instructors');
    const InstructoresNew = mongoose.model('InstructoresNew', flexibleSchema, 'instructores');

    const oldDocs = await InstructorsOld.find({}).lean() as InstructorDoc[];
    const newDocs = await InstructoresNew.find({}).lean() as InstructorDoc[];

    console.log(`📊 TOTALES:`);
    console.log(`   "instructors" (vieja): ${oldDocs.length}`);
    console.log(`   "instructores" (nueva): ${newDocs.length}\n`);

    // Análisis de calidad de datos en "instructors"
    const oldWithUserId = oldDocs.filter(d => d.user_id);
    const oldWithoutUserId = oldDocs.filter(d => !d.user_id);
    const oldWithCourses = oldDocs.filter(d => d.cursos_impartidos && d.cursos_impartidos.length > 0);

    console.log(`🔍 CALIDAD DE DATOS EN "instructors":`);
    console.log(`   Con user_id: ${oldWithUserId.length}`);
    console.log(`   Sin user_id: ${oldWithoutUserId.length}`);
    console.log(`   Con cursos: ${oldWithCourses.length}`);

    if (oldWithUserId.length > 0) {
      console.log(`\n   📋 user_ids en "instructors":`);
      oldWithUserId.forEach((doc, idx) => {
        console.log(`      ${idx + 1}. ${doc.user_id} - ${doc.especialidades?.join(', ') || 'sin especialidades'}`);
      });
    }

    // Análisis de "instructores"
    const newWithUserId = newDocs.filter(d => d.user_id);
    const newWithCourses = newDocs.filter(d => d.cursos_impartidos && d.cursos_impartidos.length > 0);

    console.log(`\n🔍 CALIDAD DE DATOS EN "instructores":`);
    console.log(`   Con user_id: ${newWithUserId.length}`);
    console.log(`   Con cursos: ${newWithCourses.length}`);

    console.log(`\n   📋 user_ids en "instructores":`);
    newWithUserId.forEach((doc, idx) => {
      console.log(`      ${idx + 1}. ${doc.user_id} - ${doc.especialidades?.join(', ') || 'sin especialidades'}`);
    });

    // Recomendación
    console.log(`\n💡 RECOMENDACIÓN:`);
    if (oldWithoutUserId.length === oldDocs.length) {
      console.log(`   ✅ ELIMINAR "instructors" - Todos los documentos carecen de user_id válido`);
      console.log(`   ✅ MANTENER "instructores" - Contiene datos válidos\n`);
    } else if (oldWithUserId.length > 0 && newWithUserId.length === 0) {
      console.log(`   ⚠️  "instructors" tiene ${oldWithUserId.length} documentos válidos`);
      console.log(`   ⚠️  "instructores" está vacía o sin datos válidos`);
      console.log(`   💡 Considera migrar de "instructors" a "instructores"\n`);
    } else {
      console.log(`   🔄 Ambas colecciones tienen datos válidos`);
      console.log(`   📝 Revisar manualmente cuál usar como principal\n`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado');
  }
}

analyzeInstructors();
