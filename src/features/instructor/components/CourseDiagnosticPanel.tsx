// ================================================
// ENFORCER ACADEMY - CourseDiagnosticPanel.tsx
// Panel de Diagnóstico e Intervención Académica
// Para identificar alumnos en riesgo y actuar
// ================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  AlertTriangle,
  TrendingDown,
  Clock,
  MessageSquare,
  Mail,
  BarChart3,
  Users,
  Star,
  CheckCircle,
  XCircle,
  Send,
  Search,
  Target,
  Activity
} from 'lucide-react';

// ====================================================================
// INTERFACES
// ====================================================================

interface Student {
  id: number;
  name: string;
  email: string;
  progress: number;
  score: number;
  lastActivity: string;
  daysInactive: number;
  status: 'active' | 'at-risk' | 'abandoned';
  moduleScores: { module: string; score: number }[];
}

interface Review {
  id: number;
  studentName: string;
  rating: number;
  comment: string;
  date: string;
  category: 'positive' | 'neutral' | 'negative';
}

interface ActivityScore {
  activity: string;
  averageScore: number;
  passRate: number;
  attempts: number;
  module: string;
}

interface CourseDiagnosticPanelProps {
  isOpen: boolean;
  onClose: () => void;
  courseData: {
    id: number;
    title: string;
    students: number;
    activeStudents: number;
    averageProgress: number;
    averageScore: number;
    completionRate: number;
    reviews: number;
    rating: number;
  };
}

// ====================================================================
// MOCK DATA GENERATORS
// ====================================================================

const generateStudentsData = (totalStudents: number, averageProgress: number): Student[] => {
  const students: Student[] = [];
  
  for (let i = 1; i <= totalStudents; i++) {
    const baseProgress = averageProgress + (Math.random() * 40 - 20);
    const progress = Math.max(0, Math.min(100, baseProgress));
    const daysInactive = progress < 20 ? Math.floor(Math.random() * 30) : Math.floor(Math.random() * 7);
    
    let status: 'active' | 'at-risk' | 'abandoned' = 'active';
    if (progress < 20 && daysInactive > 14) status = 'abandoned';
    else if (progress < 30 || daysInactive > 7) status = 'at-risk';
    
    students.push({
      id: i,
      name: `Alumno ${i}`,
      email: `alumno${i}@example.com`,
      progress: Math.round(progress),
      score: Math.round(60 + Math.random() * 35),
      lastActivity: daysInactive === 0 ? 'Hoy' : `Hace ${daysInactive} días`,
      daysInactive,
      status,
      moduleScores: [
        { module: 'Módulo 1', score: Math.round(70 + Math.random() * 25) },
        { module: 'Módulo 2', score: Math.round(60 + Math.random() * 30) },
        { module: 'Módulo 3', score: Math.round(65 + Math.random() * 30) },
        { module: 'Módulo 4', score: Math.round(70 + Math.random() * 25) }
      ]
    });
  }
  
  return students.sort((a, b) => {
    if (a.status === 'abandoned' && b.status !== 'abandoned') return -1;
    if (a.status === 'at-risk' && b.status === 'active') return -1;
    return b.daysInactive - a.daysInactive;
  });
};

const generateReviewsData = (totalReviews: number, rating: number): Review[] => {
  const reviews: Review[] = [];
  const comments = {
    positive: [
      'Excelente curso, muy práctico y bien explicado.',
      'Los simuladores son increíbles, me ayudaron mucho.',
      'El instructor responde rápido y aclara todas las dudas.',
      'Contenido actualizado y relevante para el trabajo.'
    ],
    neutral: [
      'Buen curso en general, pero algunos videos son largos.',
      'Me gustó el contenido, aunque podría tener más ejercicios.',
      'Cumplió con mis expectativas básicas.'
    ],
    negative: [
      'El audio de algunos videos se escucha mal.',
      'Faltan más ejemplos prácticos en el Módulo 2.',
      'La plataforma es lenta a veces.',
      'Esperaba más profundidad en algunos temas.'
    ]
  };
  
  for (let i = 1; i <= totalReviews; i++) {
    const reviewRating = Math.max(1, Math.min(5, Math.round(rating + (Math.random() * 2 - 1))));
    let category: 'positive' | 'neutral' | 'negative' = 'positive';
    let commentPool = comments.positive;
    
    if (reviewRating <= 2) {
      category = 'negative';
      commentPool = comments.negative;
    } else if (reviewRating === 3) {
      category = 'neutral';
      commentPool = comments.neutral;
    }
    
    reviews.push({
      id: i,
      studentName: `Alumno ${i}`,
      rating: reviewRating,
      comment: commentPool[Math.floor(Math.random() * commentPool.length)],
      date: `Hace ${Math.floor(Math.random() * 30)} días`,
      category
    });
  }
  
  return reviews;
};

