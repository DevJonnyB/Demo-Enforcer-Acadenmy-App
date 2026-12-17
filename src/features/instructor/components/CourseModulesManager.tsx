import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  FileText,
  Video,
  Download,
  ClipboardList,
  GraduationCap,
  Plus,
  Edit,
  Trash2,
  ChevronDown,
  ChevronRight,
  Save,
  X,
  Upload,
  Link as LinkIcon,
  CheckCircle,
} from 'lucide-react';
import { Course } from '../../../types/course';

interface Module {
  id: number;
  title: string;
  description: string;
  order: number;
  duration: string;
  isPublished: boolean;
  contents: ModuleContent[];
}

interface ModuleContent {
  id: number;
  type: 'video' | 'pdf' | 'reading' | 'quiz' | 'exam' | 'resource';
  title: string;
  description?: string;
  url?: string;
  file?: File;
  fileName?: string;
  fileUrl?: string;
  duration?: string;
  readingContent?: string;
  questions?: QuizQuestion[];
  isRequired: boolean;
  order: number;
}

interface QuizQuestion {
  id: number;
  question: string;
  type: 'multiple-choice' | 'true-false' | 'open';
  options?: string[];
  correctAnswer?: string | number;
  points: number;
}

interface CourseModulesManagerProps {
  course: Course;
  onClose: () => void;
  onSave: (modules: Module[]) => void;
}

