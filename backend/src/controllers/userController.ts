import type { Request, Response } from 'express';

import { getCollectionModel } from '../models/dynamicModel.js';

type BackendRole = 'admin' | 'instructor' | 'student';

const normalizeRole = (rawRole?: string | null): BackendRole | undefined => {
  if (!rawRole) return undefined;
  const value = rawRole.toLowerCase();
  if (value === 'admin') return 'admin';
  if (value === 'instructor') return 'instructor';
  if (value === 'student' || value === 'estudiante') return 'student';
  return undefined;
};

const splitFullName = (fullName: string) => {
  const cleaned = fullName.trim();
  const parts = cleaned.split(/\s+/);
  return {
    nombre: parts[0] ?? cleaned,
    apellido_paterno: parts[1] ?? '',
    apellido_materno: parts[2] ?? '',
  };
};

const buildUserPayload = (
  user: Record<string, any>,
  profile?: Record<string, any> | null,
  instructor?: Record<string, any> | null,
  student?: Record<string, any> | null,
) => ({
  ...user,
  perfil: profile ?? null,
  instructor: instructor ?? null,
  alumno: student ?? null,
});

export const listUsers = async (_req: Request, res: Response) => {
  try {
    const users = getCollectionModel('users');
    const perfiles = getCollectionModel('perfiles');
    const instructores = getCollectionModel('instructores');
    const alumnos = getCollectionModel('alumnos');

    const userDocs = await users.find({}).sort({ created_at: -1 }).lean();
    const userIds = userDocs.map((doc: any) => doc.id).filter(Boolean);

    const [profileDocs, instructorDocs, studentDocs] = await Promise.all([
      userIds.length ? perfiles.find({ user_id: { $in: userIds } }).lean() : [],
      userIds.length ? instructores.find({ user_id: { $in: userIds } }).lean() : [],
      userIds.length ? alumnos.find({ user_id: { $in: userIds } }).lean() : [],
    ]);

    const profileMap = new Map<string, Record<string, any>>(
      profileDocs.map((doc: any) => [doc.user_id, doc]),
    );
    const instructorMap = new Map<string, Record<string, any>>(
      instructorDocs.map((doc: any) => [doc.user_id, doc]),
    );
    const studentMap = new Map<string, Record<string, any>>(
      studentDocs.map((doc: any) => [doc.user_id, doc]),
    );

    const payload = userDocs.map((user: any) =>
      buildUserPayload(user, profileMap.get(user.id), instructorMap.get(user.id), studentMap.get(user.id)),
    );

    res.json({ data: payload, error: null });
  } catch (error) {
    res.status(500).json({ data: null, error: error instanceof Error ? error.message : 'No se pudieron obtener los usuarios' });
  }
};

export const getUserWithProfile = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const users = getCollectionModel('users');
  const perfiles = getCollectionModel('perfiles');

  const user = await users.findOne({ id: userId });
  if (!user) {
    res.json({ data: null, error: null });
    return;
  }

  const profiles = await perfiles.find({ user_id: userId });
  const jsonUser = user.toJSON();
  jsonUser.user_profiles = profiles.map((perfil: any) => perfil.toJSON());

  res.json({ data: jsonUser, error: null });
};

