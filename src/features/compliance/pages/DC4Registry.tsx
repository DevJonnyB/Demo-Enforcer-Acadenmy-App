// ===============================================
// DC-4 REGISTRY - Registro de Agentes Capacitadores
// Formulario para registro de eventos de capacitación
// ===============================================

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FileCheck,
  Building2,
  Calendar,
  Users,
  Clock,
  Award,
  Send,
  Search
} from 'lucide-react';
import { complianceService, DC4Registry } from '../../../services/mock/compliance.service';
import { Chip } from '../../../shared/components/Chip';

export const DC4RegistryPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [registries, setRegistries] = useState<DC4Registry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    companyName: 'Enforcer Academy S.A. de C.V.',
    companyRFC: 'EAC150920XX1',
    eventType: 'CURSO' as 'CURSO' | 'CAPACITACION' | 'ADIESTRAMIENTO',
    courseName: '',
    duration: 0,
    modality: 'PRESENCIAL' as 'PRESENCIAL' | 'MIXTA' | 'DISTANCIA',
    participants: 0,
    startDate: '',
    endDate: '',
    instructorName: '',
    instructorCertification: '',
    registrationDate: new Date().toISOString().split('T')[0],
    status: 'REGISTRADO' as 'REGISTRADO' | 'EN_PROCESO' | 'FINALIZADO' | 'CANCELADO'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const registriesData = await complianceService.getAllDC4();
      setRegistries(registriesData);
    } catch (error) {
      console.error('Error cargando datos:', error);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.courseName.trim()) {
      newErrors.courseName = 'Nombre del curso es obligatorio';
    }
    if (formData.duration < 1) {
      newErrors.duration = 'La duración debe ser mayor a 0';
    }
    if (formData.participants < 1) {
      newErrors.participants = 'Debe haber al menos 1 participante';
    }
    if (!formData.startDate) {
      newErrors.startDate = 'Fecha de inicio es obligatoria';
    }
    if (!formData.endDate) {
      newErrors.endDate = 'Fecha de término es obligatoria';
    }
    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      newErrors.endDate = 'La fecha de término debe ser posterior a la de inicio';
    }
    if (!formData.instructorName.trim()) {
      newErrors.instructorName = 'Nombre del instructor es obligatorio';
    }
    if (!formData.instructorCertification.trim()) {
      newErrors.instructorCertification = 'Certificación del instructor es obligatoria';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      alert('❌ Por favor corrige los errores en el formulario');
      return;
    }

    setLoading(true);
    try {
      const dc4Data: Omit<DC4Registry, 'id' | 'createdAt' | 'updatedAt'> = {
        ...formData
      };

      await complianceService.createDC4(dc4Data);
      alert('✅ DC-4 registrado exitosamente');
      
      // Reset form
      setFormData({
        companyName: 'Enforcer Academy S.A. de C.V.',
        companyRFC: 'EAC150920XX1',
        eventType: 'CURSO',
        courseName: '',
        duration: 0,
        modality: 'PRESENCIAL',
        participants: 0,
        startDate: '',
        endDate: '',
        instructorName: '',
        instructorCertification: '',
        registrationDate: new Date().toISOString().split('T')[0],
        status: 'REGISTRADO'
      });
      
      loadInitialData();
    } catch (error) {
      alert('❌ Error al registrar DC-4');
    } finally {
      setLoading(false);
    }
  };

  const filteredRegistries = registries.filter(registry =>
    registry.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    registry.instructorName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <FileCheck className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Registro DC-4 - Agentes Capacitadores
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Registro de eventos de capacitación ante STPS
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulario */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Datos de la Empresa */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Building2 className="w-6 h-6 text-orange-500" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Agente Capacitador
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Razón Social
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      readOnly
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      RFC
                    </label>
                    <input
                      type="text"
                      value={formData.companyRFC}
                      readOnly
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Datos del Evento */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Award className="w-6 h-6 text-orange-500" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Datos del Evento
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Tipo de Evento *
                    </label>
                    <select
                      value={formData.eventType}
                      onChange={(e) => handleInputChange('eventType', e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="CURSO">Curso</option>
                      <option value="CAPACITACION">Capacitación</option>
                      <option value="ADIESTRAMIENTO">Adiestramiento</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Modalidad *
                    </label>
                    <select
                      value={formData.modality}
                      onChange={(e) => handleInputChange('modality', e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="PRESENCIAL">Presencial</option>
                      <option value="MIXTA">Mixta</option>
                      <option value="DISTANCIA">A distancia</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nombre del Curso *
                    </label>
                    <input
                      type="text"
                      value={formData.courseName}
                      onChange={(e) => handleInputChange('courseName', e.target.value)}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        errors.courseName
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                      placeholder="Manejo de Montacargas NOM-006-STPS"
                    />
                    {errors.courseName && (
                      <p className="mt-1 text-sm text-red-600">{errors.courseName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Clock className="inline w-4 h-4 mr-1" />
                      Duración (horas) *
                    </label>
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        errors.duration
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                      min="1"
                      placeholder="40"
                    />
                    {errors.duration && (
                      <p className="mt-1 text-sm text-red-600">{errors.duration}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Users className="inline w-4 h-4 mr-1" />
                      Participantes *
                    </label>
                    <input
                      type="number"
                      value={formData.participants}
                      onChange={(e) => handleInputChange('participants', parseInt(e.target.value))}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        errors.participants
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                      min="1"
                      placeholder="15"
                    />
                    {errors.participants && (
                      <p className="mt-1 text-sm text-red-600">{errors.participants}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="inline w-4 h-4 mr-1" />
                      Fecha de Inicio *
                    </label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => handleInputChange('startDate', e.target.value)}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        errors.startDate
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                    />
                    {errors.startDate && (
                      <p className="mt-1 text-sm text-red-600">{errors.startDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      <Calendar className="inline w-4 h-4 mr-1" />
                      Fecha de Término *
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        errors.endDate
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                    />
                    {errors.endDate && (
                      <p className="mt-1 text-sm text-red-600">{errors.endDate}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Datos del Instructor */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Award className="w-6 h-6 text-orange-500" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Instructor
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      value={formData.instructorName}
                      onChange={(e) => handleInputChange('instructorName', e.target.value)}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        errors.instructorName
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                      placeholder="Carlos Rodríguez"
                    />
                    {errors.instructorName && (
                      <p className="mt-1 text-sm text-red-600">{errors.instructorName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Certificación STPS *
                    </label>
                    <input
                      type="text"
                      value={formData.instructorCertification}
                      onChange={(e) => handleInputChange('instructorCertification', e.target.value)}
                      className={`w-full px-4 py-2 rounded-lg border ${
                        errors.instructorCertification
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-blue-500'
                      } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                      placeholder="CERT-STPS-2024-0456"
                    />
                    {errors.instructorCertification && (
                      <p className="mt-1 text-sm text-red-600">{errors.instructorCertification}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({
                    companyName: 'Enforcer Academy S.A. de C.V.',
                    companyRFC: 'EAC150920XX1',
                    eventType: 'CURSO',
                    courseName: '',
                    duration: 0,
                    modality: 'PRESENCIAL',
                    participants: 0,
                    startDate: '',
                    endDate: '',
                    instructorName: '',
                    instructorCertification: '',
                    registrationDate: new Date().toISOString().split('T')[0],
                    status: 'REGISTRADO'
                  })}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition"
                >
                  Limpiar
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                  {loading ? 'Registrando...' : 'Registrar DC-4'}
                </button>
              </div>
            </form>
          </div>

          {/* Lista de Registros */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Registros DC-4
                </h3>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {registries.length} total
                </span>
              </div>

              {/* Buscador */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              </div>

              {/* Lista */}
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {filteredRegistries.map(registry => (
                  <div
                    key={registry.id}
                    className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                        {registry.courseName}
                      </h4>
                      <Chip variant={registry.status === 'FINALIZADO' ? 'success' : 'warning'}>
                        {registry.status}
                      </Chip>
                    </div>
                    <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                      <p className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {registry.participants} participantes
                      </p>
                      <p className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {registry.duration} horas
                      </p>
                      <p className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(registry.startDate).toLocaleDateString('es-MX')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default DC4RegistryPage;
