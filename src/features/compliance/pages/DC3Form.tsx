// ===============================================
// DC-3 FORM - Constancia de Competencias
// Formulario completo para emisión de DC-3 STPS
// ===============================================

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  User, 
  Calendar, 
  Clock, 
  Award, 
  Building2, 
  CheckCircle,
  Save,
  Send
} from 'lucide-react';
import { complianceService, DC3Certificate } from '../../../services/mock/compliance.service';
import { coursesService } from '../../../services/mock/courses.service';
import { instructorsService } from '../../../services/mock/instructors.service';

export const DC3Form: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<DC3Certificate[]>([]);

  const [formData, setFormData] = useState({
    // Datos del participante
    studentName: '',
    curp: '',
    rfc: '',
    email: '',
    phone: '',
    
    // Datos del curso
    courseId: '',
    courseName: '',
    duration: 0,
    startDate: '',
    endDate: '',
    
    // Datos del instructor
    instructorId: '',
    instructorName: '',
    instructorCertification: '',
    
    // Datos de la empresa
    companyName: 'Enforcer Academy S.A. de C.V.',
    companyRFC: 'EAC150920XX1',
    companyAddress: 'Av. Insurgentes Sur 1458, Col. Actipan, CDMX',
    
    // Competencias
    competencies: [] as string[],
    evaluationScore: 0,
    
    // Observaciones
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [coursesData, instructorsData, certificatesData] = await Promise.all([
        coursesService.getAll(),
        instructorsService.getAll(),
        complianceService.getAllDC3()
      ]);
      setCourses(coursesData);
      setInstructors(instructorsData);
      setCertificates(certificatesData);
    } catch (error) {
      console.error('Error cargando datos:', error);
    }
  };

  const validateCURP = (curp: string): boolean => {
    const curpRegex = /^[A-Z]{4}[0-9]{6}[HM][A-Z]{5}[0-9]{2}$/;
    return curpRegex.test(curp);
  };

  const validateRFC = (rfc: string): boolean => {
    const rfcRegex = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/;
    return rfcRegex.test(rfc);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Limpiar error del campo
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleCourseSelect = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (course) {
      setFormData(prev => ({
        ...prev,
        courseId,
        courseName: course.title,
        duration: course.duration || 40
      }));
    }
  };

  const handleInstructorSelect = (instructorId: string) => {
    const instructor = instructors.find(i => i.id === instructorId);
    if (instructor) {
      setFormData(prev => ({
        ...prev,
        instructorId,
        instructorName: instructor.name,
        instructorCertification: instructor.certification || 'CERT-STPS-2024-XXXX'
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validar participante
    if (!formData.studentName.trim()) {
      newErrors.studentName = 'Nombre del participante es obligatorio';
    }
    if (!formData.curp.trim()) {
      newErrors.curp = 'CURP es obligatorio';
    } else if (!validateCURP(formData.curp)) {
      newErrors.curp = 'CURP inválido';
    }
    if (formData.rfc && !validateRFC(formData.rfc)) {
      newErrors.rfc = 'RFC inválido';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email es obligatorio';
    }

    // Validar curso
    if (!formData.courseId) {
      newErrors.courseId = 'Debe seleccionar un curso';
    }
    if (!formData.startDate) {
      newErrors.startDate = 'Fecha de inicio es obligatoria';
    }
    if (!formData.endDate) {
      newErrors.endDate = 'Fecha de término es obligatoria';
    }
    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      newErrors.endDate = 'Fecha de término debe ser posterior a la de inicio';
    }

    // Validar instructor
    if (!formData.instructorId) {
      newErrors.instructorId = 'Debe seleccionar un instructor';
    }

    // Validar evaluación
    if (formData.evaluationScore < 70) {
      newErrors.evaluationScore = 'La calificación mínima es 70';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDraft = async () => {
    setLoading(true);
    try {
      // Generar folio temporal
      const folio = `DC3-DRAFT-${Date.now()}`;
      
      const draftData: Omit<DC3Certificate, 'id' | 'createdAt' | 'updatedAt'> = {
        folio,
        studentId: 'temp-' + Date.now(),
        studentName: formData.studentName,
        curp: formData.curp,
        courseId: formData.courseId,
        courseName: formData.courseName,
        duration: formData.duration,
        startDate: formData.startDate,
        endDate: formData.endDate,
        instructorId: formData.instructorId,
        instructorName: formData.instructorName,
        instructorCertification: formData.instructorCertification,
        companyName: formData.companyName,
        companyRFC: formData.companyRFC,
        status: 'PENDIENTE'
      };

      await complianceService.createDC3(draftData);
      alert('✅ Borrador guardado exitosamente');
      loadInitialData();
    } catch (error) {
      alert('❌ Error al guardar borrador');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      alert('❌ Por favor corrige los errores en el formulario');
      return;
    }

    setLoading(true);
    try {
      // Generar folio DC-3
      const year = new Date().getFullYear();
      const consecutive = (certificates.length + 1).toString().padStart(5, '0');
      const folio = `DC3-${year}-${consecutive}`;

      const dc3Data: Omit<DC3Certificate, 'id' | 'createdAt' | 'updatedAt'> = {
        folio,
        studentId: 'std-' + Date.now(),
        studentName: formData.studentName,
        curp: formData.curp,
        courseId: formData.courseId,
        courseName: formData.courseName,
        duration: formData.duration,
        startDate: formData.startDate,
        endDate: formData.endDate,
        instructorId: formData.instructorId,
        instructorName: formData.instructorName,
        instructorCertification: formData.instructorCertification,
        companyName: formData.companyName,
        companyRFC: formData.companyRFC,
        status: 'VALIDADO',
        issueDate: new Date().toISOString().split('T')[0],
        validUntil: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };

      const newCert = await complianceService.createDC3(dc3Data);
      alert(`✅ DC-3 creado exitosamente\nFolio: ${newCert.folio}`);
      
      // Resetear formulario
      setFormData({
        studentName: '',
        curp: '',
        rfc: '',
        email: '',
        phone: '',
        courseId: '',
        courseName: '',
        duration: 0,
        startDate: '',
        endDate: '',
        instructorId: '',
        instructorName: '',
        instructorCertification: '',
        companyName: 'Enforcer Academy S.A. de C.V.',
        companyRFC: 'EAC150920XX1',
        companyAddress: 'Av. Insurgentes Sur 1458, Col. Actipan, CDMX',
        competencies: [],
        evaluationScore: 0,
        notes: ''
      });
      
      loadInitialData();
    } catch (error) {
      alert('❌ Error al crear DC-3');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto"
      >
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Constancia de Competencias DC-3
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Formato oficial STPS para certificación de capacitación
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Datos del Participante */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-6">
              <User className="w-6 h-6 text-orange-500" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Datos del Participante
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  value={formData.studentName}
                  onChange={(e) => handleInputChange('studentName', e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.studentName
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                  placeholder="Juan Pérez García"
                />
                {errors.studentName && (
                  <p className="mt-1 text-sm text-red-600">{errors.studentName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  CURP *
                </label>
                <input
                  type="text"
                  value={formData.curp}
                  onChange={(e) => handleInputChange('curp', e.target.value.toUpperCase())}
                  maxLength={18}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.curp
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white uppercase`}
                  placeholder="PEGJ850415HDFRRL09"
                />
                {errors.curp && (
                  <p className="mt-1 text-sm text-red-600">{errors.curp}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  RFC (opcional)
                </label>
                <input
                  type="text"
                  value={formData.rfc}
                  onChange={(e) => handleInputChange('rfc', e.target.value.toUpperCase())}
                  maxLength={13}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.rfc
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white uppercase`}
                  placeholder="PEGJ850415XX1"
                />
                {errors.rfc && (
                  <p className="mt-1 text-sm text-red-600">{errors.rfc}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.email
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                  placeholder="juan.perez@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Teléfono (opcional)
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="55 1234 5678"
                />
              </div>
            </div>
          </div>

          {/* Datos del Curso */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-6">
              <Award className="w-6 h-6 text-orange-500" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Datos del Curso
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Curso *
                </label>
                <select
                  value={formData.courseId}
                  onChange={(e) => handleCourseSelect(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.courseId
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                >
                  <option value="">Seleccionar curso...</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.title} - {course.duration}hrs
                    </option>
                  ))}
                </select>
                {errors.courseId && (
                  <p className="mt-1 text-sm text-red-600">{errors.courseId}</p>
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

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Clock className="inline w-4 h-4 mr-1" />
                  Duración (horas)
                </label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  min="1"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Calificación *
                </label>
                <input
                  type="number"
                  value={formData.evaluationScore}
                  onChange={(e) => handleInputChange('evaluationScore', parseInt(e.target.value))}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.evaluationScore
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                  min="0"
                  max="100"
                  placeholder="85"
                />
                {errors.evaluationScore && (
                  <p className="mt-1 text-sm text-red-600">{errors.evaluationScore}</p>
                )}
              </div>
            </div>
          </div>

          {/* Datos del Instructor */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-6">
              <User className="w-6 h-6 text-orange-500" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Instructor
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Instructor *
                </label>
                <select
                  value={formData.instructorId}
                  onChange={(e) => handleInstructorSelect(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.instructorId
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-blue-500'
                  } focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white`}
                >
                  <option value="">Seleccionar instructor...</option>
                  {instructors.map(instructor => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.name} - {instructor.specialization}
                    </option>
                  ))}
                </select>
                {errors.instructorId && (
                  <p className="mt-1 text-sm text-red-600">{errors.instructorId}</p>
                )}
              </div>

              {formData.instructorCertification && (
                <div className="md:col-span-2">
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      <span className="text-sm font-medium text-green-900 dark:text-green-100">
                        Certificación STPS: {formData.instructorCertification}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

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

          {/* Observaciones */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Observaciones
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="Notas adicionales sobre el curso o certificación..."
            />
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              Guardar Borrador
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
              {loading ? 'Procesando...' : 'Emitir DC-3'}
            </button>
          </div>
        </form>

        {/* Lista de DC-3 Recientes */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            DC-3 Recientes
          </h3>
          <div className="space-y-3">
            {certificates.slice(0, 5).map(cert => (
              <div
                key={cert.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {cert.studentName}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {cert.courseName} - Folio: {cert.folio}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    cert.status === 'EMITIDO'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : cert.status === 'VALIDADO'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : cert.status === 'PENDIENTE'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}
                >
                  {cert.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default DC3Form;
