import React, { useState } from 'react';
import { ContentManager } from './ContentManager';

interface CourseCreationPanelProps {
    onClose: () => void;
    onSave: (courseData: any) => void;
    existingCourse?: any;
}

export const CourseCreationPanel: React.FC<CourseCreationPanelProps> = ({ onClose, onSave, existingCourse }) => {
    const [courseData, setCourseData] = useState({
        title: existingCourse?.titulo || existingCourse?.title || '',
        description: existingCourse?.descripcion || existingCourse?.description || '',
        coverImage: existingCourse?.imagen_url || existingCourse?.coverImage || existingCourse?.imageUrl || '',
        coverImageFile: null as File | null,
        coverImageType: 'url' as 'file' | 'url',
        hasIntroVideo: existingCourse?.video_url || existingCourse?.previewVideo ? true : false,
        introVideoType: (existingCourse?.video_url || existingCourse?.previewVideo ? 'url' : 'file') as 'file' | 'url',
        introVideoFile: null as File | null,
        introVideoUrl: existingCourse?.video_url || existingCourse?.previewVideo || '',
        price: existingCourse?.precio || existingCourse?.price || '',
        level: existingCourse?.nivel || existingCourse?.difficulty || existingCourse?.level || 'Principiante',
        duration: existingCourse?.duracion || existingCourse?.duration || '',
        prerequisites: existingCourse?.requisitos?.join('\n') || existingCourse?.prerequisites?.join('\n') || existingCourse?.requirements?.join('\n') || '',
        benefits: existingCourse?.beneficios?.join ? existingCourse?.beneficios?.join('\n') : existingCourse?.benefits?.join ? existingCourse?.benefits?.join('\n') : existingCourse?.benefits || '',
        category: existingCourse?.categoria || existingCourse?.category || 'Ingeniería',
        modality: existingCourse?.modalidad || existingCourse?.modality || 'Online',
        modules: existingCourse?.contenido_modulos || existingCourse?.modules || [],
    });

    const [showContentManager, setShowContentManager] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setCourseData({ ...courseData, [e.target.name]: e.target.value });
    };

    const handleCoverImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setCourseData({ 
                ...courseData, 
                coverImageFile: file,
                coverImage: URL.createObjectURL(file)
            });
        }
    };

    const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setCourseData({ 
                ...courseData, 
                introVideoFile: file,
                introVideoUrl: URL.createObjectURL(file)
            });
        }
    };

    const handleAddCourse = async () => {
        setIsSaving(true);
        try {
            const token = localStorage.getItem('token');
            const API_BASE_URL = 'http://localhost:4000';
            
            // Validar campos requeridos
            if (!courseData.title || !courseData.description) {
                alert('Por favor completa el título y la descripción del curso');
                setIsSaving(false);
                return;
            }

            // Obtener instructor_id del usuario actual
            const userStr = localStorage.getItem('user');
            let instructor_id = '';
            if (userStr) {
                const user = JSON.parse(userStr);
                instructor_id = user.id || user._id || '';
            }

            if (!instructor_id) {
                alert('No se pudo identificar al instructor');
                setIsSaving(false);
                return;
            }

            // Manejar video de introducción
            let finalPreviewVideoUrl = '';
            
            if (courseData.hasIntroVideo && courseData.introVideoType === 'url') {
                finalPreviewVideoUrl = courseData.introVideoUrl;
            }
            // TODO: Si es archivo, subir a S3 (implementar después)
            
            // Preparar datos del curso para el backend (usando nombres en español)
            const coursePayload = {
                titulo: courseData.title,
                descripcion: courseData.description,
                categoria: courseData.category,
                nivel: courseData.level, // Ya viene en español: Principiante, Intermedio, Avanzado
                modalidad: courseData.modality,
                duracion: courseData.duration || '1 hora',
                precio: parseFloat(courseData.price) || 0,
                imagen_url: courseData.coverImage || '',
                video_url: finalPreviewVideoUrl,
                instructor_id,
                etiquetas: [courseData.category, courseData.level],
                objetivos: courseData.benefits ? courseData.benefits.split('\n').filter((b: string) => b.trim()) : [],
                requisitos: courseData.prerequisites ? courseData.prerequisites.split('\n').filter((r: string) => r.trim()) : [],
                beneficios: courseData.benefits ? courseData.benefits.split('\n').filter((b: string) => b.trim()) : [],
                publicado: false, // Siempre crear como borrador
            };

            console.log('Guardando curso con payload:', coursePayload);

            let response;
            if (existingCourse?.id) {
                // Actualizar curso existente
                response = await fetch(`${API_BASE_URL}/api/courses/${existingCourse.id}`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(coursePayload)
                });
            } else {
                // Crear nuevo curso
                response = await fetch(`${API_BASE_URL}/api/courses`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(coursePayload)
                });
            }

            if (response.ok) {
                const result = await response.json();
                alert(existingCourse ? 'Curso actualizado exitosamente' : 'Curso creado exitosamente');
                onSave(result.data);
                onClose();
            } else {
                const error = await response.json();
                console.error('Error del backend:', error);
                alert(error.message || 'Error al guardar el curso');
            }
        } catch (error: any) {
            console.error('Error al guardar curso:', error);
            alert('Error al guardar el curso: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    // Función para detectar si es URL de YouTube y convertirla a embed
    const getVideoEmbedUrl = (url: string) => {
        if (!url) return null;
        
        // Detectar URLs de YouTube
        const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const match = url.match(youtubeRegex);
        
        if (match && match[1]) {
            return {
                type: 'youtube',
                url: `https://www.youtube.com/embed/${match[1]}`
            };
        }
        
        // Si no es YouTube, asumimos que es un video directo
        return {
            type: 'direct',
            url: url
        };
    };

    // TODO: Implementar ContentManager para edición de módulos
    // if (showContentManager) {
    //     return <ContentManager 
    //         courseData={courseData} 
    //         onBack={() => setShowContentManager(false)} 
    //         onSave={(modules: any) => {
    //             console.log('Módulos guardados:', modules);
    //             setCourseData({ ...courseData, modules });
    //             setShowContentManager(false);
    //             alert('Módulos guardados correctamente. Recuerda guardar el curso para aplicar los cambios.');
    //         }} 
    //     />;
    // }

    // Si se está gestionando contenido, mostrar ContentManager
    if (showContentManager) {
        return <ContentManager 
            courseData={courseData} 
            onBack={() => setShowContentManager(false)} 
            onSave={(modules) => {
                console.log('Módulos guardados:', modules);
                setCourseData({ ...courseData, modules });
                setShowContentManager(false);
                alert('Módulos guardados correctamente. Recuerda guardar el curso para aplicar los cambios.');
            }} 
        />;
    }

    return (
        <div className="fixed inset-0 bg-black/80 z-[9998] flex items-center justify-center p-4">
            <div className="bg-white dark:bg-prof-black-light w-full max-w-7xl rounded-lg shadow-2xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="border-b border-gray-200 dark:border-gray-700 p-6 flex-shrink-0">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Panel de Creación de Cursos</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8 overflow-y-auto flex-1">
                    {/* Formulario de Creación */}
                    <div className="space-y-6">
                        <div className="bg-gray-50 dark:bg-prof-black p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                            <h3 className="text-2xl font-bold text-orange-start mb-6">Crear un Nuevo Curso</h3>
                            
                            {/* Título del Curso */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Título del Curso</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={courseData.title}
                                    onChange={handleChange}
                                    placeholder="Curso de Introducción a React"
                                    className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-orange-start focus:border-transparent"
                                />
                            </div>

                            {/* Descripción */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Descripción</label>
                                <textarea
                                    name="description"
                                    value={courseData.description}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Aprende los fundamentos de React, hooks, y cómo construir aplicaciones interactivas desde cero"
                                    className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-orange-start focus:border-transparent resize-none"
                                />
                            </div>

                            {/* Precio del Curso */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Precio del Curso (MXN)</label>
                                <input
                                    type="number"
                                    name="price"
                                    value={courseData.price}
                                    onChange={handleChange}
                                    placeholder="1500"
                                    min="0"
                                    step="0.01"
                                    className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-orange-start focus:border-transparent"
                                />
                            </div>

                            {/* Nivel del Curso */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Nivel del Curso</label>
                                <select
                                    name="level"
                                    value={courseData.level}
                                    onChange={(e) => setCourseData({ ...courseData, level: e.target.value })}
                                    className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-start focus:border-transparent"
                                >
                                    <option value="beginner">Principiante</option>
                                    <option value="intermediate">Intermedio</option>
                                    <option value="advanced">Avanzado</option>
                                </select>
                            </div>

                            {/* Duración del Curso */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Duración (horas)</label>
                                <input
                                    type="number"
                                    name="duration"
                                    value={courseData.duration}
                                    onChange={handleChange}
                                    placeholder="10"
                                    min="0"
                                    step="0.5"
                                    className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-orange-start focus:border-transparent"
                                />
                            </div>

                            {/* Requisitos Previos - Solo si el nivel es intermedio o avanzado */}
                            {(courseData.level === 'intermediate' || courseData.level === 'advanced') && (
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                        Requisitos Previos
                                        <span className="text-gray-500 dark:text-gray-400 text-xs ml-2">(Opcional para nivel {courseData.level === 'intermediate' ? 'intermedio' : 'avanzado'})</span>
                                    </label>
                                    <textarea
                                        name="prerequisites"
                                        value={courseData.prerequisites}
                                        onChange={handleChange}
                                        rows={3}
                                        placeholder="Conocimientos básicos de HTML, CSS y JavaScript"
                                        className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-orange-start focus:border-transparent resize-none"
                                    />
                                </div>
                            )}

                            {/* Beneficios del Curso */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                    Beneficios
                                    <span className="text-gray-500 dark:text-gray-400 text-xs ml-2">(Certificado, material descargable, etc.)</span>
                                </label>
                                <textarea
                                    name="benefits"
                                    value={courseData.benefits}
                                    onChange={handleChange}
                                    rows={3}
                                    placeholder="Certificado de finalización, material descargable, acceso de por vida, soporte del instructor"
                                    className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-orange-start focus:border-transparent resize-none"
                                />
                            </div>

                            {/* Categoría */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Categoría</label>
                                <select
                                    name="category"
                                    value={courseData.category}
                                    onChange={(e) => setCourseData({ ...courseData, category: e.target.value })}
                                    className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-start focus:border-transparent"
                                >
                                    <option value="Ingeniería">Ingeniería</option>
                                    <option value="Seguridad">Seguridad</option>
                                    <option value="Tecnología">Tecnología</option>
                                    <option value="Petrolero">Petrolero</option>
                                    <option value="Gestión">Gestión</option>
                                </select>
                            </div>

                            {/* Modalidad */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Modalidad</label>
                                <select
                                    name="modality"
                                    value={courseData.modality}
                                    onChange={(e) => setCourseData({ ...courseData, modality: e.target.value })}
                                    className="w-full p-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-start focus:border-transparent"
                                >
                                    <option value="Online">Online</option>
                                    <option value="Presencial">Presencial</option>
                                    <option value="Ambas">Ambas</option>
                                </select>
                            </div>

                            {/* Miniatura del Curso */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">Miniatura del Curso</label>
                                <div className="flex items-center gap-4 mb-3">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            id="coverFile"
                                            checked={courseData.coverImageType === 'file'}
                                            onChange={() => setCourseData({ ...courseData, coverImageType: 'file', coverImage: '' })}
                                            className="text-orange-start"
                                        />
                                        <label htmlFor="coverFile" className="text-gray-900 dark:text-white">Subir archivo</label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="radio"
                                            id="coverUrl"
                                            checked={courseData.coverImageType === 'url'}
                                            onChange={() => setCourseData({ ...courseData, coverImageType: 'url', coverImageFile: null })}
                                            className="text-orange-start"
                                        />
                                        <label htmlFor="coverUrl" className="text-gray-900 dark:text-white">URL</label>
                                    </div>
                                </div>

                                {courseData.coverImageType === 'file' ? (
                                    <>
                                        <label className="inline-flex items-center px-4 py-2 bg-orange-start text-black font-semibold rounded-lg cursor-pointer hover:brightness-110 transition-all">
                                            Seleccionar archivo
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleCoverImageUpload}
                                                className="hidden"
                                            />
                                        </label>
                                        {!courseData.coverImage && (
                                            <span className="ml-3 text-gray-500 dark:text-gray-400 text-sm">Sin archivo seleccionado</span>
                                        )}
                                    </>
                                ) : (
                                    <input
                                        type="url"
                                        value={courseData.coverImage}
                                        onChange={(e) => setCourseData({ ...courseData, coverImage: e.target.value })}
                                        placeholder="https://ejemplo.com/imagen.jpg"
                                        className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                                    />
                                )}
                            </div>

                            {/* Video de Introducción */}
                            <div className="mb-6">
                                <div className="flex items-center justify-between mb-3">
                                    <label className="block text-sm font-medium text-gray-900 dark:text-white">Video de Introducción (Opcional)</label>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={courseData.hasIntroVideo}
                                            onChange={(e) => setCourseData({ ...courseData, hasIntroVideo: e.target.checked })}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-300 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                    </label>
                                </div>

                                {courseData.hasIntroVideo && (
                                    <div className="space-y-3 pl-4 border-l-2 border-orange-start">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    id="videoFile"
                                                    checked={courseData.introVideoType === 'file'}
                                                    onChange={() => setCourseData({ ...courseData, introVideoType: 'file', introVideoUrl: '' })}
                                                    className="text-orange-start"
                                                />
                                                <label htmlFor="videoFile" className="text-gray-900 dark:text-white">Subir Video</label>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    id="videoUrl"
                                                    checked={courseData.introVideoType === 'url'}
                                                    onChange={() => setCourseData({ ...courseData, introVideoType: 'url', introVideoFile: null })}
                                                    className="text-orange-start"
                                                />
                                                <label htmlFor="videoUrl" className="text-gray-900 dark:text-white">Usar URL</label>
                                            </div>
                                        </div>

                                        {courseData.introVideoType === 'file' ? (
                                            <div>
                                                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">Archivo de Video</label>
                                                <label className="inline-flex items-center px-4 py-2 bg-orange-start text-black font-semibold rounded-lg cursor-pointer hover:brightness-110 transition-all">
                                                    Seleccionar archivo
                                                    <input
                                                        type="file"
                                                        accept="video/*"
                                                        onChange={handleVideoUpload}
                                                        className="hidden"
                                                    />
                                                </label>
                                                {!courseData.introVideoFile && !courseData.introVideoUrl && (
                                                    <span className="ml-3 text-gray-500 dark:text-gray-400 text-sm">Sin archivo seleccionado</span>
                                                )}
                                            </div>
                                        ) : (
                                            <div>
                                                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">URL del Video</label>
                                                <input
                                                    type="url"
                                                    value={courseData.introVideoUrl}
                                                    onChange={(e) => setCourseData({ ...courseData, introVideoUrl: e.target.value })}
                                                    placeholder="https://youtu.be/2h-5SkNlyi1UP3I=DkBRcROpf_ZoTb_I"
                                                    className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Vista Previa */}
                    <div className="space-y-6">
                        <div className="bg-gray-50 dark:bg-prof-black p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                            <h3 className="text-2xl font-bold text-orange-start mb-6">Vista Previa</h3>
                            
                            {/* Preview de la imagen */}
                            <div className="mb-4">
                                {courseData.coverImage ? (
                                    <img
                                        src={courseData.coverImage}
                                        alt="Preview"
                                        className="w-full aspect-video object-cover rounded-lg border-2 border-gray-300 dark:border-gray-700"
                                    />
                                ) : (
                                    <div className="w-full aspect-video bg-gray-200 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-400 dark:border-gray-600 flex items-center justify-center">
                                        <span className="text-gray-400 dark:text-gray-500">Sin miniatura</span>
                                    </div>
                                )}
                            </div>

                            {/* Título y descripción preview */}
                            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                {courseData.title || 'Curso de Introducción a React'}
                            </h4>
                            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                                {courseData.description || 'Aprende los fundamentos de React, hooks, y cómo construir aplicaciones interactivas desde cero.'}
                            </p>

                            {/* Información del curso en la preview */}
                            <div className="bg-white dark:bg-prof-black-light rounded-lg p-4 mb-4 border border-gray-200 dark:border-gray-700 space-y-3">
                                {/* Precio */}
                                {courseData.price && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Precio:</span>
                                        <span className="text-lg font-bold text-orange-start">${courseData.price} MXN</span>
                                    </div>
                                )}

                                {/* Nivel */}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Nivel:</span>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {courseData.level === 'beginner' && '📗 Principiante'}
                                        {courseData.level === 'intermediate' && '📘 Intermedio'}
                                        {courseData.level === 'advanced' && '📕 Avanzado'}
                                    </span>
                                </div>

                                {/* Duración */}
                                {courseData.duration && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Duración:</span>
                                        <span className="text-sm font-semibold text-gray-900 dark:text-white">⏱️ {courseData.duration} horas</span>
                                    </div>
                                )}

                                {/* Requisitos */}
                                {courseData.prerequisites && (
                                    <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">📋 Requisitos Previos:</p>
                                        <ul className="list-disc list-inside space-y-1">
                                            {courseData.prerequisites.split('\n').filter((r: string) => r.trim()).map((req: string, idx: number) => (
                                                <li key={idx} className="text-xs text-gray-600 dark:text-gray-400">{req}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Beneficios */}
                                {courseData.benefits && (
                                    <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">✨ Beneficios:</p>
                                        <ul className="list-disc list-inside space-y-1">
                                            {courseData.benefits.split('\n').filter((b: string) => b.trim()).map((benefit: string, idx: number) => (
                                                <li key={idx} className="text-xs text-gray-600 dark:text-gray-400">{benefit}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            {/* Preview del video de introducción */}
                            {courseData.hasIntroVideo && courseData.introVideoUrl && (() => {
                                const videoData = getVideoEmbedUrl(courseData.introVideoUrl);
                                if (!videoData) return null;

                                return (
                                    <div className="mb-4">
                                        <h5 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Video de Introducción</h5>
                                        <div className="w-full aspect-video bg-black rounded-lg border-2 border-gray-300 dark:border-gray-700 overflow-hidden">
                                            {videoData.type === 'youtube' ? (
                                                <iframe
                                                    key={courseData.introVideoUrl}
                                                    src={videoData.url}
                                                    className="w-full h-full"
                                                    frameBorder="0"
                                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                    allowFullScreen
                                                    title="Video de introducción"
                                                />
                                            ) : (
                                                <video
                                                    key={courseData.introVideoUrl}
                                                    src={videoData.url}
                                                    className="w-full h-full"
                                                    controls
                                                    preload="metadata"
                                                >
                                                    Tu navegador no soporta video HTML5.
                                                </video>
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Botón Gestionar Contenido */}
                            <button
                                onClick={() => setShowContentManager(true)}
                                className="w-full py-3 bg-orange-start text-black font-bold rounded-lg hover:brightness-110 transition-all"
                            >
                                Gestionar Contenido
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="border-t border-gray-200 dark:border-gray-700 p-6 flex justify-end gap-3 flex-shrink-0">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleAddCourse}
                        disabled={isSaving}
                        className="px-6 py-2 bg-orange-start text-black font-bold rounded-lg hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSaving ? 'Guardando...' : 'Guardar'}
                    </button>
                </div>
            </div>
        </div>
    );
};
