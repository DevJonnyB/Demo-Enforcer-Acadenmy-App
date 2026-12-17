// CourseMaterialsManager.tsx - Componente para gestionar materiales del curso
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  Video,
  Link as LinkIcon,
  Trash2,
  Download,
  Eye,
  EyeOff,
  Plus,
  X,
  File,
  GripVertical,
  AlertCircle,
} from 'lucide-react';
import { materialsService, CourseMaterial, CreateMaterialInput } from '../../services/materialsService';

interface CourseMaterialsManagerProps {
  courseId: string;
  isReadOnly?: boolean;
}

export const CourseMaterialsManager: React.FC<CourseMaterialsManagerProps> = ({
  courseId,
  isReadOnly = false,
}) => {
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [newMaterial, setNewMaterial] = useState<Partial<CreateMaterialInput>>({
    tipo: 'pdf',
    publicado: true,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    loadMaterials();
  }, [courseId]);

  const loadMaterials = async () => {
    try {
      setLoading(true);
      const data = await materialsService.getMaterialsByCourse(courseId);
      setMaterials(data);
    } catch (err) {
      console.error('Error loading materials:', err);
      setError('Error al cargar materiales');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMaterial = async () => {
    if (!newMaterial.titulo || !newMaterial.tipo) {
      setError('Título y tipo son obligatorios');
      return;
    }

    try {
      setUploading(true);
      setError(null);

      const input: CreateMaterialInput = {
        course_id: courseId,
        titulo: newMaterial.titulo!,
        descripcion: newMaterial.descripcion,
        tipo: newMaterial.tipo!,
        archivo: selectedFile || undefined,
        enlace_externo: newMaterial.enlace_externo,
        contenido_html: newMaterial.contenido_html,
        publicado: newMaterial.publicado,
      };

      await materialsService.createMaterial(input);
      await loadMaterials();
      setShowAddModal(false);
      resetForm();
    } catch (err) {
      console.error('Error adding material:', err);
      setError('Error al agregar material');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    if (!confirm('¿Eliminar este material?')) return;

    try {
      await materialsService.deleteMaterial(materialId);
      await loadMaterials();
    } catch (err) {
      console.error('Error deleting material:', err);
      setError('Error al eliminar material');
    }
  };

  const handleTogglePublish = async (material: CourseMaterial) => {
    try {
      await materialsService.updateMaterial(material.id, {
        publicado: !material.publicado,
      });
      await loadMaterials();
    } catch (err) {
      console.error('Error toggling publish:', err);
      setError('Error al actualizar material');
    }
  };

  const handleDownload = async (material: CourseMaterial) => {
    try {
      await materialsService.incrementDownloadCount(material.id);
      
      if (material.archivo_url) {
        const url = await materialsService.getDownloadUrl(material.id);
        window.open(url, '_blank');
      } else if (material.enlace_externo) {
        window.open(material.enlace_externo, '_blank');
      }
    } catch (err) {
      console.error('Error downloading material:', err);
      setError('Error al descargar material');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tamaño (100MB máx)
    if (!materialsService.validateFileSize(file, 100)) {
      setError('El archivo es demasiado grande (máx 100MB)');
      return;
    }

    // Validar tipo según el tipo seleccionado
    const allowedTypes: Record<string, string[]> = {
      pdf: ['pdf'],
      video: ['mp4', 'mov', 'avi', 'webm'],
      archivo: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar'],
    };

    if (
      newMaterial.tipo &&
      allowedTypes[newMaterial.tipo] &&
      !materialsService.validateFileType(file, allowedTypes[newMaterial.tipo])
    ) {
      setError(`Tipo de archivo no permitido para ${newMaterial.tipo}`);
      return;
    }

    setSelectedFile(file);
    setError(null);
  };

  const resetForm = () => {
    setNewMaterial({ tipo: 'pdf', publicado: true });
    setSelectedFile(null);
    setError(null);
  };

  const getIcon = (tipo: string) => {
    switch (tipo) {
      case 'pdf':
      case 'archivo':
        return <FileText className="w-5 h-5" />;
      case 'video':
        return <Video className="w-5 h-5" />;
      case 'enlace':
      case 'articulo':
        return <LinkIcon className="w-5 h-5" />;
      default:
        return <File className="w-5 h-5" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Materiales del Curso
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {materials.length} material{materials.length !== 1 ? 'es' : ''}
          </p>
        </div>

        {!isReadOnly && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Material</span>
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Materials List */}
      <div className="space-y-3">
        {materials.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No hay materiales agregados</p>
          </div>
        ) : (
          materials.map((material) => (
            <motion.div
              key={material.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4"
            >
              <div className="flex items-start gap-4">
                {/* Drag Handle (solo si no es readonly) */}
                {!isReadOnly && (
                  <button className="mt-1 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-5 h-5" />
                  </button>
                )}

                {/* Icon */}
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-orange-600 dark:text-orange-400">
                  {getIcon(material.tipo)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {material.titulo}
                      </h4>
                      {material.descripcion && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {material.descripcion}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <span className="capitalize">{material.tipo}</span>
                        {material.tamaño_bytes && (
                          <span>
                            {materialsService.formatFileSize(material.tamaño_bytes)}
                          </span>
                        )}
                        <span>{material.descargas} descargas</span>
                        <span
                          className={`px-2 py-0.5 rounded ${
                            material.publicado
                              ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                          }`}
                        >
                          {material.publicado ? 'Publicado' : 'Oculto'}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDownload(material)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                        title="Descargar"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {!isReadOnly && (
                        <>
                          <button
                            onClick={() => handleTogglePublish(material)}
                            className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            title={material.publicado ? 'Ocultar' : 'Publicar'}
                          >
                            {material.publicado ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            onClick={() => handleDeleteMaterial(material.id)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add Material Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Agregar Material
                </h3>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Tipo de Material */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tipo de Material *
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {(['pdf', 'video', 'articulo', 'enlace', 'archivo'] as const).map(
                      (tipo) => (
                        <button
                          key={tipo}
                          onClick={() =>
                            setNewMaterial((prev) => ({ ...prev, tipo }))
                          }
                          className={`p-3 rounded-lg border-2 transition-all ${
                            newMaterial.tipo === tipo
                              ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex flex-col items-center gap-2">
                            {getIcon(tipo)}
                            <span className="text-xs capitalize">{tipo}</span>
                          </div>
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Título */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Título *
                  </label>
                  <input
                    type="text"
                    value={newMaterial.titulo || ''}
                    onChange={(e) =>
                      setNewMaterial((prev) => ({ ...prev, titulo: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Ej: Manual de Seguridad H2S"
                  />
                </div>

                {/* Descripción */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={newMaterial.descripcion || ''}
                    onChange={(e) =>
                      setNewMaterial((prev) => ({
                        ...prev,
                        descripcion: e.target.value,
                      }))
                    }
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Descripción opcional del material"
                  />
                </div>

                {/* Archivo Upload (para PDF, Video, Archivo) */}
                {['pdf', 'video', 'archivo'].includes(newMaterial.tipo || '') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Archivo *
                    </label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6">
                      <input
                        type="file"
                        onChange={handleFileChange}
                        className="hidden"
                        id="file-upload"
                        accept={
                          newMaterial.tipo === 'pdf'
                            ? '.pdf'
                            : newMaterial.tipo === 'video'
                            ? 'video/*'
                            : '*'
                        }
                      />
                      <label
                        htmlFor="file-upload"
                        className="flex flex-col items-center cursor-pointer"
                      >
                        <Upload className="w-10 h-10 text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedFile
                            ? selectedFile.name
                            : 'Click para seleccionar archivo'}
                        </p>
                        {selectedFile && (
                          <p className="text-xs text-gray-500 mt-1">
                            {materialsService.formatFileSize(selectedFile.size)}
                          </p>
                        )}
                      </label>
                    </div>
                  </div>
                )}

                {/* Enlace Externo (para Enlace) */}
                {newMaterial.tipo === 'enlace' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      URL *
                    </label>
                    <input
                      type="url"
                      value={newMaterial.enlace_externo || ''}
                      onChange={(e) =>
                        setNewMaterial((prev) => ({
                          ...prev,
                          enlace_externo: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="https://..."
                    />
                  </div>
                )}

                {/* Contenido HTML (para Artículo) */}
                {newMaterial.tipo === 'articulo' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Contenido *
                    </label>
                    <textarea
                      value={newMaterial.contenido_html || ''}
                      onChange={(e) =>
                        setNewMaterial((prev) => ({
                          ...prev,
                          contenido_html: e.target.value,
                        }))
                      }
                      rows={8}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
                      placeholder="Contenido del artículo (HTML permitido)"
                    />
                  </div>
                )}

                {/* Publicar */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="publicado"
                    checked={newMaterial.publicado ?? true}
                    onChange={(e) =>
                      setNewMaterial((prev) => ({
                        ...prev,
                        publicado: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 text-orange-500 rounded"
                  />
                  <label
                    htmlFor="publicado"
                    className="text-sm text-gray-700 dark:text-gray-300"
                  >
                    Publicar inmediatamente
                  </label>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  disabled={uploading}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddMaterial}
                  disabled={uploading}
                  className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Subiendo...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Agregar Material</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
