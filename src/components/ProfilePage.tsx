import React, { useEffect, useState } from "react";
import { useInstructorProfile } from "@/hooks/useInstructorProfile";

type FormState = {
  nombre: string;
  telefono: string;
  empresa: string;
  especializacion: string;
  experiencia: string;
  bio: string;
  email: string;
};

const ProfilePage: React.FC = () => {
  const { authUser, profile, saveProfile } = useInstructorProfile();
  const [formData, setFormData] = useState<FormState>({
    nombre: "",
    telefono: "",
    empresa: "",
    especializacion: "",
    experiencia: "",
    bio: "",
    email: "",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        nombre: profile.display_name ?? "",
        telefono: profile.telefono ?? "",
        empresa: profile.empresa ?? "",
        especializacion: profile.especializacion ?? "",
        experiencia: profile.experiencia ?? "",
        bio: profile.bio ?? "",
        email: authUser?.email ?? "",
      });
    }
  }, [profile, authUser]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { email, ...safeUpdates } = formData;
    await saveProfile({
      display_name: safeUpdates.nombre,
      telefono: safeUpdates.telefono,
      empresa: safeUpdates.empresa,
      especializacion: safeUpdates.especializacion,
      experiencia: safeUpdates.experiencia,
      bio: safeUpdates.bio,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium">Nombre Completo</label>
          <input
            type="text"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Correo Electrónico</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            readOnly
            className="w-full border rounded-lg px-4 py-2 bg-gray-100 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Teléfono</label>
          <input
            type="text"
            name="telefono"
            value={formData.telefono}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Empresa</label>
          <input
            type="text"
            name="empresa"
            value={formData.empresa}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Área de Especialización</label>
          <select
            name="especializacion"
            value={formData.especializacion}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2"
          >
            <option value="">Seleccionar área</option>
            <option value="Geología">Geología</option>
            <option value="Ingeniería de Perforación">Ingeniería de Perforación</option>
            <option value="Producción">Producción</option>
            <option value="Refinería">Refinería</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Años de Experiencia</label>
          <select
            name="experiencia"
            value={formData.experiencia}
            onChange={handleChange}
            className="w-full border rounded-lg px-4 py-2"
          >
            <option value="">Seleccionar experiencia</option>
            <option value="0-2">0-2 años</option>
            <option value="3-5">3-5 años</option>
            <option value="6-10">6-10 años</option>
            <option value="10+">Más de 10 años</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Biografía Profesional</label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          rows={4}
          className="w-full border rounded-lg px-4 py-2"
        />
      </div>

      <div className="flex justify-end gap-4">
        <button
          type="submit"
          className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
        >
          Guardar Cambios
        </button>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-6 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default ProfilePage;
