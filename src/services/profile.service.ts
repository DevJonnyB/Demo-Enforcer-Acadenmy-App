// ================================================
// ENFORCER ACADEMY - profile.service.ts
// Manejo de perfiles (alumnos e instructores) con Mongo
// ================================================

import { mongo } from "../lib/mongo";

// ===== Tipos base =====
export interface StudentProfile {
  id?: string;
  user_id: string;
  nombre: string;
  telefono: string;
  empresa?: string;
  especialidad?: string;
  anos_experiencia?: number;
  bio?: string;
  avatar_url?: string;
  updated_at?: string;
}

export interface InstructorProfile {
  id?: string;
  user_id: string;
  nombre: string;
  telefono: string;
  empresa?: string;
  especializacion?: string;
  experiencia?: string;
  bio?: string;
  cv_url?: string;
  avatar_url?: string;
  updated_at?: string;
}

// ===== Servicio principal =====
export const profileService = {
  // 🔹 Obtener perfil de estudiante
  async getStudentProfile(userId: string): Promise<StudentProfile | null> {
    try {
      const { data, error } = await mongo
        .from("users")
        .select("*")
        .eq("id", userId)
        .maybeSingle(); // ✅ evita PGRST116

      if (error) {
        console.error("Error getting student profile:", error);
        return null;
      }

      if (!data) {
        console.warn("⚠️ No se encontró perfil del estudiante:", userId);
        return null;
      }

      return {
        user_id: data.id,
        nombre: data.nombre ?? data.full_name ?? "",
        telefono: data.phone ?? "",
        empresa: data.company ?? "",
        especialidad: data.specialization_area ?? "",
        anos_experiencia: data.years_experience ?? 0,
        bio: data.biography ?? "",
        avatar_url: data.avatar_url ?? "",
      };
    } catch (error) {
      console.error("❌ Error inesperado al obtener perfil del estudiante:", error);
      return null;
    }
  },

  // 🔹 Actualizar perfil de estudiante
  async updateStudentProfile(
    userId: string,
    profileData: Partial<StudentProfile>
  ): Promise<boolean> {
    try {
      const { error } = await mongo
        .from("users")
        .update({
          nombre: profileData.nombre ?? "",
          phone: profileData.telefono ?? "",
          company: profileData.empresa ?? "",
          specialization_area: profileData.especialidad ?? "",
          years_experience: profileData.anos_experiencia ?? 0,
          biography: profileData.bio ?? "",
          avatar_url: profileData.avatar_url ?? "",
        })
        .eq("id", userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Error updating student profile:", error);
      return false;
    }
  },

  // 🔹 Obtener perfil de instructor
  async getInstructorProfile(userId: string): Promise<InstructorProfile | null> {
    try {
      // Intentar primero desde tabla de instructores
      const { data: instructorData, error: instructorError } = await mongo
        .from("instructores")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(); // ✅ seguro

      if (instructorError) {
        console.warn("Instructor profile query warning:", instructorError.message);
      }

      if (instructorData) {
        return {
          user_id: userId,
          nombre: instructorData.nombre ?? "",
          telefono: instructorData.telefono ?? "",
          empresa: instructorData.empresa ?? "",
          especializacion: instructorData.area_especializacion ?? "",
          experiencia: instructorData.anios_experiencia?.toString() ?? "",
          bio: instructorData.biografia ?? "",
          cv_url: instructorData.cv_url ?? "",
          avatar_url: instructorData.avatar_url ?? "",
        };
      }

      // Fallback: obtener desde tabla users
      const { data: userData, error: userError } = await mongo
        .from("users")
        .select("*")
        .eq("id", userId)
        .maybeSingle(); // ✅ seguro

      if (userError) throw userError;

      if (!userData) {
        console.warn("⚠️ No se encontró usuario en tabla users:", userId);
        return null;
      }

      return {
        user_id: userId,
        nombre: userData.nombre ?? userData.full_name ?? "",
        telefono: userData.phone ?? "",
        empresa: userData.company ?? "",
        especializacion: userData.specialization ?? "",
        experiencia: userData.experience ?? "",
        bio: userData.bio ?? "",
        cv_url: "",
        avatar_url: userData.avatar_url ?? "",
      };
    } catch (error) {
      console.error("❌ Error al obtener perfil de instructor:", error);
      return null;
    }
  },

  // 🔹 Actualizar perfil de instructor
  async updateInstructorProfile(
    userId: string,
    profileData: Partial<InstructorProfile>
  ): Promise<boolean> {
    try {
      // Actualizar o crear en instructores
      const { error: instructorError } = await mongo
        .from("instructores")
        .upsert(
          {
            user_id: userId,
            nombre: profileData.nombre ?? "",
            telefono: profileData.telefono ?? "",
            empresa: profileData.empresa ?? "",
            area_especializacion: profileData.especializacion ?? "",
            anios_experiencia: profileData.experiencia
              ? parseInt(profileData.experiencia)
              : 0,
            biografia: profileData.bio ?? "",
          },
          { onConflict: "user_id" }
        );

      if (instructorError)
        console.error("Instructor table update error:", instructorError);

      // También actualizar tabla users
      const { error: userError } = await mongo
        .from("users")
        .update({
          nombre: profileData.nombre ?? "",
          phone: profileData.telefono ?? "",
          company: profileData.empresa ?? "",
          specialization: profileData.especializacion ?? "",
          experience: profileData.experiencia ?? "",
          bio: profileData.bio ?? "",
          avatar_url: profileData.avatar_url ?? "",
        })
        .eq("id", userId);

      if (userError) throw userError;
      return true;
    } catch (error) {
      console.error("Error updating instructor profile:", error);
      return false;
    }
  },

  // 🔹 Subir avatar (mock)
  async uploadAvatar(userId: string, file: File): Promise<string | null> {
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Simulación de carga
      await new Promise((r) => setTimeout(r, 1000));
      return `https://placeholder-storage.com/avatars/${fileName}`;
    } catch (error) {
      console.error("Error uploading avatar:", error);
      return null;
    }
  },

  // 🔹 Enviar tarea (mock)
  async submitAssignment(
    taskId: string,
    userId: string,
    submissionData: { files: File[]; urls: string[]; comments: string }
  ): Promise<boolean> {
    try {
      console.log("Submitting assignment:", { taskId, userId, submissionData });
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return true;
    } catch (error) {
      console.error("Error submitting assignment:", error);
      return false;
    }
  },

  // 🔹 Obtener detalles de tarea (mock)
  async getAssignmentDetails(taskId: string, userId: string): Promise<any> {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return {
        id: taskId,
        title: "Análisis de Cuenca Sedimentaria",
        course: "Geología del Petróleo",
        status: "graded",
        score: 85,
        maxScore: 100,
      };
    } catch (error) {
      console.error("Error getting assignment details:", error);
      return null;
    }
  },
};

// ===== Helpers =====

// 🔸 Formatear tamaño de archivo
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

// 🔸 Validar tipo de archivo
export const isValidFileType = (file: File, allowedTypes: string[]): boolean => {
  return allowedTypes.some(
    (type) =>
      file.name.toLowerCase().endsWith(type.toLowerCase()) ||
      file.type.includes(type.replace(".", ""))
  );
};
