// =============================================================
// ENFORCER ACADEMY - Configuración de Instructor (con Mongo)
// Compatible con tu Dashboard actual
// =============================================================

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { mongo } from "../../lib/mongo";
import { ArrowLeft, Save, Sun, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Settings: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Cargar datos actuales
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const { data } = await mongo
        .from("instructor_profiles")
        .select("full_name, bio")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setFullName(data.full_name || "");
        setBio(data.bio || "");
      }
      setLoading(false);
    };
    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await mongo
      .from("instructor_profiles")
      .update({ full_name: fullName, bio })
      .eq("user_id", user.id);
    if (error) setMessage("❌ Error al guardar cambios");
    else setMessage("✅ Perfil actualizado correctamente");
    setSaving(false);
  };

  if (loading)
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "dark" ? "bg-[#0D0D0D]" : "bg-[#F9FAFB]"
        }`}
      >
        <p className="text-gray-400">Cargando configuración...</p>
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`min-h-screen p-10 transition-colors ${
        theme === "dark" ? "bg-[#0D0D0D] text-gray-100" : "bg-[#F9FAFB] text-gray-900"
      }`}
    >
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className={`flex items-center px-4 py-2 rounded-lg font-semibold ${
              theme === "dark"
                ? "text-gray-400 hover:bg-gray-800"
                : "text-gray-700 hover:bg-gray-200"
            }`}
          >
            <ArrowLeft size={16} className="mr-2" /> Volver
          </button>

          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl ${
              theme === "dark"
                ? "bg-gray-800 text-yellow-400"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <h1 className="text-3xl font-bold">Configuración del Instructor</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Actualiza tu información profesional o tus preferencias de visualización.
        </p>

        <div
          className={`rounded-2xl shadow-lg p-8 border ${
            theme === "dark" ? "bg-[#111111] border-gray-800" : "bg-white border-gray-200"
          }`}
        >
          <div className="space-y-6">
            <div>
              <label className="block font-semibold mb-2">Nombre completo</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#E05A2A] bg-transparent border-gray-300 dark:border-gray-700"
              />
            </div>

            <div>
              <label className="block font-semibold mb-2">Biografía profesional</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#E05A2A] bg-transparent border-gray-300 dark:border-gray-700"
              />
            </div>

            {message && (
              <p className="text-sm font-medium text-[#E05A2A]">{message}</p>
            )}

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-[#E05A2A] to-orange-500 text-white font-semibold rounded-xl shadow-md"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Settings;
