import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  UserIcon,
  CameraIcon,
  CheckIcon,
  LinkIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { profileService, InstructorProfile } from '../../services/profile.service';
import toast from 'react-hot-toast';

const EditProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState<InstructorProfile>({
    user_id: '',
    nombre: '',
    telefono: '+52 ',
    empresa: '',
    especializacion: '',
    experiencia: '',
    bio: '',
    cv_url: '',
    avatar_url: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) {
      navigate('/auth/login');
      return;
    }

    const userRole = user.rol || user.user_metadata?.role || 'estudiante';
    if (userRole !== 'instructor') {
      navigate('/dashboard');
      return;
    }

    loadProfile();
  }, [user, navigate]);

  const loadProfile = async () => {
    if (!user) return;
    
    try {
      const profileData = await profileService.getInstructorProfile(user.id);
      if (profileData) {
        setProfile(profileData);
      } else {
        // Set default values from user metadata
        setProfile({
          user_id: user.id,
          nombre: user.user_metadata?.full_name || '',
          telefono: user.user_metadata?.phone || '+52 ',
          empresa: user.user_metadata?.company || '',
          especializacion: user.user_metadata?.specialization || '',
          experiencia: user.user_metadata?.experience || '',
          bio: user.user_metadata?.bio || '',
          cv_url: '',
          avatar_url: user.user_metadata?.avatar_url || ''
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Error al cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!profile.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    }

    if (!profile.telefono.trim() || profile.telefono === '+52 ') {
      newErrors.telefono = 'El teléfono es obligatorio';
    } else if (!/^\+52[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{4}$/.test(profile.telefono)) {
      newErrors.telefono = 'Formato sugerido: +52 999 123 4567';
    }

    if (profile.cv_url && !/^https?:\/\/.+/.test(profile.cv_url)) {
      newErrors.cv_url = 'URL inválida (debe comenzar con http:// o https://)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Solo se permiten imágenes');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('La imagen debe ser menor a 5MB');
      return;
    }

    setUploadingAvatar(true);

    try {
      const avatarUrl = await profileService.uploadAvatar(user.id, file);
      if (avatarUrl) {
        setProfile(prev => ({ ...prev, avatar_url: avatarUrl }));
        toast.success('Avatar actualizado');
      }
    } catch (error) {
      toast.error('Error al subir la imagen');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !user) return;

    setSaving(true);

    try {
      await profileService.updateInstructorProfile(user.id, profile);
      toast.success('Perfil actualizado correctamente');
      navigate('/instructor');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Error al actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-100 dark:bg-dark-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-orange border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-dark-900 dark:text-white">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-900 py-8">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/instructor')}
          className="flex items-center space-x-2 mb-6 px-4 py-2 bg-white dark:bg-dark-800 rounded-lg shadow-lg hover:shadow-xl transition-all"
        >
          <ArrowLeftIcon className="w-5 h-5 text-primary-orange" />
          <span className="text-dark-900 dark:text-white font-medium">Volver a Mi Portal</span>
        </motion.button>

        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-dark-800 rounded-xl p-8 shadow-lg"
          >
            <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-6">
              Editar Perfil de Instructor
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Avatar */}
              <div className="text-center">
                <div className="relative inline-block">
                  <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center overflow-hidden">
                    {profile.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserIcon className="w-12 h-12 text-gray-400" />
                    )}
                  </div>
                  
                  <label className="absolute bottom-0 right-0 w-8 h-8 bg-primary-orange rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-orange/90 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                      disabled={uploadingAvatar}
                    />
                    {uploadingAvatar ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <CameraIcon className="w-4 h-4 text-white" />
                    )}
                  </label>
                </div>
                <p className="text-gray-500 text-sm mt-2">
                  Haz clic en el ícono para cambiar tu foto
                </p>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={profile.nombre}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white ${
                      errors.nombre ? 'border-red-500' : 'border-light-300 dark:border-dark-700'
                    }`}
                    placeholder="Tu nombre completo"
                  />
                  {errors.nombre && <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    Teléfono *
                  </label>
                  <input
                    type="tel"
                    name="telefono"
                    value={profile.telefono}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white ${
                      errors.telefono ? 'border-red-500' : 'border-light-300 dark:border-dark-700'
                    }`}
                    placeholder="+52 999 123 4567"
                  />
                  {errors.telefono && <p className="text-red-500 text-sm mt-1">{errors.telefono}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    Empresa/Institución
                  </label>
                  <input
                    type="text"
                    name="empresa"
                    value={profile.empresa || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white"
                    placeholder="Empresa o institución actual"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    Especialización
                  </label>
                  <select
                    name="especializacion"
                    value={profile.especializacion || ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white"
                  >
                    <option value="">Seleccionar especialización</option>
                    <option value="Geología Petrolera">Geología Petrolera</option>
                    <option value="Ingeniería de Perforación">Ingeniería de Perforación</option>
                    <option value="Producción">Producción</option>
                    <option value="Refinería">Refinería</option>
                    <option value="Seguridad Industrial">Seguridad Industrial</option>
                    <option value="Petrofísica">Petrofísica</option>
                    <option value="Geofísica">Geofísica</option>
                    <option value="Ingeniería de Yacimientos">Ingeniería de Yacimientos</option>
                    <option value="Geoquímica">Geoquímica</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    Experiencia Profesional
                  </label>
                  <textarea
                    name="experiencia"
                    value={profile.experiencia || ''}
                    onChange={handleInputChange}
                    rows={3}
                    maxLength={300}
                    className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white resize-none"
                    placeholder="Resumen de tu experiencia profesional, empresas donde has trabajado, años de experiencia..."
                  />
                  <p className="text-gray-500 text-sm mt-1">
                    {profile.experiencia?.length || 0}/300 caracteres
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                    CV/Portafolio URL
                  </label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="url"
                      name="cv_url"
                      value={profile.cv_url || ''}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-4 py-3 bg-light-100 dark:bg-dark-900 border rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white ${
                        errors.cv_url ? 'border-red-500' : 'border-light-300 dark:border-dark-700'
                      }`}
                      placeholder="https://linkedin.com/in/tu-perfil o enlace a tu CV"
                    />
                  </div>
                  {errors.cv_url && <p className="text-red-500 text-sm mt-1">{errors.cv_url}</p>}
                  <p className="text-gray-500 text-sm mt-1">
                    Enlace a tu CV, LinkedIn, portafolio profesional, etc.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                  Biografía Profesional
                </label>
                <textarea
                  name="bio"
                  value={profile.bio || ''}
                  onChange={handleInputChange}
                  rows={5}
                  maxLength={800}
                  className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white resize-none"
                  placeholder="Describe tu trayectoria profesional, logros, certificaciones, áreas de expertise, metodología de enseñanza, etc."
                />
                <p className="text-gray-500 text-sm mt-1">
                  {profile.bio?.length || 0}/800 caracteres
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-6">
                <button
                  type="button"
                  onClick={() => navigate('/instructor')}
                  className="px-6 py-3 border border-light-300 dark:border-dark-700 text-dark-900 dark:text-white rounded-lg hover:bg-light-100 dark:hover:bg-dark-700 transition-colors"
                >
                  Cancelar
                </button>
                
                <motion.button
                  type="submit"
                  disabled={saving}
                  whileHover={{ scale: saving ? 1 : 1.02 }}
                  whileTap={{ scale: saving ? 1 : 0.98 }}
                  className="px-6 py-3 bg-gradient-to-r from-primary-orange to-primary-amber text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Guardando...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <CheckIcon className="w-5 h-5" />
                      <span>Guardar Cambios</span>
                    </div>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default EditProfilePage;