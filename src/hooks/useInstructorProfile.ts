import { useEffect, useState } from "react";
import { mongo } from "@/lib/mongo";

type InstructorProfile = {
  user_id: string;
  display_name: string | null;
  telefono: string | null;
  empresa: string | null;
  especializacion: string | null;
  experiencia: string | null;
  bio: string | null;
  email: string | null;
};

export function useInstructorProfile() {
  const [authUser, setAuthUser] = useState<any>(null);
  const [profile, setProfile] = useState<InstructorProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await mongo.auth.getUser();
      setAuthUser(user);

      if (user) {
        // si no hay fila, maybeSingle() no lanza error
        const { data, error } = await mongo
          .from("instructores")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!error && data) setProfile(data);
      }

      setLoading(false);
    };

    fetchProfile();
  }, []);

  const saveProfile = async (updates: Partial<InstructorProfile>) => {
    if (!authUser) throw new Error("No hay usuario autenticado");

    // mapeo + UPSERT por user_id
    const payload: InstructorProfile = {
      user_id: authUser.id,
      display_name: updates.display_name ?? profile?.display_name ?? null,
      telefono: updates.telefono ?? profile?.telefono ?? null,
      empresa: updates.empresa ?? profile?.empresa ?? null,
      especializacion: updates.especializacion ?? profile?.especializacion ?? null,
      experiencia: updates.experiencia ?? profile?.experiencia ?? null,
      bio: updates.bio ?? profile?.bio ?? null,
      email: authUser.email ?? profile?.email ?? null,
    };

    const { data, error } = await mongo
      .from("instructores")
      .upsert(payload, { onConflict: "user_id" })
      .select()
      .single();

    if (error) throw error;
    setProfile(data);
    return data;
  };

  return { authUser, profile, loading, saveProfile };
}