export const updateUserById = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const payload = (req.body ?? {}) as Record<string, any>;

  const users = getCollectionModel('users');
  const perfiles = getCollectionModel('perfiles');
  const instructores = getCollectionModel('instructores');
  const alumnos = getCollectionModel('alumnos');

  const existingUser = await users.findOne({ id: userId }).lean();
  if (!existingUser) {
    res.status(404).json({ data: null, error: 'Usuario no encontrado' });
    return;
  }

  const now = new Date().toISOString();
  const updates: Record<string, any> = { updated_at: now };

  if (typeof payload.full_name === 'string' && payload.full_name.trim().length > 0) {
    updates.full_name = payload.full_name.trim();
    const nameParts = splitFullName(payload.full_name);
    updates.nombre = nameParts.nombre;
    updates.apellido_paterno = nameParts.apellido_paterno;
    updates.apellido_materno = nameParts.apellido_materno;
  }

  if (typeof payload.telefono === 'string') {
    updates.telefono = payload.telefono.trim();
  }

  if (typeof payload.email === 'string' && payload.email.trim().length > 0 && payload.email !== existingUser.email) {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const duplicate = await users.findOne({ email: normalizedEmail, id: { $ne: userId } });
    if (duplicate) {
      res.status(409).json({ data: null, error: 'El email ya está registrado' });
      return;
    }
    updates.email = normalizedEmail;
  }

  if (typeof payload.is_active === 'boolean') {
    updates.is_active = payload.is_active;
  }

  if (typeof payload.is_verified === 'boolean') {
    updates.is_verified = payload.is_verified;
  }

  const normalizedRole = normalizeRole(payload.rol ?? payload.role);
  if (normalizedRole) {
    updates.rol = normalizedRole;
  }

  await users.updateOne({ id: userId }, { $set: updates });

  const finalRole = (updates.rol ?? existingUser.rol) as BackendRole;
  const fullName = (updates.full_name ?? existingUser.full_name ?? existingUser.nombre ?? existingUser.email) as string;
  const latestUser = await users.findOne({ id: userId }).lean();

  const profileUpdates: Record<string, any> = {
    nombre: fullName,
    updated_at: now,
  };

  if (typeof payload.telefono === 'string') {
    profileUpdates.telefono = payload.telefono.trim();
  }

  if (typeof payload.direccion === 'string') {
    profileUpdates.direccion = payload.direccion.trim();
  }

  if (typeof payload.especializacion === 'string' && payload.especializacion.trim().length > 0) {
    profileUpdates.area_especializacion = payload.especializacion.trim();
  }

  await perfiles.updateOne(
    { user_id: userId },
    {
      $set: profileUpdates,
      $setOnInsert: {
        id: `perfil-${userId}`,
        user_id: userId,
        created_at: now,
      },
    },
    { upsert: true },
  );

  if (finalRole === 'instructor') {
    const instructorPayload: Record<string, any> = {
      user_id: userId,
      nombre: fullName,
      updated_at: now,
      experiencia: payload.experiencia ?? '5 años en campo petrolero',
    };

    if (typeof payload.titulo === 'string' && payload.titulo.trim().length > 0) {
      instructorPayload.titulo = payload.titulo.trim();
    }

    if (typeof payload.especializacion === 'string' && payload.especializacion.trim().length > 0) {
      instructorPayload.especialidades = [payload.especializacion.trim()];
    }

    await instructores.updateOne(
      { user_id: userId },
      {
        $set: instructorPayload,
        $setOnInsert: {
          id: `instr-${userId}`,
          created_at: now,
          credenciales: 'EC0217, EC0301',
        },
      },
      { upsert: true },
    );

    await alumnos.deleteMany({ user_id: userId });
  } else if (finalRole === 'student') {
    await alumnos.updateOne(
      { user_id: userId },
      {
        $set: {
          id: `alumno-${userId}`,
          user_id: userId,
          display_name: fullName,
          email: (updates.email ?? existingUser.email) as string,
          updated_at: now,
        },
        $setOnInsert: {
          created_at: now,
        },
      },
      { upsert: true },
    );

    await instructores.deleteMany({ user_id: userId });
  } else {
    await instructores.deleteMany({ user_id: userId });
    await alumnos.deleteMany({ user_id: userId });
  }

  const [profileDoc, instructorDoc, studentDoc] = await Promise.all([
    perfiles.findOne({ user_id: userId }).lean(),
    instructores.findOne({ user_id: userId }).lean(),
    alumnos.findOne({ user_id: userId }).lean(),
  ]);

  if (!latestUser) {
    return res.status(404).json({ data: null, error: { message: 'Usuario no encontrado' } });
  }

  res.json({ data: buildUserPayload(latestUser, profileDoc, instructorDoc, studentDoc), error: null });
};