const generateActivityScores = (averageScore: number): ActivityScore[] => {
  return [
    {
      activity: 'Examen Módulo 1',
      module: 'Módulo 1',
      averageScore: Math.round(averageScore + (Math.random() * 10 - 5)),
      passRate: Math.round(75 + Math.random() * 20),
      attempts: Math.floor(Math.random() * 50) + 20
    },
    {
      activity: 'Examen Módulo 2',
      module: 'Módulo 2',
      averageScore: Math.round(averageScore - 15 + (Math.random() * 10)),
      passRate: Math.round(55 + Math.random() * 20),
      attempts: Math.floor(Math.random() * 50) + 20
    },
    {
      activity: 'Quiz Práctico 1',
      module: 'Módulo 1',
      averageScore: Math.round(averageScore + (Math.random() * 10)),
      passRate: Math.round(80 + Math.random() * 15),
      attempts: Math.floor(Math.random() * 50) + 30
    },
    {
      activity: 'Simulador Final',
      module: 'Módulo 4',
      averageScore: Math.round(averageScore + (Math.random() * 10 - 5)),
      passRate: Math.round(70 + Math.random() * 20),
      attempts: Math.floor(Math.random() * 40) + 15
    },
    {
      activity: 'Ejercicio Práctico 2',
      module: 'Módulo 3',
      averageScore: Math.round(averageScore + (Math.random() * 10 - 5)),
      passRate: Math.round(75 + Math.random() * 20),
      attempts: Math.floor(Math.random() * 45) + 25
    }
  ].sort((a, b) => a.passRate - b.passRate);
};

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

