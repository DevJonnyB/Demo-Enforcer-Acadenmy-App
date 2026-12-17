import { randomUUID } from 'crypto';

import { connectDatabase } from '../src/config/database.js';
import { getCollectionModel } from '../src/models/dynamicModel.js';
import { hashPassword } from '../src/utils/passwordHasher.js';

const SEED_PASSWORD = '123456';

type DemoAccount = {
  id?: string;
  profileId?: string;
  email: string;
  role: 'admin' | 'instructor' | 'student';
  fullName: string;
  phone?: string;
  experienceYears?: number;
  specialty?: string;
};

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'user-admin',
    profileId: 'perfil-user-admin',
    email: 'admin@enforcer.academy',
    role: 'admin',
    fullName: 'Ana Mendoza',
    phone: '55-5555-0001',
  },
  {
    id: 'user-instructor-1',
    profileId: 'perfil-user-instructor-1',
    email: 'instructor1@enforcer.academy',
    role: 'instructor',
    fullName: 'Carlos López',
    phone: '55-1111-2222',
    experienceYears: 8,
    specialty: 'Seguridad Industrial',
  },
  {
    id: 'user-instructor-2',
    profileId: 'perfil-user-instructor-2',
    email: 'instructor2@enforcer.academy',
    role: 'instructor',
    fullName: 'María Rodríguez',
    phone: '55-3333-4444',
    experienceYears: 6,
    specialty: 'Operaciones Offshore',
  },
  {
    id: 'user-student-1',
    profileId: 'perfil-user-student-1',
    email: 'estudiante1@enforcer.academy',
    role: 'student',
    fullName: 'Jorge Martínez',
    phone: '55-2222-3333',
  },
  {
    id: 'user-student-2',
    profileId: 'perfil-user-student-2',
    email: 'estudiante2@enforcer.academy',
    role: 'student',
    fullName: 'Laura Hernández',
    phone: '55-4444-5555',
  },
  {
    email: 'admin@enforceracad.com',
    role: 'admin',
    fullName: 'Administrador Sistema',
    phone: '55-1010-2020',
  },
  {
    email: 'instructor@enforceracad.com',
    role: 'instructor',
    fullName: 'Carlos Mendoza',
    phone: '55-3030-4040',
    experienceYears: 10,
    specialty: 'Rescate Industrial',
  },
  {
    email: 'alumno@enforceracad.com',
    role: 'student',
    fullName: 'Juan Pérez',
    phone: '55-5050-6060',
  },
];

const splitName = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/);
  return {
    nombre: parts[0] ?? fullName,
    apellidoPaterno: parts[1] ?? '',
    apellidoMaterno: parts[2] ?? '',
  };
};

const seedDemoAccounts = async () => {
  await connectDatabase();
  const users = getCollectionModel('users');
  const perfiles = getCollectionModel('perfiles');
  const instructores = getCollectionModel('instructores');
  const alumnos = getCollectionModel('alumnos');

  const passwordHash = await hashPassword(SEED_PASSWORD);
  const now = new Date().toISOString();

  for (const account of DEMO_ACCOUNTS) {
    const existing = await users.findOne({ email: account.email });
    const userId = existing?.id ?? account.id ?? randomUUID();
    const profileId = account.profileId ?? `perfil-${userId}`;
    const { nombre, apellidoPaterno, apellidoMaterno } = splitName(account.fullName);
    const telefono = account.phone ?? '55-5555-0000';

    await users.updateOne(
      { email: account.email },
      {
        $set: {
          id: userId,
          email: account.email,
          password_hash: passwordHash,
          rol: account.role,
          full_name: account.fullName,
          nombre,
          apellido_paterno: apellidoPaterno,
          apellido_materno: apellidoMaterno,
          telefono,
          is_active: true,
          is_verified: account.role !== 'student',
          avatar_url: existing?.avatar_url ?? `https://i.pravatar.cc/150?u=${userId}`,
          created_at: existing?.created_at ?? now,
          updated_at: now,
          last_sign_in_at: existing?.last_sign_in_at ?? now,
        },
      },
      { upsert: true },
    );

    const user = await users.findOne({ email: account.email });
    if (!user) {
      throw new Error(`No se pudo crear el usuario ${account.email}`);
    }

    await perfiles.updateOne(
      { user_id: user.id },
      {
        $set: {
          id: profileId,
          user_id: user.id,
          nombre: user.full_name,
          telefono,
          empresa: 'Enforcer Academy',
          experiencia_anos: account.experienceYears ?? (account.role === 'instructor' ? 6 : 1),
          area_especializacion: account.specialty ?? (account.role === 'instructor' ? 'Seguridad Industrial' : 'Operaciones'),
          onboarding_completed: true,
          created_at: user.created_at ?? now,
          updated_at: now,
        },
      },
      { upsert: true },
    );

    if (account.role === 'instructor') {
      const existingInstructor = await instructores.findOne({ user_id: user.id });
      const instructorId = existingInstructor?.id ?? `instr-${userId}`;
      await instructores.updateOne(
        { user_id: user.id },
        {
          $set: {
            id: instructorId,
            user_id: user.id,
            nombre: user.full_name,
            experiencia: `${account.experienceYears ?? 6} años de experiencia`,
            credenciales: 'EC0217, EC0301',
            especialidades: [account.specialty ?? 'Seguridad Industrial'],
            created_at: user.created_at ?? now,
            updated_at: now,
          },
        },
        { upsert: true },
      );
    }

    if (account.role === 'student') {
      await alumnos.updateOne(
        { user_id: user.id },
        {
          $set: {
            id: `alumno-${user.id}`,
            user_id: user.id,
            display_name: user.full_name,
            email: user.email,
            created_at: user.created_at ?? now,
            updated_at: now,
          },
        },
        { upsert: true },
      );
    }

    console.info(`✅ Usuario sincronizado: ${account.email}`);
  }

  console.info('\n🎉 Todos los usuarios de demostración fueron sincronizados.');
  console.info(`   Contraseña establecida: ${SEED_PASSWORD}`);
  process.exit(0);
};

seedDemoAccounts().catch((error) => {
  console.error('❌ Error al insertar usuarios de demostración', error);
  process.exit(1);
});