export const CourseModulesManager: React.FC<CourseModulesManagerProps> = ({
  course,
  onClose,
  onSave,
}) => {
  // Mock data inicial
  const [modules, setModules] = useState<Module[]>([
    {
      id: 1,
      title: 'Introducción al Curso',
      description: 'Conceptos básicos y objetivos del curso',
      order: 1,
      duration: '2 horas',
      isPublished: true,
      contents: [
        {
          id: 1,
          type: 'video',
          title: 'Video de Bienvenida',
          description: 'Presentación del instructor y objetivos',
          url: 'https://example.com/video1.mp4',
          duration: '15 min',
          isRequired: true,
          order: 1,
        },
        {
          id: 2,
          type: 'reading',
          title: 'Material de Lectura',
          description: 'Introducción teórica',
          isRequired: true,
          order: 2,
        },
        {
          id: 3,
          type: 'quiz',
          title: 'Quiz de Diagnóstico',
          description: 'Evaluación inicial de conocimientos',
          questions: [],
          isRequired: false,
          order: 3,
        },
      ],
    },
  ]);

  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([1]));
  const [editingModule, setEditingModule] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState<{ moduleId: number; contentId: number } | null>(null);
  const [showAddModule, setShowAddModule] = useState(false);
  const [showAddContent, setShowAddContent] = useState<number | null>(null);

  const [newModule, setNewModule] = useState({
    title: '',
    description: '',
    duration: '',
  });

  const [newContent, setNewContent] = useState<Partial<ModuleContent>>({
    type: 'video',
    title: '',
    description: '',
    url: '',
    duration: '',
    isRequired: false,
    readingContent: '',
    questions: [],
  });

  const [editContent, setEditContent] = useState<Partial<ModuleContent> | null>(null);
  const [videoSource, setVideoSource] = useState<'url' | 'file'>('url');
  const [editVideoSource, setEditVideoSource] = useState<'url' | 'file'>('url');

  const toggleModule = (moduleId: number) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const handleAddModule = () => {
    if (!newModule.title.trim()) return;

    const newModuleObj: Module = {
      id: Date.now(),
      title: newModule.title,
      description: newModule.description,
      order: modules.length + 1,
      duration: newModule.duration,
      isPublished: false,
      contents: [],
    };

    setModules([...modules, newModuleObj]);
    setNewModule({ title: '', description: '', duration: '' });
    setShowAddModule(false);
  };

  const handleDeleteModule = (moduleId: number) => {
    if (confirm('¿Estás seguro de eliminar este módulo y todo su contenido?')) {
      setModules(modules.filter(m => m.id !== moduleId));
    }
  };

  const handleAddContent = (moduleId: number) => {
    if (!newContent.title?.trim()) return;

    const updatedModules = modules.map(module => {
      if (module.id === moduleId) {
        const newContentObj: ModuleContent = {
          id: Date.now(),
          type: newContent.type!,
          title: newContent.title!,
          description: newContent.description,
          url: newContent.url,
          duration: newContent.duration,
          isRequired: newContent.isRequired || false,
          order: module.contents.length + 1,
          file: newContent.file,
          fileName: newContent.fileName,
          fileUrl: newContent.fileUrl,
          readingContent: newContent.readingContent,
          questions: newContent.type === 'quiz' || newContent.type === 'exam' ? (newContent.questions || []) : undefined,
        };

        return {
          ...module,
          contents: [...module.contents, newContentObj],
        };
      }
      return module;
    });

    setModules(updatedModules);
    setNewContent({
      type: 'video',
      title: '',
      description: '',
      url: '',
      duration: '',
      isRequired: false,
      readingContent: '',
      questions: [],
    });
    setVideoSource('url');
    setShowAddContent(null);
  };

  const handleDeleteContent = (moduleId: number, contentId: number) => {
    if (confirm('¿Estás seguro de eliminar este contenido?')) {
      const updatedModules = modules.map(module => {
        if (module.id === moduleId) {
          return {
            ...module,
            contents: module.contents.filter(c => c.id !== contentId),
          };
        }
        return module;
      });
      setModules(updatedModules);
    }
  };

  const handleEditContent = (moduleId: number, contentId: number) => {
    const module = modules.find(m => m.id === moduleId);
    const content = module?.contents.find(c => c.id === contentId);
    if (content) {
      setEditContent({ ...content });
      setEditingContent({ moduleId, contentId });
    }
  };

  const handleUpdateContent = (moduleId: number, contentId: number) => {
    if (!editContent?.title?.trim()) return;

    const updatedModules = modules.map(module => {
      if (module.id === moduleId) {
        return {
          ...module,
          contents: module.contents.map(content => {
            if (content.id === contentId) {
              return {
                ...content,
                title: editContent.title!,
                description: editContent.description,
                url: editContent.url,
                duration: editContent.duration,
                isRequired: editContent.isRequired || false,
                file: editContent.file,
                fileName: editContent.fileName,
                fileUrl: editContent.fileUrl,
                readingContent: editContent.readingContent,
                questions: editContent.questions,
              };
            }
            return content;
          }),
        };
      }
      return module;
    });

    setModules(updatedModules);
    setEditingContent(null);
    setEditContent(null);
  };

  const handleCancelEdit = () => {
    setEditingContent(null);
    setEditContent(null);
    setEditVideoSource('url');
  };

  const handleFileUpload = (file: File, isEdit: boolean = false) => {
    if (isEdit) {
      setEditContent({
        ...editContent,
        file,
        fileName: file.name,
        fileUrl: URL.createObjectURL(file),
      });
    } else {
      setNewContent({
        ...newContent,
        file,
        fileName: file.name,
        fileUrl: URL.createObjectURL(file),
      });
    }
  };

  const addQuestion = (isEdit: boolean = false) => {
    const newQuestion: QuizQuestion = {
      id: Date.now(),
      question: '',
      type: 'multiple-choice',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: 1,
    };

    if (isEdit) {
      setEditContent({
        ...editContent,
        questions: [...(editContent?.questions || []), newQuestion],
      });
    } else {
      setNewContent({
        ...newContent,
        questions: [...(newContent?.questions || []), newQuestion],
      });
    }
  };

  const updateQuestion = (questionId: number, updates: Partial<QuizQuestion>, isEdit: boolean = false) => {
    if (isEdit) {
      setEditContent({
        ...editContent,
        questions: editContent?.questions?.map(q => 
          q.id === questionId ? { ...q, ...updates } : q
        ),
      });
    } else {
      setNewContent({
        ...newContent,
        questions: newContent?.questions?.map(q => 
          q.id === questionId ? { ...q, ...updates } : q
        ),
      });
    }
  };

  const deleteQuestion = (questionId: number, isEdit: boolean = false) => {
    if (isEdit) {
      setEditContent({
        ...editContent,
        questions: editContent?.questions?.filter(q => q.id !== questionId),
      });
    } else {
      setNewContent({
        ...newContent,
        questions: newContent?.questions?.filter(q => q.id !== questionId),
      });
    }
  };

  const updateQuestionOption = (questionId: number, optionIndex: number, value: string, isEdit: boolean = false) => {
    if (isEdit) {
      setEditContent({
        ...editContent,
        questions: editContent?.questions?.map(q => {
          if (q.id === questionId && q.options) {
            const newOptions = [...q.options];
            newOptions[optionIndex] = value;
            return { ...q, options: newOptions };
          }
          return q;
        }),
      });
    } else {
      setNewContent({
        ...newContent,
        questions: newContent?.questions?.map(q => {
          if (q.id === questionId && q.options) {
            const newOptions = [...q.options];
            newOptions[optionIndex] = value;
            return { ...q, options: newOptions };
          }
          return q;
        }),
      });
    }
  };

  const getContentIcon = (type: ModuleContent['type']) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5 text-red-500" />;
      case 'pdf':
        return <FileText className="w-5 h-5 text-blue-500" />;
      case 'reading':
        return <BookOpen className="w-5 h-5 text-green-500" />;
      case 'quiz':
        return <ClipboardList className="w-5 h-5 text-purple-500" />;
      case 'exam':
        return <GraduationCap className="w-5 h-5 text-orange-500" />;
      case 'resource':
        return <Download className="w-5 h-5 text-gray-500" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const getContentTypeLabel = (type: ModuleContent['type']) => {
    const labels = {
      video: 'Video',
      pdf: 'PDF',
      reading: 'Lectura',
      quiz: 'Cuestionario',
      exam: 'Examen',
      resource: 'Recurso Descargable',
    };
    return labels[type];
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-orange-600 to-amber-600 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">
                Gestión de Módulos y Contenidos
              </h2>
              <p className="text-orange-100 text-xs mt-1">{course.title}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 min-h-0">
          <div className="space-y-4">
            {/* Módulos */}
            {modules.map((module, moduleIndex) => (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: moduleIndex * 0.1 }}
                className="bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700"
              >
                {/* Module Header */}
                <div className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1">
                    <button
                      onClick={() => toggleModule(module.id)}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                    >
                      {expandedModules.has(module.id) ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                          MÓDULO {module.order}
                        </span>
                        {module.isPublished && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-full">
                            <CheckCircle className="w-2.5 h-2.5" />
                            Publicado
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {module.title}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                        {module.description}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span>{module.contents.length} contenidos</span>
                        <span>•</span>
                        <span>{module.duration}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingModule(module.id)}
                      className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      title="Editar módulo"
                    >
                      <Edit className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDeleteModule(module.id)}
                      className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Eliminar módulo"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                    </button>
                  </div>
                </div>

                {/* Module Contents */}
                <AnimatePresence>
                  {expandedModules.has(module.id) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-gray-200 dark:border-gray-700"
                    >
                      <div className="p-3 space-y-1.5">
                        {module.contents.map((content, contentIndex) => (
                          <motion.div
                            key={content.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: contentIndex * 0.05 }}
                            className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-orange-500/50 transition-colors"
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <div className="flex-shrink-0">
                                {getContentIcon(content.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                    {getContentTypeLabel(content.type)}
                                  </span>
                                  {content.isRequired && (
                                    <span className="px-1.5 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-xs font-semibold rounded-full">
                                      Obligatorio
                                    </span>
                                  )}
                                  {content.duration && (
                                    <span className="text-xs text-gray-500 dark:text-gray-500">
                                      • {content.duration}
                                    </span>
                                  )}
                                </div>
                                <p className="font-medium text-gray-900 dark:text-white text-xs truncate">
                                  {content.title}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleEditContent(module.id, content.id)}
                                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                title="Editar contenido"
                              >
                                <Edit className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                              </button>
                              <button
                                onClick={() => handleDeleteContent(module.id, content.id)}
                                className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                title="Eliminar contenido"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                              </button>
                            </div>
                          </motion.div>
                        ))}

                        {/* Edit Content Form */}
                        {editingContent?.moduleId === module.id && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
                          >
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                              <Edit className="w-4 h-4 text-blue-600" />
                              Editar Contenido
                            </h4>
                            <div className="space-y-2">
                              {/* Title */}
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Título *
                                </label>
                                <input
                                  type="text"
                                  value={editContent?.title || ''}
                                  onChange={(e) => setEditContent({ ...editContent, title: e.target.value })}
                                  className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                  placeholder="Título del contenido"
                                />
                              </div>

                              {/* Type-specific fields - VIDEO */}
                              {editContent?.type === 'video' && (
                                <div className="space-y-2">
                                  <div className="flex gap-2 mb-2">
                                    <button
                                      type="button"
                                      onClick={() => setEditVideoSource('url')}
                                      className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-colors ${
                                        editVideoSource === 'url'
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                      }`}
                                    >
                                      <LinkIcon className="w-3 h-3 inline mr-1" />
                                      URL
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditVideoSource('file')}
                                      className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-colors ${
                                        editVideoSource === 'file'
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                      }`}
                                    >
                                      <Upload className="w-3 h-3 inline mr-1" />
                                      Archivo
                                    </button>
                                  </div>

                                  {editVideoSource === 'url' ? (
                                    <div>
                                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        URL del Video
                                      </label>
                                      <input
                                        type="url"
                                        value={editContent?.url || ''}
                                        onChange={(e) => setEditContent({ ...editContent, url: e.target.value })}
                                        className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                        placeholder="https://youtube.com/watch?v=..."
                                      />
                                    </div>
                                  ) : (
                                    <div>
                                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Cargar Video
                                      </label>
                                      <input
                                        type="file"
                                        accept="video/*"
                                        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], true)}
                                        className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                      />
                                      {editContent?.fileName && (
                                        <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                                          ✓ {editContent.fileName}
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                      Duración
                                    </label>
                                    <input
                                      type="text"
                                      value={editContent?.duration || ''}
                                      onChange={(e) => setEditContent({ ...editContent, duration: e.target.value })}
                                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                      placeholder="ej: 15 min"
                                    />
                                  </div>
                                </div>
                              )}

                              {/* Type-specific fields - PDF */}
                              {editContent?.type === 'pdf' && (
                                <div>
                                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Cargar PDF
                                  </label>
                                  <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], true)}
                                    className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                  />
                                  {editContent?.fileName && (
                                    <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                                      ✓ {editContent.fileName}
                                    </p>
                                  )}
                                </div>
                              )}

                              {/* Type-specific fields - READING */}
                              {editContent?.type === 'reading' && (
                                <div>
                                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Contenido de la Lectura
                                  </label>
                                  <textarea
                                    value={editContent?.readingContent || ''}
                                    onChange={(e) => setEditContent({ ...editContent, readingContent: e.target.value })}
                                    className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Escribe el contenido de la lectura o pega el texto aquí..."
                                    rows={6}
                                  />
                                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    También puedes cargar un PDF si prefieres
                                  </p>
                                  <input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.txt"
                                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], true)}
                                    className="mt-2 w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                                  />
                                  {editContent?.fileName && (
                                    <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                                      ✓ Archivo: {editContent.fileName}
                                    </p>
                                  )}
                                </div>
                              )}

                              {/* Type-specific fields - QUIZ */}
                              {(editContent?.type === 'quiz' || editContent?.type === 'exam') && (
                                <div className="space-y-2">
                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                      Instrucciones
                                    </label>
                                    <textarea
                                      value={editContent?.description || ''}
                                      onChange={(e) => setEditContent({ ...editContent, description: e.target.value })}
                                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                      placeholder="Instrucciones para el cuestionario..."
                                      rows={2}
                                    />
                                  </div>

                                  {/* Questions List */}
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                        Preguntas ({editContent?.questions?.length || 0})
                                      </label>
                                      <button
                                        type="button"
                                        onClick={() => addQuestion(true)}
                                        className="px-2 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-1"
                                      >
                                        <Plus className="w-3 h-3" />
                                        Agregar Pregunta
                                      </button>
                                    </div>

                                    {editContent?.questions?.map((question, qIdx) => (
                                      <div key={question.id} className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                          <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                                            Pregunta {qIdx + 1}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => deleteQuestion(question.id, true)}
                                            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                                          >
                                            <Trash2 className="w-3 h-3 text-red-600" />
                                          </button>
                                        </div>

                                        <input
                                          type="text"
                                          value={question.question}
                                          onChange={(e) => updateQuestion(question.id, { question: e.target.value }, true)}
                                          placeholder="Escribe la pregunta..."
                                          className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded mb-2 dark:bg-gray-700 dark:text-white"
                                        />

                                        <div className="grid grid-cols-2 gap-1 mb-2">
                                          <select
                                            value={question.type}
                                            onChange={(e) => updateQuestion(question.id, { type: e.target.value as QuizQuestion['type'] }, true)}
                                            className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                          >
                                            <option value="multiple-choice">Opción múltiple</option>
                                            <option value="true-false">Verdadero/Falso</option>
                                            <option value="open">Abierta</option>
                                          </select>
                                          <input
                                            type="number"
                                            value={question.points}
                                            onChange={(e) => updateQuestion(question.id, { points: parseInt(e.target.value) }, true)}
                                            placeholder="Puntos"
                                            min="1"
                                            className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                          />
                                        </div>

                                        {question.type === 'multiple-choice' && (
                                          <div className="space-y-1">
                                            {question.options?.map((option, optIdx) => (
                                              <div key={optIdx} className="flex items-center gap-1">
                                                <input
                                                  type="radio"
                                                  name={`correct-${question.id}`}
                                                  checked={question.correctAnswer === optIdx}
                                                  onChange={() => updateQuestion(question.id, { correctAnswer: optIdx }, true)}
                                                  className="w-3 h-3"
                                                />
                                                <input
                                                  type="text"
                                                  value={option}
                                                  onChange={(e) => updateQuestionOption(question.id, optIdx, e.target.value, true)}
                                                  placeholder={`Opción ${optIdx + 1}`}
                                                  className="flex-1 px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                                />
                                              </div>
                                            ))}
                                          </div>
                                        )}

                                        {question.type === 'true-false' && (
                                          <div className="flex gap-2">
                                            <label className="flex items-center gap-1 text-xs">
                                              <input
                                                type="radio"
                                                name={`correct-${question.id}`}
                                                checked={question.correctAnswer === 'true'}
                                                onChange={() => updateQuestion(question.id, { correctAnswer: 'true' }, true)}
                                                className="w-3 h-3"
                                              />
                                              Verdadero
                                            </label>
                                            <label className="flex items-center gap-1 text-xs">
                                              <input
                                                type="radio"
                                                name={`correct-${question.id}`}
                                                checked={question.correctAnswer === 'false'}
                                                onChange={() => updateQuestion(question.id, { correctAnswer: 'false' }, true)}
                                                className="w-3 h-3"
                                              />
                                              Falso
                                            </label>
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Required checkbox */}
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  id={`edit-required-${editingContent?.contentId}`}
                                  checked={editContent?.isRequired || false}
                                  onChange={(e) => setEditContent({ ...editContent, isRequired: e.target.checked })}
                                  className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                                />
                                <label htmlFor={`edit-required-${editingContent?.contentId}`} className="text-xs text-gray-700 dark:text-gray-300">
                                  Contenido obligatorio
                                </label>
                              </div>

                              {/* Action buttons */}
                              <div className="flex justify-end gap-2 pt-2">
                                <button
                                  onClick={handleCancelEdit}
                                  className="px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                >
                                  Cancelar
                                </button>
                                <button
                                  onClick={() => handleUpdateContent(module.id, editingContent.contentId)}
                                  className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-1"
                                >
                                  <Save className="w-3 h-3" />
                                  Guardar Cambios
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {/* Add Content Button */}
                        {showAddContent === module.id ? (
                          <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">
                              Agregar Contenido
                            </h4>
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Tipo
                                  </label>
                                  <select
                                    value={newContent.type}
                                    onChange={(e) => setNewContent({ ...newContent, type: e.target.value as ModuleContent['type'] })}
                                    className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                                  >
                                    <option value="video">Video</option>
                                    <option value="pdf">PDF</option>
                                    <option value="reading">Lectura</option>
                                    <option value="quiz">Cuestionario</option>
                                    <option value="exam">Examen</option>
                                    <option value="resource">Recurso</option>
                                  </select>
                                </div>

                                {newContent.type === 'video' && (
                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                      Duración
                                    </label>
                                    <input
                                      type="text"
                                      value={newContent.duration}
                                      onChange={(e) => setNewContent({ ...newContent, duration: e.target.value })}
                                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                                      placeholder="ej: 15 min"
                                    />
                                  </div>
                                )}
                              </div>

                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Título *
                                </label>
                                <input
                                  type="text"
                                  value={newContent.title}
                                  onChange={(e) => setNewContent({ ...newContent, title: e.target.value })}
                                  className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                                  placeholder="Título del contenido"
                                />
                              </div>

                              {/* VIDEO Fields */}
                              {newContent.type === 'video' && (
                                <div className="space-y-2">
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setVideoSource('url')}
                                      className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-colors ${
                                        videoSource === 'url'
                                          ? 'bg-orange-600 text-white'
                                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                      }`}
                                    >
                                      <LinkIcon className="w-3 h-3 inline mr-1" />
                                      URL
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setVideoSource('file')}
                                      className={`flex-1 px-3 py-1.5 text-xs rounded-lg transition-colors ${
                                        videoSource === 'file'
                                          ? 'bg-orange-600 text-white'
                                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                      }`}
                                    >
                                      <Upload className="w-3 h-3 inline mr-1" />
                                      Archivo
                                    </button>
                                  </div>

                                  {videoSource === 'url' ? (
                                    <input
                                      type="url"
                                      value={newContent.url}
                                      onChange={(e) => setNewContent({ ...newContent, url: e.target.value })}
                                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                                      placeholder="https://youtube.com/watch?v=..."
                                    />
                                  ) : (
                                    <div>
                                      <input
                                        type="file"
                                        accept="video/*"
                                        onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], false)}
                                        className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                                      />
                                      {newContent.fileName && (
                                        <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                                          ✓ {newContent.fileName}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* PDF Fields */}
                              {newContent.type === 'pdf' && (
                                <div>
                                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Cargar PDF
                                  </label>
                                  <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], false)}
                                    className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                                  />
                                  {newContent.fileName && (
                                    <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                                      ✓ {newContent.fileName}
                                    </p>
                                  )}
                                </div>
                              )}

                              {/* READING Fields */}
                              {newContent.type === 'reading' && (
                                <div className="space-y-2">
                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                      Contenido de la Lectura
                                    </label>
                                    <textarea
                                      value={newContent.readingContent}
                                      onChange={(e) => setNewContent({ ...newContent, readingContent: e.target.value })}
                                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                                      placeholder="Escribe o pega el contenido de la lectura..."
                                      rows={5}
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                      O cargar archivo
                                    </label>
                                    <input
                                      type="file"
                                      accept=".pdf,.doc,.docx,.txt"
                                      onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], false)}
                                      className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                                    />
                                    {newContent.fileName && (
                                      <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                                        ✓ Archivo: {newContent.fileName}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* QUIZ/EXAM Fields */}
                              {(newContent.type === 'quiz' || newContent.type === 'exam') && (
                                <div className="space-y-2">
                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                      Instrucciones
                                    </label>
                                    <textarea
                                      value={newContent.description}
                                      onChange={(e) => setNewContent({ ...newContent, description: e.target.value })}
                                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                                      placeholder="Instrucciones para los estudiantes..."
                                      rows={2}
                                    />
                                  </div>

                                  {/* Questions */}
                                  <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                        Preguntas ({newContent.questions?.length || 0})
                                      </label>
                                      <button
                                        type="button"
                                        onClick={() => addQuestion(false)}
                                        className="px-2 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-1"
                                      >
                                        <Plus className="w-3 h-3" />
                                        Agregar
                                      </button>
                                    </div>

                                    {newContent.questions?.map((question, qIdx) => (
                                      <div key={question.id} className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                          <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                                            #{qIdx + 1}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => deleteQuestion(question.id, false)}
                                            className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                                          >
                                            <Trash2 className="w-3 h-3 text-red-600" />
                                          </button>
                                        </div>

                                        <input
                                          type="text"
                                          value={question.question}
                                          onChange={(e) => updateQuestion(question.id, { question: e.target.value }, false)}
                                          placeholder="Escribe la pregunta..."
                                          className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded mb-2 dark:bg-gray-700 dark:text-white"
                                        />

                                        <div className="grid grid-cols-2 gap-1 mb-2">
                                          <select
                                            value={question.type}
                                            onChange={(e) => updateQuestion(question.id, { type: e.target.value as QuizQuestion['type'] }, false)}
                                            className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                          >
                                            <option value="multiple-choice">Opción múltiple</option>
                                            <option value="true-false">Verdadero/Falso</option>
                                            <option value="open">Abierta</option>
                                          </select>
                                          <input
                                            type="number"
                                            value={question.points}
                                            onChange={(e) => updateQuestion(question.id, { points: parseInt(e.target.value) }, false)}
                                            placeholder="Puntos"
                                            min="1"
                                            className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                          />
                                        </div>

                                        {question.type === 'multiple-choice' && (
                                          <div className="space-y-1">
                                            {question.options?.map((option, optIdx) => (
                                              <div key={optIdx} className="flex items-center gap-1">
                                                <input
                                                  type="radio"
                                                  name={`correct-new-${question.id}`}
                                                  checked={question.correctAnswer === optIdx}
                                                  onChange={() => updateQuestion(question.id, { correctAnswer: optIdx }, false)}
                                                  className="w-3 h-3"
                                                />
                                                <input
                                                  type="text"
                                                  value={option}
                                                  onChange={(e) => updateQuestionOption(question.id, optIdx, e.target.value, false)}
                                                  placeholder={`Opción ${optIdx + 1}`}
                                                  className="flex-1 px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                                />
                                              </div>
                                            ))}
                                          </div>
                                        )}

                                        {question.type === 'true-false' && (
                                          <div className="flex gap-2">
                                            <label className="flex items-center gap-1 text-xs">
                                              <input
                                                type="radio"
                                                name={`correct-new-${question.id}`}
                                                checked={question.correctAnswer === 'true'}
                                                onChange={() => updateQuestion(question.id, { correctAnswer: 'true' }, false)}
                                                className="w-3 h-3"
                                              />
                                              Verdadero
                                            </label>
                                            <label className="flex items-center gap-1 text-xs">
                                              <input
                                                type="radio"
                                                name={`correct-new-${question.id}`}
                                                checked={question.correctAnswer === 'false'}
                                                onChange={() => updateQuestion(question.id, { correctAnswer: 'false' }, false)}
                                                className="w-3 h-3"
                                              />
                                              Falso
                                            </label>
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* RESOURCE Fields */}
                              {newContent.type === 'resource' && (
                                <div>
                                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Cargar Recurso
                                  </label>
                                  <input
                                    type="file"
                                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], false)}
                                    className="w-full px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                                  />
                                  {newContent.fileName && (
                                    <p className="mt-1 text-xs text-green-600 dark:text-green-400">
                                      ✓ {newContent.fileName}
                                    </p>
                                  )}
                                </div>
                              )}

                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  id={`required-${module.id}`}
                                  checked={newContent.isRequired}
                                  onChange={(e) => setNewContent({ ...newContent, isRequired: e.target.checked })}
                                  className="w-3 h-3 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                                />
                                <label htmlFor={`required-${module.id}`} className="text-xs text-gray-700 dark:text-gray-300">
                                  Obligatorio
                                </label>
                              </div>

                              <div className="flex justify-end gap-2 pt-2">
                                <button
                                  onClick={() => {
                                    setShowAddContent(null);
                                    setNewContent({
                                      type: 'video',
                                      title: '',
                                      description: '',
                                      url: '',
                                      duration: '',
                                      isRequired: false,
                                    });
                                  }}
                                  className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                  Cancelar
                                </button>
                                <button
                                  onClick={() => handleAddContent(module.id)}
                                  className="px-3 py-1.5 text-sm bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-lg hover:shadow-lg transition-all"
                                >
                                  Agregar
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setShowAddContent(module.id)}
                            className="w-full mt-2 px-4 py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-orange-500 dark:hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400"
                          >
                            <Plus className="w-5 h-5" />
                            Agregar Contenido
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}

            {/* Add Module */}
            {showAddModule ? (
              <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">
                  Nuevo Módulo
                </h3>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Título del Módulo
                      </label>
                      <input
                        type="text"
                        value={newModule.title}
                        onChange={(e) => setNewModule({ ...newModule, title: e.target.value })}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                        placeholder="ej: Módulo 2 - Fundamentos"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Duración Estimada
                      </label>
                      <input
                        type="text"
                        value={newModule.duration}
                        onChange={(e) => setNewModule({ ...newModule, duration: e.target.value })}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                        placeholder="ej: 3 horas"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Descripción
                    </label>
                    <textarea
                      value={newModule.description}
                      onChange={(e) => setNewModule({ ...newModule, description: e.target.value })}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                      rows={2}
                      placeholder="Descripción del módulo"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => {
                        setShowAddModule(false);
                        setNewModule({ title: '', description: '', duration: '' });
                      }}
                      className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleAddModule}
                      className="px-3 py-1.5 text-sm bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-lg hover:shadow-lg transition-all"
                    >
                      Crear Módulo
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddModule(true)}
                className="w-full px-4 py-4 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl hover:border-orange-500 dark:hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400"
              >
                <Plus className="w-6 h-6" />
                Agregar Nuevo Módulo
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex justify-between items-center flex-shrink-0">
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {modules.length} módulos • {modules.reduce((acc, m) => acc + m.contents.length, 0)} contenidos
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={() => {
                onSave(modules);
                onClose();
              }}
              className="px-4 py-2 text-sm bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-lg hover:shadow-lg transition-all font-semibold flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Guardar
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
