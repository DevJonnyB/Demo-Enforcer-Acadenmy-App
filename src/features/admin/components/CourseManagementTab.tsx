import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, X, Edit2, Trash2, Eye, Download, FileText, Image as ImageIcon,
  Video, Plus, Search, AlertCircle
} from 'lucide-react';

interface CourseMedia {
  id: string;
  name: string;
  type: 'pdf' | 'video' | 'image' | 'document';
  size: number;
  uploadDate: string;
  thumbnail?: string;
}

interface Course {
  id: string;
  title: string;
  instructor: string;
  thumbnail: string;
  description: string;
  medias: CourseMedia[];
  status: 'draft' | 'published' | 'archived';
}

const MOCK_COURSES: Course[] = [
  {
    id: '1',
    title: 'Geología del Petróleo',
    instructor: 'Dr. Rafael Rodríguez',
    thumbnail: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=400&h=300&fit=crop',
    description: 'Conceptos fundamentales de geología petrolera',
    status: 'published',
    medias: [
      { id: 'm1', name: 'Introducción.pdf', type: 'pdf', size: 2.5, uploadDate: '2025-01-10', thumbnail: '' },
      { id: 'm2', name: 'Estructuras Geológicas.pdf', type: 'pdf', size: 3.8, uploadDate: '2025-01-12', thumbnail: '' },
      { id: 'm3', name: 'Video - Conceptos Básicos', type: 'video', size: 125.4, uploadDate: '2025-01-15', thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f70d504f0?w=200&h=150&fit=crop' },
    ],
  },
  {
    id: '2',
    title: 'Espacios Confinados - Avanzado',
    instructor: 'Ing. Saileth Cortez',
    thumbnail: 'https://images.unsplash.com/photo-1581092918269-8c828acc6f35?w=400&h=300&fit=crop',
    description: 'Capacitación avanzada en espacios confinados',
    status: 'published',
    medias: [
      { id: 'm4', name: 'Guía de Seguridad.pdf', type: 'pdf', size: 4.2, uploadDate: '2025-01-08', thumbnail: '' },
      { id: 'm5', name: 'Portada Curso.jpg', type: 'image', size: 0.8, uploadDate: '2025-01-05', thumbnail: 'https://images.unsplash.com/photo-1554958181-86f40a32a399?w=200&h=150&fit=crop' },
    ],
  },
  {
    id: '3',
    title: 'NOM-005: Sustancias Químicas',
    instructor: 'Dr. Milton Sedalh',
    thumbnail: 'https://images.unsplash.com/photo-1581092160562-40e08b57af37?w=400&h=300&fit=crop',
    description: 'Cumplimiento normativo NOM-005',
    status: 'draft',
    medias: [],
  },
];

export const CourseManagementTab: React.FC = () => {
  const [courses] = useState<Course[]>(MOCK_COURSES);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'published' | 'archived'>('all');
  const [dragActive, setDragActive] = useState(false);

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || course.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getMediaIcon = (type: CourseMedia['type']) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-red-500" />;
      case 'video':
        return <Video className="w-5 h-5 text-purple-500" />;
      case 'image':
        return <ImageIcon className="w-5 h-5 text-blue-500" />;
      case 'document':
        return <FileText className="w-5 h-5 text-orange-500" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Gestión de Cursos</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Administra portadas, multimedia y materiales</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2.5 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg hover:shadow-lg transition-shadow font-medium flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Nuevo Curso</span>
        </motion.button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar cursos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'draft', 'published', 'archived'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2.5 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                filterStatus === status
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {status === 'all' ? 'Todos' : status === 'draft' ? 'Borradores' : status === 'published' ? 'Publicados' : 'Archivados'}
            </button>
          ))}
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => (
          <motion.div
            key={course.id}
            whileHover={{ y: -4 }}
            className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-lg"
          >
            {/* Thumbnail */}
            <div className="relative h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden group">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button className="p-3 bg-white rounded-lg hover:bg-gray-100 transition-colors">
                  <Eye className="w-5 h-5 text-orange-600" />
                </button>
                <button className="p-3 bg-white rounded-lg hover:bg-gray-100 transition-colors">
                  <Edit2 className="w-5 h-5 text-blue-600" />
                </button>
              </div>
              <div className="absolute top-3 right-3 flex gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    course.status === 'published'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30'
                      : course.status === 'draft'
                      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-700'
                  }`}
                >
                  {course.status === 'published' ? 'Publicado' : course.status === 'draft' ? 'Borrador' : 'Archivado'}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-1 line-clamp-2">{course.title}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">{course.instructor}</p>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{course.description}</p>

              {/* Media Count */}
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <FileText className="w-4 h-4" />
                <span>{course.medias.length} archivos</span>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCourse(course)}
                  className="flex-1 px-3 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded-lg hover:bg-orange-200 dark:hover:bg-orange-900/40 font-medium text-sm transition-colors"
                >
                  Gestionar Medios
                </motion.button>
                <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Media Management Modal */}
      <AnimatePresence>
        {selectedCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedCourse(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{selectedCourse.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Gestionar multimedia y materiales</p>
                </div>
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Upload Area */}
                <div
                  onDragEnter={() => setDragActive(true)}
                  onDragLeave={() => setDragActive(false)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => setDragActive(false)}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    dragActive
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                      : 'border-gray-300 dark:border-gray-700 hover:border-orange-500'
                  }`}
                >
                  <Upload className="w-12 h-12 mx-auto mb-3 text-orange-600 dark:text-orange-500" />
                  <p className="font-semibold text-gray-900 dark:text-white mb-1">Arrastra archivos aquí</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">o haz clic para seleccionar</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">PDFs, imágenes, videos permitidos</p>
                </div>

                {/* Media List */}
                {selectedCourse.medias.length > 0 ? (
                  <div className="space-y-3">
                    <h4 className="font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-orange-600" />
                      <span>Archivos ({selectedCourse.medias.length})</span>
                    </h4>
                    <div className="space-y-2">
                      {selectedCourse.medias.map((media) => (
                        <motion.div
                          key={media.id}
                          whileHover={{ x: 4 }}
                          className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        >
                          <div className="flex items-center space-x-4 flex-1">
                            {media.thumbnail ? (
                              <img
                                src={media.thumbnail}
                                alt={media.name}
                                className="w-10 h-10 rounded object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded flex items-center justify-center">
                                {getMediaIcon(media.type)}
                              </div>
                            )}
                            <div className="flex-1">
                              <p className="font-medium text-gray-900 dark:text-white text-sm">{media.name}</p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                {formatFileSize(media.size * 1024 * 1024)} • {media.uploadDate}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors">
                              <Download className="w-4 h-4" />
                            </button>
                            <button className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-gray-600 dark:text-gray-400">No hay archivos cargados</p>
                  </div>
                )}

                {/* Footer */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 flex gap-3">
                  <button
                    onClick={() => setSelectedCourse(null)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
                  >
                    Cerrar
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                  >
                    Guardar Cambios
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
