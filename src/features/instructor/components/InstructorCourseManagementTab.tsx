// src/features/instructor/components/InstructorCourseManagementTab.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusCircle, 
  Pencil, 
  Trash2, 
  Upload, 
  Download,
  Search,
  Filter,
  Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { CourseCreationPanel } from './CourseCreationPanel';

interface Course {
  _id?: string;
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  imageUrl?: string;
  price: number;
  duration: string;
  difficulty: string;
  category: string;
  modality: string;
  studentCount?: number;
  students?: number;
  isPublished: boolean;
  instructor?: {
    _id: string;
    firstName: string;
    surname1: string;
  };
}

interface InstructorCourseManagementTabProps {
  className?: string;
}

export const InstructorCourseManagementTab: React.FC<InstructorCourseManagementTabProps> = ({ className = '' }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [showCreationPanel, setShowCreationPanel] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Obtener cursos del instructor
  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
      
      const response = await fetch(`${API_BASE_URL}/courses`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      } else {
        toast.error('Error al cargar cursos');
      }
    } catch (error) {
      console.error('Error al obtener cursos:', error);
      toast.error('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = () => {
    setEditingCourse(null);
    setShowCreationPanel(true);
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setShowCreationPanel(true);
  };

  const handleDeleteCourse = async (courseId: string, courseTitle: string) => {
    if (!window.confirm(`¿Estás seguro de que quieres eliminar el curso "${courseTitle}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
      
      const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success('Curso eliminado exitosamente');
        setCourses(courses.filter(c => c._id !== courseId && c.id !== courseId));
      } else {
        const error = await response.json();
        toast.error(error.message || 'Error al eliminar curso');
      }
    } catch (error) {
      console.error('Error al eliminar curso:', error);
      toast.error('Error al conectar con el servidor');
    }
  };

  const handleTogglePublish = async (courseId: string) => {
    try {
      const token = localStorage.getItem('authToken');
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
      
      const response = await fetch(`${API_BASE_URL}/courses/${courseId}/publish`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const updatedCourse = data.course;
        
        setCourses(courses.map(c => 
          (c._id === courseId || c.id === courseId) 
            ? { ...c, isPublished: updatedCourse.isPublished } 
            : c
        ));
        
        toast.success(updatedCourse.isPublished ? 'Curso publicado' : 'Curso despublicado');
      } else {
        const error = await response.json();
        toast.error(error.message || 'Error al cambiar estado del curso');
      }
    } catch (error) {
      console.error('Error al cambiar estado del curso:', error);
      toast.error('Error al conectar con el servidor');
    }
  };

  const handleSaveCourse = async (courseData: any) => {
    try {
      // Mapear el curso a nuestro formato
      const mappedCourse: Course = {
        _id: courseData._id,
        id: courseData._id || courseData.id,
        title: courseData.title,
        description: courseData.description,
        coverImage: courseData.coverImage || courseData.imageUrl,
        price: courseData.price,
        duration: courseData.duration,
        difficulty: courseData.difficulty || courseData.level,
        category: courseData.category,
        modality: courseData.modality,
        studentCount: courseData.students || courseData.studentCount || 0,
        isPublished: courseData.isPublished || false,
        instructor: courseData.instructor,
      };

      if (editingCourse) {
        setCourses(courses.map(c => (c._id === courseData._id || c.id === courseData.id) ? mappedCourse : c));
      } else {
        setCourses([...courses, mappedCourse]);
      }
      
      setShowCreationPanel(false);
      setEditingCourse(null);
      toast.success(editingCourse ? 'Curso actualizado' : 'Curso creado');
    } catch (error) {
      console.error('Error al procesar curso:', error);
      toast.error('Error al guardar curso');
    }
  };

  // Filtrar cursos
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || 
                          (filterStatus === 'published' && course.isPublished) ||
                          (filterStatus === 'draft' && !course.isPublished);
    return matchesSearch && matchesStatus;
  });

  if (showCreationPanel) {
    return (
      <CourseCreationPanel
        existingCourse={editingCourse}
        onClose={() => {
          setShowCreationPanel(false);
          setEditingCourse(null);
        }}
        onSave={handleSaveCourse}
      />
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header con acciones */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Gestión de Cursos</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {filteredCourses.length} curso{filteredCourses.length !== 1 ? 's' : ''} encontrado{filteredCourses.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        <button
          onClick={handleCreateCourse}
          className="flex items-center gap-2 px-4 py-2 bg-[#E05A2A] hover:bg-[#C54A1A] text-white font-semibold rounded-lg shadow-md transition-colors"
        >
          <PlusCircle className="w-5 h-5" />
          Crear Curso
        </button>
      </div>

      {/* Filtros y búsqueda */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar cursos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
          >
            <option value="all">Todos</option>
            <option value="published">Publicados</option>
            <option value="draft">Borradores</option>
          </select>
        </div>
      </div>

      {/* Lista de cursos */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-[#E05A2A]" />
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            {searchTerm || filterStatus !== 'all' 
              ? 'No se encontraron cursos con los filtros aplicados' 
              : 'No tienes cursos creados aún'}
          </p>
          {!searchTerm && filterStatus === 'all' && (
            <button
              onClick={handleCreateCourse}
              className="mt-4 text-[#E05A2A] hover:text-[#C54A1A] font-semibold"
            >
              Crear tu primer curso
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredCourses.map((course, index) => (
              <motion.div
                key={course._id || course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4">
                  {/* Imagen del curso */}
                  <div className="w-full md:w-48 h-32 flex-shrink-0">
                    <img 
                      src={course.coverImage || course.imageUrl || '/placeholder-course.png'} 
                      alt={course.title}
                      className="w-full h-full object-cover rounded-md"
                    />
                  </div>

                  {/* Información del curso */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">
                          {course.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {course.description}
                        </p>
                      </div>
                      
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${
                        course.isPublished 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {course.isPublished ? '✓ Publicado' : '○ Borrador'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-3">
                      <span>👥 {course.studentCount || course.students || 0} estudiantes</span>
                      <span>⏱️ {course.duration || '1 hora'}</span>
                      <span>💰 ${course.price || 0} MXN</span>
                      <span className="capitalize">📊 {course.difficulty || 'Principiante'}</span>
                    </div>
                  </div>

                  {/* Botones de acción */}
                  <div className="flex flex-wrap md:flex-col gap-2 flex-shrink-0">
                    {!course.isPublished && (course._id || course.id) && (
                      <button
                        onClick={() => handleTogglePublish(course._id || course.id)}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-md flex items-center gap-2 transition-colors"
                        title="Publicar curso"
                      >
                        <Upload className="w-4 h-4" />
                        Publicar
                      </button>
                    )}
                    
                    {course.isPublished && (course._id || course.id) && (
                      <button
                        onClick={() => handleTogglePublish(course._id || course.id)}
                        className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-semibold rounded-md flex items-center gap-2 transition-colors"
                        title="Despublicar curso"
                      >
                        <Download className="w-4 h-4" />
                        Despublicar
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleEditCourse(course)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md flex items-center gap-2 transition-colors"
                      title="Editar curso"
                    >
                      <Pencil className="w-4 h-4" />
                      Editar
                    </button>
                    
                    <button
                      onClick={() => handleDeleteCourse(course._id || course.id, course.title)}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-md flex items-center gap-2 transition-colors"
                      title="Eliminar curso"
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
