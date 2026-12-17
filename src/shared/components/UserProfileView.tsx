// src/shared/components/UserProfileView.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  FileText,
  ExternalLink,
  Edit,
  Calendar,
  Clock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mongo } from '../../lib/mongo';

export interface UserProfileData {
  id: string;
  nombre: string;
  email: string;
  rol: 'estudiante' | 'instructor' | 'admin';
  telefono?: string;
  empresa?: string;
  especializacion?: string;
  experiencia?: string;
  bio?: string;
  cv_url?: string;
  avatar_url?: string;
  created_at?: string;
  full_name?: string;
  
  // Campos adicionales para estudiantes
  years_experience?: number;
  specialization_area?: string;
  company?: string;
}

interface UserProfileViewProps {
  userId?: string;
  userData?: UserProfileData;
  onBack?: () => void;
  showEditButton?: boolean;
  compact?: boolean;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({
  userId,
  userData: initialData,
  onBack,
  showEditButton = false,
  compact = false,
}) => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<UserProfileData | null>(initialData || null);
  const [loading, setLoading] = useState(!initialData);

  useEffect(() => {
    if (!initialData && userId) {
      fetchUserData();
    }
  }, [userId, initialData]);

  const fetchUserData = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const { data, error } = await mongo
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      setUserData(data as UserProfileData);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (userData?.rol === 'instructor') {
      navigate('/instructor/profile/edit');
    } else if (userData?.rol === 'estudiante') {
      navigate('/student/profile/edit');
    } else {
      navigate('/profile/edit');
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">No se encontró el perfil</p>
        </div>
      </div>
    );
  }

  const getRoleBadgeColor = (rol: string) => {
    switch (rol) {
      case 'admin':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'instructor':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'estudiante':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getRoleLabel = (rol: string) => {
    switch (rol) {
      case 'admin':
        return 'Administrador';
      case 'instructor':
        return 'Instructor';
      case 'estudiante':
        return 'Estudiante';
      default:
        return rol;
    }
  };

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {userData.avatar_url ? (
              <img src={userData.avatar_url} alt={userData.nombre} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-bold text-xl">
                {(userData.full_name || userData.nombre).charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">
              {userData.full_name || userData.nombre}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{userData.email}</p>
            <div className="mt-2">
              <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(userData.rol)}`}>
                {getRoleLabel(userData.rol)}
              </span>
            </div>
          </div>
        </div>

        {(userData.especializacion || userData.specialization_area) && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <GraduationCap className="w-4 h-4 inline mr-2" />
              {userData.especializacion || userData.specialization_area}
            </p>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header con botón de regreso */}
      <div className="flex items-center justify-between">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium text-gray-900 dark:text-white">Volver</span>
        </motion.button>

        {showEditButton && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleEdit}
            className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span className="text-sm font-medium">Editar Perfil</span>
          </motion.button>
        )}
      </div>

      {/* Card Principal */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Banner */}
        <div className="h-32 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600"></div>

        {/* Perfil */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-16 mb-6">
            <div className="flex items-end gap-4">
              <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center overflow-hidden shadow-xl">
                {userData.avatar_url ? (
                  <img src={userData.avatar_url} alt={userData.nombre} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white font-bold text-4xl">
                    {(userData.full_name || userData.nombre).charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="mb-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {userData.full_name || userData.nombre}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">{userData.email}</p>
              </div>
            </div>

            <div className="mt-4 sm:mt-0">
              <span className={`inline-block px-4 py-2 text-sm font-semibold rounded-full ${getRoleBadgeColor(userData.rol)}`}>
                {getRoleLabel(userData.rol)}
              </span>
            </div>
          </div>

          {/* Información de Contacto */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <Mail className="w-5 h-5 text-orange-500 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400">Correo Electrónico</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{userData.email}</p>
              </div>
            </div>

            {userData.telefono && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Phone className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Teléfono</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{userData.telefono}</p>
                </div>
              </div>
            )}

            {(userData.empresa || userData.company) && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Briefcase className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Empresa</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{userData.empresa || userData.company}</p>
                </div>
              </div>
            )}

            {(userData.especializacion || userData.specialization_area) && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <GraduationCap className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Especialización</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {userData.especializacion || userData.specialization_area}
                  </p>
                </div>
              </div>
            )}

            {userData.years_experience && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Clock className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Años de Experiencia</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{userData.years_experience} años</p>
                </div>
              </div>
            )}

            {userData.created_at && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <Calendar className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Miembro desde</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(userData.created_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long' })}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Biografía / Experiencia */}
          {(userData.bio || userData.experiencia) && (
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-orange-500" />
                {userData.rol === 'instructor' ? 'Biografía Profesional' : 'Experiencia'}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                {userData.bio || userData.experiencia}
              </p>
            </div>
          )}

          {/* CV / Portafolio */}
          {userData.cv_url && (
            <div className="mt-4">
              <a
                href={userData.cv_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="text-sm font-medium">Ver CV / Portafolio</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
