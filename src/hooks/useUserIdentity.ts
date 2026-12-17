import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { mongo } from '../lib/mongo';

type NormalizedRole = 'admin' | 'instructor' | 'student';

type IdentityState = {
  displayName: string;
  email: string;
  normalizedRole: NormalizedRole;
  roleLabel: string;
  initials: string;
  loading: boolean;
};

const ROLE_LABELS: Record<NormalizedRole, string> = {
  admin: 'Administrador',
  instructor: 'Instructor',
  student: 'Estudiante',
};

const MONGO_ENABLED = Boolean(import.meta.env.VITE_MONGO_URL && import.meta.env.VITE_MONGO_ANON_KEY);

const normalizeRole = (rawRole?: string | null): NormalizedRole => {
  if (!rawRole) return 'student';
  const normalized = rawRole.toString().toLowerCase().trim();

  if (['admin', 'administrador', 'administrator'].includes(normalized)) {
    return 'admin';
  }

  if (['instructor', 'teacher', 'coach', 'formador'].includes(normalized)) {
    return 'instructor';
  }

  return 'student';
};

const buildInitials = (name: string): string => {
  const tokens = name
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => token.charAt(0).toUpperCase());

  if (tokens.length === 0) return 'U';
  if (tokens.length === 1) return tokens[0];
  return `${tokens[0]}${tokens[1]}`;
};

const fallbackNameFromEmail = (email: string | undefined | null): string => {
  if (!email) return 'Usuario';
  const [localPart] = email.split('@');
  if (!localPart) return 'Usuario';
  return localPart
    .split(/[._-]+/)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(' ');
};

const extractMetadataName = (user: any): string | undefined => {
  const candidates = [
    user?.user_metadata?.full_name,
    user?.user_metadata?.nombre,
    user?.user_metadata?.name,
    user?.user_metadata?.display_name,
    user?.user_metadata?.first_name && `${user?.user_metadata?.first_name} ${user?.user_metadata?.last_name ?? ''}`,
    user?.user_metadata?.firstName && `${user?.user_metadata?.firstName} ${user?.user_metadata?.lastName ?? ''}`,
  ];

  return candidates.find((candidate) => typeof candidate === 'string' && candidate.trim().length > 0)?.trim();
};

const extractUserRole = (user: any): NormalizedRole => {
  const candidates = [
    user?.user_metadata?.role,
    user?.user_metadata?.rol,
    user?.app_metadata?.role,
    user?.app_metadata?.rol,
    user?.role,
    user?.rol,
  ];

  const matched = candidates.find((candidate) => typeof candidate === 'string' && candidate.trim().length > 0);
  return normalizeRole(matched ?? undefined);
};

export const useUserIdentity = (): IdentityState => {
  const { user } = useAuth();
  const [identity, setIdentity] = useState<IdentityState>(() => ({
    displayName: 'Usuario',
    email: '',
    normalizedRole: 'student',
    roleLabel: ROLE_LABELS.student,
    initials: 'U',
    loading: Boolean(user),
  }));

  const baseEmail = useMemo(() => user?.email ?? '', [user?.email]);

  useEffect(() => {
    if (!user) {
      setIdentity({
        displayName: 'Usuario',
        email: '',
        normalizedRole: 'student',
        roleLabel: ROLE_LABELS.student,
        initials: 'U',
        loading: false,
      });
      return;
    }

    const metadataName = extractMetadataName(user);
    const normalizedRole = extractUserRole(user);
    const displayName = metadataName ?? fallbackNameFromEmail(baseEmail);

    setIdentity({
      displayName,
      email: baseEmail,
      normalizedRole,
      roleLabel: ROLE_LABELS[normalizedRole],
      initials: buildInitials(displayName),
      loading: metadataName ? false : MONGO_ENABLED,
    });

    if (metadataName || !MONGO_ENABLED) {
      return;
    }

    let isCancelled = false;

    const fetchProfile = async () => {
      try {
        const { data, error } = await mongo
          .from('users')
          .select(
            'id, nombre, full_name, first_name, paternal_last_name, maternal_last_name, role, rol, email'
          )
          .eq('id', user.id)
          .maybeSingle();

        if (isCancelled) return;

        if (error || !data) {
          setIdentity((current) => ({
            ...current,
            loading: false,
          }));
          return;
        }

        const fetchedNameCandidates = [
          data.nombre,
          data.full_name,
          data.first_name && `${data.first_name} ${data.paternal_last_name ?? ''} ${data.maternal_last_name ?? ''}`,
        ];

        const fetchedName = fetchedNameCandidates
          .find((candidate) => typeof candidate === 'string' && candidate.trim().length > 0)
          ?.trim();

        const resolvedName = fetchedName ?? displayName;
        const resolvedRole = normalizeRole(data.role ?? data.rol ?? identity.normalizedRole);

        setIdentity({
          displayName: resolvedName,
          email: data.email ?? baseEmail,
          normalizedRole: resolvedRole,
          roleLabel: ROLE_LABELS[resolvedRole],
          initials: buildInitials(resolvedName),
          loading: false,
        });
      } catch (error) {
        console.warn('[useUserIdentity] No se pudo cargar el perfil del usuario:', error);
        if (!isCancelled) {
          setIdentity((current) => ({
            ...current,
            loading: false,
          }));
        }
      }
    };

    fetchProfile();

    return () => {
      isCancelled = true;
    };
  }, [user, baseEmail]);

  return identity;
};
