import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  User,
  Camera,
  Check,
  Save,
  X,
  Phone,
  Mail,
  Building,
  MapPin,
  Briefcase,
  Calendar,
  Globe,
  Award,
  BookOpen,
  Target,
  Upload,
  AlertCircle,
  CheckCircle,
  Info
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { profileService, StudentProfile } from '../../services/profile.service';
import toast from 'react-hot-toast';

const EditProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState<StudentProfile>({
    user_id: '',
    nombre: '',
    telefono: '+52 ',
    empresa: '',
    especialidad: '',
    anos_experiencia: 0,
    bio: '',
    avatar_url: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [activeSection, setActiveSection] = useState('personal');

  const sections = [
    { id: 'personal', label: 'Personal', icon: User },
    { id: 'professional', label: 'Profesional', icon: Briefcase },
    { id: 'preferences', label: 'Preferencias', icon: Target }
  ];

  const specializations = [
    'Geología Petrolera',
    'Ingeniería de Perforación',
    'Producción',
    'Refinería',
    'Seguridad Industrial',
    'Petrofísica',
    'Geofísica',
    'Ingeniería de Yacimientos',
    'Geoquímica',
    'Mantenimiento Industrial',
    'Otro'
  ];

  useEffect(() => {
    if (!user) {
  navigate('/auth/login');
      return;
    }

    const userRole = user.rol || user.user_metadata?.role || 'estudiante';
    if (userRole !== 'estudiante') {
      navigate('/dashboard');
      return;
    }

    loadProfile();
  }, [user, navigate]);

  const loadProfile = async () => {
    if (!user) return;
    
    try {
      const profileData = await profileService.getStudentProfile(user.id);
      if (profileData) {
        setProfile(profileData);
      } else {
        setProfile({
          user_id: user.id,
          nombre: user.user_metadata?.full_name || '',
          telefono: user.user_metadata?.phone || '+52 ',
          empresa: user.user_metadata?.company || '',
          especialidad: user.user_metadata?.specialization || '',
          anos_experiencia: user.user_metadata?.years_experience || 0,
          bio: user.user_metadata?.bio || '',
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

    if (profile.bio && profile.bio.length > 500) {
      newErrors.bio = 'La biografía no puede exceder 500 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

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
      await profileService.updateStudentProfile(user.id, profile);
      setShowSuccessModal(true);
      setTimeout(() => {
        setShowSuccessModal(false);
        navigate('/alumno');
      }, 2000);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Error al actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const renderPersonalSection = () => (
    <div className="space-y-6">
      {/* Avatar Section */}
      <div className="text-center">
        <div className="relative inline-block">
          <div className="w-24 h-24 md:w-32 md:h-32 bg-gray-200 rounded-2xl flex items-center justify-center overflow-hidden shadow-lg">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-12 h-12 md:w-16 md:h-16 text-gray-400" />
            )}
          </div>
          
          <label className="absolute bottom-0 right-0 w-8 h-8 md:w-10 md:h-10 bg-[#E05A2A] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#E05A2A]/90 transition-colors shadow-lg">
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
              <Camera className="w-4 h-4 md:w-5 md:h-5 text-white" />
            )}
          </label>
        </div>
        <p className="text-gray-500 text-sm mt-3">
          Haz clic en el ícono para cambiar tu foto
        </p>
      </div>

      {/* Personal Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label className="block text-sm font-semibold text-[#1F1F1F] mb-2 flex items-center space-x-2">
            <User className="w-4 h-4 text-[#E05A2A]" />
            <span>Nombre Completo *</span>
          </label>
          <input
            type="text"
            name="nombre"
            value={profile.nombre}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent text-[#1F1F1F] transition-all ${
              errors.nombre ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
            }`}
            placeholder="Tu nombre completo"
          />
          {errors.nombre && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500 text-sm mt-1 flex items-center space-x-1"
            >
              <AlertCircle className="w-3 h-3" />
              <span>{errors.nombre}</span>
            </motion.p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1F1F1F] mb-2 flex items-center space-x-2">
            <Phone className="w-4 h-4 text-[#E05A2A]" />
            <span>Teléfono *</span>
          </label>
          <input
            type="tel"
            name="telefono"
            value={profile.telefono}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent text-[#1F1F1F] transition-all ${
              errors.telefono ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
            }`}
            placeholder="+52 999 123 4567"
          />
          {errors.telefono && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500 text-sm mt-1 flex items-center space-x-1"
            >
              <AlertCircle className="w-3 h-3" />
              <span>{errors.telefono}</span>
            </motion.p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-[#1F1F1F] mb-2 flex items-center space-x-2">
            <Mail className="w-4 h-4 text-gray-400" />
            <span>Correo Electrónico</span>
          </label>
          <input
            type="email"
            value={user?.email || ''}
            disabled
            className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
          />
          <p className="text-xs text-gray-500 mt-1 flex items-center space-x-1">
            <Info className="w-3 h-3" />
            <span>El email no se puede modificar</span>
          </p>
        </div>
      </div>
    </div>
  );

  const renderProfessionalSection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label className="block text-sm font-semibold text-[#1F1F1F] mb-2 flex items-center space-x-2">
            <Building className="w-4 h-4 text-[#E05A2A]" />
            <span>Empresa/Escuela</span>
          </label>
          <input
            type="text"
            name="empresa"
            value={profile.empresa || ''}
            onChange={handleInputChange}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent text-[#1F1F1F] hover:border-gray-300 transition-all"
            placeholder="Nombre de tu empresa o institución"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1F1F1F] mb-2 flex items-center space-x-2">
            <Award className="w-4 h-4 text-[#E05A2A]" />
            <span>Especialidad</span>
          </label>
          <select
            name="especialidad"
            value={profile.especialidad || ''}
            onChange={handleInputChange}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent text-[#1F1F1F] hover:border-gray-300 transition-all"
          >
            <option value="">Seleccionar especialidad</option>
            {specializations.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-[#1F1F1F] mb-2 flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-[#E05A2A]" />
            <span>Años de Experiencia</span>
          </label>
          <select
            name="anos_experiencia"
            value={profile.anos_experiencia || 0}
            onChange={handleInputChange}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent text-[#1F1F1F] hover:border-gray-300 transition-all"
          >
            <option value={0}>Sin experiencia</option>
            <option value={1}>1-2 años</option>
            <option value={3}>3-5 años</option>
            <option value={6}>6-10 años</option>
            <option value={11}>11-15 años</option>
            <option value={16}>16-20 años</option>
            <option value={21}>Más de 20 años</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-[#1F1F1F] mb-2 flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-[#E05A2A]" />
          <span>Biografía Profesional ({profile.bio?.length || 0}/500)</span>
        </label>
        <textarea
          name="bio"
          value={profile.bio || ''}
          onChange={handleInputChange}
          rows={4}
          maxLength={500}
          className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent text-[#1F1F1F] resize-none transition-all ${
            errors.bio ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
          }`}
          placeholder="Cuéntanos sobre tu experiencia, objetivos profesionales y áreas de interés..."
        />
        {errors.bio && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-500 text-sm mt-1 flex items-center space-x-1"
          >
            <AlertCircle className="w-3 h-3" />
            <span>{errors.bio}</span>
          </motion.p>
        )}
        <div className="flex justify-between items-center mt-2">
          <p className="text-xs text-gray-500">
            Describe tu trayectoria y objetivos profesionales
          </p>
          <span className={`text-xs font-medium ${
            (profile.bio?.length || 0) > 450 ? 'text-red-500' : 'text-gray-500'
          }`}>
            {profile.bio?.length || 0}/500
          </span>
        </div>
      </div>
    </div>
  );

  const renderPreferencesSection = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 md:p-6">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-blue-800 mb-1">Configuración de Notificaciones</h3>
            <p className="text-blue-700 text-sm">
              Personaliza cómo y cuándo quieres recibir notificaciones sobre tu progreso académico.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {[
          {
            id: 'progress_notifications',
            label: 'Notificaciones de progreso',
            description: 'Recibe actualizaciones cuando completes lecciones',
            enabled: true
          },
          {
            id: 'study_reminders',
            label: 'Recordatorios de estudio',
            description: 'Recordatorios diarios para mantener tu racha',
            enabled: true
          },
          {
            id: 'assignment_alerts',
            label: 'Alertas de tareas',
            description: 'Notificaciones sobre fechas límite de tareas',
            enabled: true
          },
          {
            id: 'forum_notifications',
            label: 'Actividad del foro',
            description: 'Notificaciones sobre respuestas a tus publicaciones',
            enabled: false
          },
          {
            id: 'marketing_emails',
            label: 'Emails promocionales',
            description: 'Información sobre nuevos cursos y ofertas',
            enabled: false
          }
        ].map((preference, index) => (
          <motion.div
            key={preference.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors"
          >
            <div className="flex-1">
              <div className="font-semibold text-[#1F1F1F] mb-1">{preference.label}</div>
              <div className="text-sm text-gray-600">{preference.description}</div>
            </div>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${
                preference.enabled ? 'bg-[#E05A2A]' : 'bg-gray-300'
              }`}
            >
              <motion.div
                className="w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm"
                animate={{
                  x: preference.enabled ? 26 : 2
                }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-[#E05A2A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Cargando perfil...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="md:hidden bg-gradient-to-r from-[#E05A2A] to-orange-500 text-white p-4 sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/alumno')}
            className="p-2 bg-white/20 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div>
            <h1 className="text-lg font-bold">Editar Perfil</h1>
            <p className="text-white/80 text-sm">Actualiza tu información</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 md:py-8">
        {/* Desktop Back Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/alumno')}
          className="hidden md:flex items-center space-x-2 mb-6 px-4 py-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-all"
        >
          <ArrowLeft className="w-5 h-5 text-[#E05A2A]" />
          <span className="text-[#1F1F1F] font-medium">Volver a Mi Panel</span>
        </motion.button>

        <div className="max-w-4xl mx-auto">
          {/* Desktop Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hidden md:block text-center mb-8"
          >
            <h1 className="text-3xl font-bold text-[#1F1F1F] mb-2">Editar Mi Perfil</h1>
            <p className="text-gray-600">Mantén tu información actualizada para una mejor experiencia</p>
          </motion.div>

          {/* Section Navigation - Mobile Optimized */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-6 overflow-hidden">
            <div className="flex overflow-x-auto">
              {sections.map((section, index) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                
                return (
                  <motion.button
                    key={section.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveSection(section.id)}
                    className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 md:py-4 font-semibold transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-[#E05A2A] text-white'
                        : 'text-gray-600 hover:text-[#E05A2A] hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 md:w-5 md:h-5" />
                    <span className="text-sm md:text-base">{section.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Form Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 md:p-8"
          >
            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {activeSection === 'personal' && renderPersonalSection()}
                  {activeSection === 'professional' && renderProfessionalSection()}
                  {activeSection === 'preferences' && renderPreferencesSection()}
                </motion.div>
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-8 mt-8 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => navigate('/alumno')}
                  className="w-full sm:w-auto px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancelar
                </button>
                
                <motion.button
                  type="submit"
                  disabled={saving}
                  whileHover={{ scale: saving ? 1 : 1.02 }}
                  whileTap={{ scale: saving ? 1 : 0.98 }}
                  className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-[#E05A2A] to-orange-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Guardando...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <Save className="w-5 h-5" />
                      <span>Guardar Cambios</span>
                    </div>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-2xl p-6 md:p-8 max-w-md w-full text-center shadow-2xl"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle className="w-8 h-8 text-green-500" />
              </motion.div>
              
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xl font-bold text-[#1F1F1F] mb-2"
              >
                ¡Perfil Actualizado!
              </motion.h3>
              
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-gray-600 mb-4"
              >
                Tus cambios han sido guardados correctamente
              </motion.p>

              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ delay: 0.5, duration: 2 }}
                className="w-full bg-gray-200 rounded-full h-1 mb-4"
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ delay: 0.5, duration: 2 }}
                  className="bg-[#E05A2A] h-1 rounded-full"
                />
              </motion.div>

              <p className="text-sm text-gray-500">Redirigiendo al panel...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EditProfilePage;