export const CourseDiagnosticPanel: React.FC<CourseDiagnosticPanelProps> = ({
  isOpen,
  onClose,
  courseData
}) => {
  const [activeSection, setActiveSection] = useState<'students' | 'scores' | 'reviews'>('students');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'at-risk' | 'abandoned'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [showMessageModal, setShowMessageModal] = useState(false);

  // Generar datos mockeados
  const students = useMemo(() => 
    generateStudentsData(courseData.students, courseData.averageProgress),
    [courseData.students, courseData.averageProgress]
  );

  const reviews = useMemo(() => 
    generateReviewsData(courseData.reviews, courseData.rating),
    [courseData.reviews, courseData.rating]
  );

  const activityScores = useMemo(() => 
    generateActivityScores(courseData.averageScore),
    [courseData.averageScore]
  );

  // Filtrado de estudiantes
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
      const matchesSearch = searchTerm === '' || 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [students, filterStatus, searchTerm]);

  // Estadísticas de riesgo
  const riskStats = useMemo(() => {
    const atRisk = students.filter(s => s.status === 'at-risk').length;
    const abandoned = students.filter(s => s.status === 'abandoned').length;
    const lowProgress = students.filter(s => s.progress < 20).length;
    return { atRisk, abandoned, lowProgress };
  }, [students]);

  const handleToggleStudent = (studentId: number) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSendMessage = () => {
    if (selectedStudents.length === 0) {
      alert('⚠️ Selecciona al menos un estudiante para enviar el mensaje.');
      return;
    }
    alert(`✅ Mensaje enviado a ${selectedStudents.length} estudiante(s).`);
    setSelectedStudents([]);
    setShowMessageModal(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-6xl max-h-[90vh] bg-white dark:bg-[#0c1323] rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-slate-700/30"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] px-6 py-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Target className="w-6 h-6 text-white" />
                  <h2 className="text-2xl font-bold text-white">Panel de Diagnóstico</h2>
                </div>
                <p className="text-white/90 text-sm">{courseData.title}</p>
                <div className="flex items-center gap-4 mt-3 text-white/80 text-sm">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {courseData.students} estudiantes
                  </span>
                  <span className="flex items-center gap-1">
                    <Activity className="w-4 h-4" />
                    {courseData.averageProgress}% progreso promedio
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-current" />
                    {courseData.rating} rating
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-white" />
              </button>
            </div>

            {/* Alert Stats */}
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4 text-yellow-300" />
                  <span className="text-xs text-white/70">En Riesgo</span>
                </div>
                <p className="text-2xl font-bold text-white">{riskStats.atRisk}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <XCircle className="w-4 h-4 text-red-300" />
                  <span className="text-xs text-white/70">Abandonaron</span>
                </div>
                <p className="text-2xl font-bold text-white">{riskStats.abandoned}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingDown className="w-4 h-4 text-orange-300" />
                  <span className="text-xs text-white/70">Progreso Bajo</span>
                </div>
                <p className="text-2xl font-bold text-white">{riskStats.lowProgress}</p>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200 dark:border-slate-700/30 px-6">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveSection('students')}
                className={`px-4 py-3 font-medium transition-colors relative ${
                  activeSection === 'students'
                    ? 'text-[#E05A2A] dark:text-[#FF6B35]'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Alumnos en Riesgo
                </div>
                {activeSection === 'students' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35]"
                  />
                )}
              </button>
              <button
                onClick={() => setActiveSection('scores')}
                className={`px-4 py-3 font-medium transition-colors relative ${
                  activeSection === 'scores'
                    ? 'text-[#E05A2A] dark:text-[#FF6B35]'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Calificaciones
                </div>
                {activeSection === 'scores' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35]"
                  />
                )}
              </button>
              <button
                onClick={() => setActiveSection('reviews')}
                className={`px-4 py-3 font-medium transition-colors relative ${
                  activeSection === 'reviews'
                    ? 'text-[#E05A2A] dark:text-[#FF6B35]'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Reseñas ({courseData.reviews})
                </div>
                {activeSection === 'reviews' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35]"
                  />
                )}
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-300px)]">
            {/* SECCIÓN: ALUMNOS EN RIESGO */}
            {activeSection === 'students' && (
              <div className="space-y-4">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar por nombre o email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-[#1a2332]/90 border border-gray-300 dark:border-slate-700/30 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#E05A2A]/50"
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                    className="px-4 py-2.5 bg-gray-100 dark:bg-[#1a2332]/90 border border-gray-300 dark:border-slate-700/30 rounded-xl text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#E05A2A]/50"
                  >
                    <option value="all">Todos los estados</option>
                    <option value="active">Activos</option>
                    <option value="at-risk">En Riesgo</option>
                    <option value="abandoned">Abandonaron</option>
                  </select>
                  {selectedStudents.length > 0 && (
                    <motion.button
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      onClick={() => setShowMessageModal(true)}
                      className="px-4 py-2.5 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
                    >
                      <Send className="w-5 h-5" />
                      Enviar Recordatorio ({selectedStudents.length})
                    </motion.button>
                  )}
                </div>

                {/* Students List */}
                <div className="space-y-3">
                  {filteredStudents.map((student) => (
                    <motion.div
                      key={student.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-xl border transition-all ${
                        student.status === 'abandoned'
                          ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800/30'
                          : student.status === 'at-risk'
                          ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800/30'
                          : 'bg-white dark:bg-[#1a2332]/90 border-gray-200 dark:border-slate-700/30'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <input
                          type="checkbox"
                          checked={selectedStudents.includes(student.id)}
                          onChange={() => handleToggleStudent(student.id)}
                          className="mt-1 w-5 h-5 rounded border-gray-300 text-[#E05A2A] focus:ring-[#E05A2A]"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">{student.name}</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{student.email}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              {student.status === 'abandoned' && (
                                <span className="flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs font-medium rounded-lg">
                                  <XCircle className="w-3 h-3" />
                                  Abandonó
                                </span>
                              )}
                              {student.status === 'at-risk' && (
                                <span className="flex items-center gap-1 px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 text-xs font-medium rounded-lg">
                                  <AlertTriangle className="w-3 h-3" />
                                  En Riesgo
                                </span>
                              )}
                              {student.status === 'active' && (
                                <span className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium rounded-lg">
                                  <CheckCircle className="w-3 h-3" />
                                  Activo
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Progreso</p>
                              <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                  <div
                                    className={`h-full rounded-full ${
                                      student.progress < 20 ? 'bg-red-500' :
                                      student.progress < 50 ? 'bg-yellow-500' :
                                      'bg-green-500'
                                    }`}
                                    style={{ width: `${student.progress}%` }}
                                  />
                                </div>
                                <span className="text-sm font-semibold text-gray-900 dark:text-white">{student.progress}%</span>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Calificación</p>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">{student.score}%</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Última Actividad</p>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-gray-400" />
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">{student.lastActivity}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Días Inactivo</p>
                              <p className={`text-sm font-semibold ${
                                student.daysInactive > 14 ? 'text-red-600 dark:text-red-400' :
                                student.daysInactive > 7 ? 'text-yellow-600 dark:text-yellow-400' :
                                'text-green-600 dark:text-green-400'
                              }`}>
                                {student.daysInactive} días
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => alert(`📧 Enviando mensaje individual a ${student.name}`)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                          >
                            <Mail className="w-4 h-4" />
                            Enviar Mensaje Individual
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SECCIÓN: CALIFICACIONES */}
            {activeSection === 'scores' && (
              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/30 rounded-xl p-4">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    💡 Actividades con Menor Aprobación
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Las actividades listadas abajo tienen las tasas de aprobación más bajas. 
                    Si muchos estudiantes fallan en la misma evaluación, considera revisar el contenido o ajustar la dificultad.
                  </p>
                </div>

                {activityScores.map((activity, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white dark:bg-[#1a2332]/90 rounded-xl p-5 border border-gray-200 dark:border-slate-700/30"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white text-lg">{activity.activity}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{activity.module}</p>
                      </div>
                      <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg">
                        {activity.attempts} intentos
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Promedio de Calificación</span>
                          <span className="text-lg font-bold text-gray-900 dark:text-white">{activity.averageScore}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                          <div
                            className={`h-full rounded-full ${
                              activity.averageScore < 60 ? 'bg-red-500' :
                              activity.averageScore < 75 ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}
                            style={{ width: `${activity.averageScore}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Tasa de Aprobación</span>
                          <span className="text-lg font-bold text-gray-900 dark:text-white">{activity.passRate}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                          <div
                            className={`h-full rounded-full ${
                              activity.passRate < 60 ? 'bg-red-500' :
                              activity.passRate < 75 ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}
                            style={{ width: `${activity.passRate}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {activity.passRate < 70 && (
                      <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/30 rounded-lg">
                        <p className="text-sm text-yellow-800 dark:text-yellow-200 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>
                            Tasa de aprobación baja. Considera revisar la dificultad de esta actividad o reforzar el contenido del {activity.module}.
                          </span>
                        </p>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}

            {/* SECCIÓN: RESEÑAS */}
            {activeSection === 'reviews' && (
              <div className="space-y-4">
                {reviews.map((review, idx) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`p-4 rounded-xl border ${
                      review.category === 'negative'
                        ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800/30'
                        : review.category === 'neutral'
                        ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700/30'
                        : 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800/30'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">{review.studentName}</h4>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{review.date}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'text-yellow-500 fill-current'
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 italic">"{review.comment}"</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Message Modal */}
          {showMessageModal && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white dark:bg-[#0c1323] rounded-xl p-6 max-w-md w-full border border-gray-200 dark:border-slate-700/30"
              >
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Enviar Recordatorio
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Enviarás un mensaje de recordatorio a {selectedStudents.length} estudiante(s) seleccionado(s).
                </p>
                <textarea
                  placeholder="Escribe tu mensaje aquí..."
                  rows={4}
                  className="w-full p-3 border border-gray-300 dark:border-slate-700/30 rounded-xl bg-gray-50 dark:bg-[#1a2332]/90 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#E05A2A]/50 mb-4"
                  defaultValue="Hola, noté que hace tiempo no ingresas al curso. ¿Necesitas ayuda con algún tema? Estoy aquí para apoyarte."
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowMessageModal(false)}
                    className="flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSendMessage}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-5 h-5" />
                    Enviar
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
