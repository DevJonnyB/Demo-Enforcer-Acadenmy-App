import { randomUUID } from 'crypto';

import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { getCollectionModel } from '../models/dynamicModel.js';
import { hashPassword, verifyPassword } from '../utils/passwordHasher.js';

type Role = 'admin' | 'instructor' | 'student';

type AuthMetadata = {
  role?: Role | 'estudiante' | 'instructor';
  full_name?: string;
  display_name?: string;
  first_name?: string;
  paternal_last_name?: string;
  maternal_last_name?: string;
  phone?: string;
};

type AuthUser = {
  id: string;
  email: string;
  role: Role;
  user_metadata: Record<string, unknown>;
  app_metadata: Record<string, unknown>;
};

type Session = {
  user: AuthUser;
  access_token: string;
  expires_at: string;
};

const TOKEN_COOKIE = 'ea_session';

const buildAuthUser = (user: any): AuthUser => {
  const role = (user.rol ?? 'student') as Role;
  return {
    id: user.id,
    email: user.email,
    role,
    user_metadata: {
      role,
      full_name: user.full_name ?? user.nombre,
      first_name: user.nombre?.split(' ')[0] ?? user.full_name?.split(' ')[0] ?? '',
      paternal_last_name: user.apellido_paterno ?? '',
      maternal_last_name: user.apellido_materno ?? '',
      phone: user.telefono ?? '',
    },
    app_metadata: {
      role,
    },
  };
};

const issueToken = (payload: { sub: string; role: Role }) => {
  const token = jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as jwt.SignOptions);
  const decoded = jwt.decode(token) as { exp?: number } | null;
  const expiresAt = decoded?.exp ? new Date(decoded.exp * 1000).toISOString() : new Date(Date.now() + 60 * 60 * 1000).toISOString();
  return { token, expiresAt };
};

export const signUp = async (email: string, password: string, metadata: AuthMetadata) => {
  const users = getCollectionModel('users');
  const existing = await users.findOne({ email });
  if (existing) {
    throw Object.assign(new Error('User already exists'), { status: 409 });
  }

  const now = new Date().toISOString();
  const role = (metadata.role === 'estudiante' ? 'student' : metadata.role ?? 'student') as Role;
  const fullName = metadata.full_name ?? metadata.display_name ?? email.split('@')[0];
  const userId = randomUUID();

  const userRecord = await users.create({
    id: userId,
    email,
    password_hash: await hashPassword(password),
    rol: role,
    full_name: fullName,
    nombre: metadata.first_name ?? fullName,
    apellido_paterno: metadata.paternal_last_name ?? '',
    apellido_materno: metadata.maternal_last_name ?? '',
    telefono: metadata.phone ?? '',
    is_active: true,
    is_verified: role !== 'student',
    avatar_url: `https://i.pravatar.cc/150?u=${userId}`,
    created_at: now,
    updated_at: now,
    last_sign_in_at: now,
  });

  await createRoleSpecificRecords(userRecord.toJSON());

  const authUser = buildAuthUser(userRecord);
  const { token, expiresAt } = issueToken({ sub: authUser.id, role: authUser.role });

  return {
    user: authUser,
    session: {
      user: authUser,
      access_token: token,
      expires_at: expiresAt,
    } satisfies Session,
  };
};

const createRoleSpecificRecords = async (user: any) => {
  const profiles = getCollectionModel('perfiles');
  await profiles.create({
    id: randomUUID(),
    user_id: user.id,
    nombre: user.full_name,
    telefono: user.telefono ?? '',
    empresa: 'Enforcer Academy',
    experiencia_anos: 0,
    onboarding_completed: false,
    created_at: user.created_at ?? new Date().toISOString(),
    updated_at: user.updated_at ?? new Date().toISOString(),
  });

  if (user.rol === 'instructor') {
    const instructors = getCollectionModel('instructores');
    await instructors.create({
      id: randomUUID(),
      user_id: user.id,
      nombre: user.full_name,
      experiencia: '5 años en campo petrolero',
      credenciales: 'EC0217, EC0301',
      created_at: new Date().toISOString(),
    });
  }

  if (user.rol === 'student') {
    const students = getCollectionModel('alumnos');
    await students.create({
      id: randomUUID(),
      user_id: user.id,
      display_name: user.full_name,
      email: user.email,
      created_at: new Date().toISOString(),
    });
  }
};

export const signIn = async (email: string, password: string) => {
  const users = getCollectionModel('users');
  const user = await users.findOne({ email });
  if (!user) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  const valid = await verifyPassword(user.password_hash, password, user.password);
  if (!valid) {
    throw Object.assign(new Error('Invalid credentials'), { status: 401 });
  }

  await users.updateOne({ id: user.id }, { $set: { last_sign_in_at: new Date().toISOString() } });

  const authUser = buildAuthUser(user);
  const { token, expiresAt } = issueToken({ sub: authUser.id, role: authUser.role });

  return {
    user: authUser,
    session: {
      user: authUser,
      access_token: token,
      expires_at: expiresAt,
    } satisfies Session,
  };
};

export const verifyToken = async (token?: string) => {
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as { sub: string; role: Role; exp: number };
    const users = getCollectionModel('users');
    const user = await users.findOne({ id: decoded.sub });
    if (!user) return null;
    const authUser = buildAuthUser(user);
    return {
      user: authUser,
      session: {
        user: authUser,
        access_token: token,
        expires_at: new Date(decoded.exp * 1000).toISOString(),
      } satisfies Session,
    };
  } catch {
    return null;
  }
};

export const clearSession = () => ({ token: '', expiresAt: new Date(0).toISOString() });

export { TOKEN_COOKIE };
