/* eslint-disable react-refresh/only-export-components */
// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { mongo } from "../lib/mongo"; // ajusta si tu cliente está en otra ruta
import { initialTablesSnapshot } from "../lib/mockDatabase";

type SignUpPayload = {
  email: string;
  password: string;
  firstName: string;
  paternalLastName: string;
  maternalLastName?: string;
  phone?: string;
};

type AuthContextType = {
  user: any;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ user: any; error: any }>;
  signUp: (payload: SignUpPayload) => Promise<{ user: any; error: any }>;
  signOut: () => Promise<void>;
  getDashboardPath: () => string;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    const initSession = async () => {
      try {
        const { data, error } = await mongo.auth.getSession();
        if (error) {
          console.warn('⚠️ Failed to get session from backend:', error);
          // Fallback: restaurar usuario de localStorage si existe
          const offlineUserRaw = localStorage.getItem('ea_offline_user');
          if (offlineUserRaw) {
            const offlineUser = JSON.parse(offlineUserRaw);
            setUser(offlineUser);
            setLoading(false);
            return;
          }
        }
        if (data?.session && !ignore) {
          setUser(data.session.user);
          // Guardar usuario en localStorage para fallback offline
          localStorage.setItem('ea_offline_user', JSON.stringify(data.session.user));
        }
      } catch (error) {
        console.error('❌ Error initializing session:', error);
        // Fallback: restaurar usuario de localStorage si existe
        const offlineUserRaw = localStorage.getItem('ea_offline_user');
        if (offlineUserRaw) {
          const offlineUser = JSON.parse(offlineUserRaw);
          setUser(offlineUser);
          setLoading(false);
          return;
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    initSession();

    // suscripción a cambios de sesión
    const { data: listener } = mongo.auth.onAuthStateChange((_event, session) => {
      if (!ignore) {
        setUser(session?.user ?? null);
        // Actualiza el fallback offline
        if (session?.user) {
          localStorage.setItem('ea_offline_user', JSON.stringify(session.user));
        } else {
          localStorage.removeItem('ea_offline_user');
        }
      }
    });

    return () => {
      ignore = true;
      listener?.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await mongo.auth.signInWithPassword({ email, password });

    if (!error && data?.user) {
      console.log('🔐 SignIn successful - User data:', {
        email: data.user.email,
        role: data.user.user_metadata?.role,
        user_metadata: data.user.user_metadata,
        app_metadata: data.user.app_metadata
      });
      setUser(data.user);
      return { user: data.user, error: null };
    }

    const message = error?.message?.toLowerCase() ?? "";
    const isNetworkIssue = message.includes("failed to fetch") || message.includes("net::err_connection_refused");

    if (isNetworkIssue) {
      const normalizedEmail = email.trim().toLowerCase();
      const fallbackUser = initialTablesSnapshot.users.find(
        (u) => u.email?.toLowerCase() === normalizedEmail,
      );

      if (fallbackUser && fallbackUser.password === password) {
        const role = (fallbackUser.rol ?? "student").toString().toLowerCase();
        const offlineUser = {
          id: fallbackUser.id,
          email: fallbackUser.email,
          role,
          user_metadata: {
            role,
            full_name: fallbackUser.full_name ?? fallbackUser.nombre ?? fallbackUser.email,
            first_name:
              fallbackUser.nombre?.split(" ")[0] ?? fallbackUser.full_name?.split(" ")[0] ?? fallbackUser.email,
            paternal_last_name: fallbackUser.apellido_paterno ?? "",
            maternal_last_name: fallbackUser.apellido_materno ?? "",
            phone: fallbackUser.telefono ?? "",
          },
          app_metadata: { role },
        };

        setUser(offlineUser);
        return { user: offlineUser, error: null };
      }

      return { user: null, error: new Error("Correo o contraseña incorrectos") };
    }

    return { user: data?.user ?? null, error };
  };

  const signUp = async ({
    email,
    password,
    firstName,
    paternalLastName,
    maternalLastName,
    phone,
  }: SignUpPayload) => {
    const fullName = [firstName, paternalLastName, maternalLastName]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    const { data, error } = await mongo.auth.signUp({
      email,
      password,
      options: {
        data: {
          role: 'student',
          full_name: fullName,
          first_name: firstName,
          paternal_last_name: paternalLastName,
          maternal_last_name: maternalLastName ?? '',
          phone: phone ?? '',
        },
      },
    });
    return { user: data?.user, error };
  };

  const signOut = async () => {
    try {
      await mongo.auth.signOut();
    } catch (error) {
      console.warn("Sign out fallback", error);
    } finally {
      setUser(null);
    }
  };

  /**
   * Refresca la sesión actual desde el backend
   * Útil después de cambios de rol en el admin panel
   */
  const refreshSession = async () => {
    const { data } = await mongo.auth.getSession();
    if (data?.session) {
      setUser(data.session.user);
    }
  };

  /**
   * Obtiene la ruta del dashboard basada en el rol del usuario
   * Busca el rol en múltiples ubicaciones posibles en el objeto user
   * @param targetUser - Usuario a verificar (opcional, usa el state si no se provee)
   */
  const getDashboardPath = (targetUser?: any): string => {
    const userToCheck = targetUser || user;
    
    if (!userToCheck) {
      console.log('⚠️ getDashboardPath: No user found, returning /student');
      return '/student';
    }

    // Buscar rol en múltiples ubicaciones posibles (prioritizando user_metadata)
    const role = (
      userToCheck?.user_metadata?.role ||
      userToCheck?.user_metadata?.rol ||
      userToCheck?.app_metadata?.role ||
      userToCheck?.role ||
      userToCheck?.rol ||
      'student'
    ).toString().toLowerCase().trim();

    console.log('🔎 getDashboardPath calculation:', {
      rawRole: role,
      user_metadata_role: userToCheck?.user_metadata?.role,
      user_metadata_rol: userToCheck?.user_metadata?.rol,
      app_metadata_role: userToCheck?.app_metadata?.role,
      user_role: userToCheck?.role,
      user_rol: userToCheck?.rol,
      calculatedPath: role === 'admin' ? '/admin' : role === 'instructor' ? '/instructor' : '/student'
    });

    switch (role) {
      case 'admin':
        return '/admin';
      case 'instructor':
        return '/instructor';
      case 'student':
      default:
        return '/student';
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, getDashboardPath, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
