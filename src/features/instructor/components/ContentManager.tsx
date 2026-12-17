import React, { useState } from 'react';
import { GripVertical } from 'lucide-react';

interface AssignmentConfig {
    title: string;
    instructions: string;
    rubric?: string;
    dueDate?: string; // ISO date string
    allowLateSubmissions: boolean;
    submissionType: 'file' | 'text';
    allowedFileTypes?: string[]; // ['pdf', 'ppt', 'zip']
    maxPoints: number;
    isOptional: boolean;
}

interface ExamConfig {
    timeLimit?: number; // en minutos (solo para exámenes)
    randomizeQuestions: boolean;
    randomizeOptions: boolean;
    maxAttempts?: number; // Solo para exámenes
    waitTimeBetweenAttempts?: number; // en horas (solo para exámenes)
    showFeedback: boolean;
    showCorrectAnswers: boolean;
    useQuestionBank: boolean;
    questions: ExamQuestion[];
}

interface ExamQuestion {
    id: string;
    question: string;
    type: 'multiple-choice' | 'true-false' | 'open';
    options?: string[];
    correctAnswer: string | number;
    explanation?: string;
    points: number;
}

interface Module {
    id: string;
    title: string;
    type: 'content' | 'evaluation' | 'exam' | 'assignment';
    blocks: Block[];
    examConfig?: ExamConfig;
    assignmentConfig?: AssignmentConfig;
}

interface Block {
    id: string;
    type: 'text' | 'image' | 'url' | 'video';
    title: string;
    content: string;
    file?: File | null;
    preview?: string;
    uploadType?: 'file' | 'url'; // Para imágenes y videos
}

interface ContentManagerProps {
    courseData: any;
    onBack: () => void;
    onSave: (modules: Module[]) => void;
}

export const ContentManager: React.FC<ContentManagerProps> = ({ courseData, onBack, onSave }) => {
    const [modules, setModules] = useState<Module[]>(
        courseData.modules && courseData.modules.length > 0 
            ? courseData.modules 
            : [{
                id: '1',
                title: 'Módulo 1: Bienvenida',
                type: 'content',
                blocks: []
            }]
    );
    const [selectedModule, setSelectedModule] = useState<Module | null>(modules[0]);
    const [editingBlock, setEditingBlock] = useState<Block | null>(null);
    const [draggedModuleId, setDraggedModuleId] = useState<string | null>(null);
    const [editingQuestion, setEditingQuestion] = useState<ExamQuestion | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const addModule = (type: 'content' | 'evaluation' | 'exam' | 'assignment') => {
        const newModule: Module = {
            id: Date.now().toString(),
            type,
            title: type === 'evaluation' 
                ? `Evaluación Módulo ${modules.length}` 
                : type === 'exam'
                ? 'Examen Final'
                : type === 'assignment'
                ? 'Nueva Tarea/Actividad'
                : `Módulo ${modules.length + 1}: Nuevo Módulo`,
            blocks: [],
            ...((type === 'exam' || type === 'evaluation') && {
                examConfig: {
                    randomizeQuestions: false,
                    randomizeOptions: false,
                    ...(type === 'exam' && { 
                        maxAttempts: 3,
                        timeLimit: 60
                    }),
                    showFeedback: true,
                    showCorrectAnswers: true,
                    useQuestionBank: false,
                    questions: []
                }
            }),
            ...(type === 'assignment' && {
                assignmentConfig: {
                    title: '',
                    instructions: '',
                    allowLateSubmissions: false,
                    submissionType: 'file',
                    allowedFileTypes: ['pdf'],
                    maxPoints: 100,
                    isOptional: false
                }
            })
        };
        setModules([...modules, newModule]);
    };

    const deleteModule = (moduleId: string) => {
        setModules(modules.filter(m => m.id !== moduleId));
        if (selectedModule?.id === moduleId) {
            setSelectedModule(modules[0] || null);
        }
    };

    const updateModuleTitle = (moduleId: string, title: string) => {
        setModules(modules.map(m => m.id === moduleId ? { ...m, title } : m));
        if (selectedModule?.id === moduleId) {
            setSelectedModule({ ...selectedModule, title });
        }
    };

    // Drag and Drop handlers
    const handleDragStart = (moduleId: string) => {
        setDraggedModuleId(moduleId);
    };

    const handleDragOver = (e: React.DragEvent, targetModuleId: string) => {
        e.preventDefault();
        if (!draggedModuleId || draggedModuleId === targetModuleId) return;

        const draggedIndex = modules.findIndex(m => m.id === draggedModuleId);
        const targetIndex = modules.findIndex(m => m.id === targetModuleId);

        if (draggedIndex === -1 || targetIndex === -1) return;

        const newModules = [...modules];
        const [draggedModule] = newModules.splice(draggedIndex, 1);
        newModules.splice(targetIndex, 0, draggedModule);

        setModules(newModules);
    };

    const handleDragEnd = () => {
        setDraggedModuleId(null);
    };

    const addBlock = (type: 'text' | 'image' | 'url' | 'video') => {
        if (!selectedModule) return;
        
        const newBlock: Block = {
            id: Date.now().toString(),
            type,
            title: '',
            content: ''
        };
        
        setEditingBlock(newBlock);
    };

    const saveBlock = () => {
        if (!editingBlock || !selectedModule) return;

        const updatedModules = modules.map(m => {
            if (m.id === selectedModule.id) {
                const existingIndex = m.blocks.findIndex(b => b.id === editingBlock.id);
                if (existingIndex >= 0) {
                    // Update existing block
                    m.blocks[existingIndex] = editingBlock;
                } else {
                    // Add new block
                    m.blocks.push(editingBlock);
                }
            }
            return m;
        });

        setModules(updatedModules);
        setSelectedModule(updatedModules.find(m => m.id === selectedModule.id) || null);
        setEditingBlock(null);
    };

    const deleteBlock = (blockId: string) => {
        if (!selectedModule) return;

        const updatedModules = modules.map(m => {
            if (m.id === selectedModule.id) {
                m.blocks = m.blocks.filter(b => b.id !== blockId);
            }
            return m;
        });

        setModules(updatedModules);
        setSelectedModule(updatedModules.find(m => m.id === selectedModule.id) || null);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && editingBlock) {
            setEditingBlock({
                ...editingBlock,
                file,
                preview: URL.createObjectURL(file)
            });
        }
    };

    // Funciones para manejar exámenes y evaluaciones
    const updateExamConfig = (key: keyof ExamConfig, value: any) => {
        if (!selectedModule || (selectedModule.type !== 'exam' && selectedModule.type !== 'evaluation')) return;

        const updatedModules = modules.map(m => {
            if (m.id === selectedModule.id && m.examConfig) {
                return {
                    ...m,
                    examConfig: {
                        ...m.examConfig,
                        [key]: value
                    }
                };
            }
            return m;
        });

        setModules(updatedModules);
        setSelectedModule(updatedModules.find(m => m.id === selectedModule.id) || null);
    };

    const addQuestion = () => {
        const newQuestion: ExamQuestion = {
            id: Date.now().toString(),
            question: '',
            type: 'multiple-choice',
            options: ['', '', '', ''],
            correctAnswer: 0,
            points: 1
        };
        setEditingQuestion(newQuestion);
    };

    const saveQuestion = () => {
        if (!editingQuestion || !selectedModule || !selectedModule.examConfig) return;

        const updatedModules = modules.map(m => {
            if (m.id === selectedModule.id && m.examConfig) {
                const existingIndex = m.examConfig.questions.findIndex(q => q.id === editingQuestion.id);
                if (existingIndex >= 0) {
                    m.examConfig.questions[existingIndex] = editingQuestion;
                } else {
                    m.examConfig.questions.push(editingQuestion);
                }
            }
            return m;
        });

        setModules(updatedModules);
        setSelectedModule(updatedModules.find(m => m.id === selectedModule.id) || null);
        setEditingQuestion(null);
    };

    const deleteQuestion = (questionId: string) => {
        if (!selectedModule || !selectedModule.examConfig) return;

        const updatedModules = modules.map(m => {
            if (m.id === selectedModule.id && m.examConfig) {
                m.examConfig.questions = m.examConfig.questions.filter(q => q.id !== questionId);
            }
            return m;
        });

        setModules(updatedModules);
        setSelectedModule(updatedModules.find(m => m.id === selectedModule.id) || null);
    };

    // Funciones para manejar tareas/actividades
    const updateAssignmentConfig = (key: keyof AssignmentConfig, value: any) => {
        if (!selectedModule || selectedModule.type !== 'assignment') return;

        const updatedModules = modules.map(m => {
            if (m.id === selectedModule.id && m.assignmentConfig) {
                return {
                    ...m,
                    assignmentConfig: {
                        ...m.assignmentConfig,
                        [key]: value
                    }
                };
            }
            return m;
        });

        setModules(updatedModules);
        setSelectedModule(updatedModules.find(m => m.id === selectedModule.id) || null);
    };

    const toggleFileType = (fileType: string) => {
        if (!selectedModule || !selectedModule.assignmentConfig) return;

        const currentTypes = selectedModule.assignmentConfig.allowedFileTypes || [];
        const newTypes = currentTypes.includes(fileType)
            ? currentTypes.filter(t => t !== fileType)
            : [...currentTypes, fileType];

        updateAssignmentConfig('allowedFileTypes', newTypes.length > 0 ? newTypes : ['pdf']);
    };

    const handleSaveModules = async () => {
        setIsSaving(true);
        try {
            // Si el curso tiene un _id, guardar en el backend
            if (courseData._id) {
                const token = localStorage.getItem('authToken');
                const API_BASE_URL = 'http://localhost:4000';
                
                // Transformar módulos al formato del backend
                const backendModules = modules.map(module => ({
                    title: module.title,
                    description: module.type === 'content' ? 'Módulo de contenido' : 
                                module.type === 'evaluation' ? 'Evaluación' :
                                module.type === 'exam' ? 'Examen' : 'Tarea/Actividad',
                    type: module.type,
                    blocks: module.blocks.map(block => ({
                        id: block.id.toString(), // Asegurar que sea string
                        type: block.type,
                        title: block.title || '',
                        content: block.content || '',
                        preview: block.preview || '',
                        uploadType: block.uploadType || 'url'
                    })),
                    examConfig: module.examConfig ? {
                        randomizeQuestions: module.examConfig.randomizeQuestions || false,
                        randomizeOptions: module.examConfig.randomizeOptions || false,
                        timeLimit: module.examConfig.timeLimit || 0,
                        maxAttempts: module.examConfig.maxAttempts || 0,
                        waitTimeBetweenAttempts: module.examConfig.waitTimeBetweenAttempts || 0,
                        showFeedback: module.examConfig.showFeedback !== undefined ? module.examConfig.showFeedback : true,
                        showCorrectAnswers: module.examConfig.showCorrectAnswers !== undefined ? module.examConfig.showCorrectAnswers : true,
                        useQuestionBank: module.examConfig.useQuestionBank || false,
                        questions: module.examConfig.questions ? module.examConfig.questions.map(q => ({
                            id: q.id.toString(),
                            question: q.question || '',
                            type: q.type || 'multiple-choice',
                            options: q.options || [],
                            correctAnswer: q.correctAnswer,
                            explanation: q.explanation || '',
                            points: q.points || 1
                        })) : []
                    } : undefined,
                    assignmentConfig: module.assignmentConfig ? {
                        title: module.assignmentConfig.title || '',
                        instructions: module.assignmentConfig.instructions || '',
                        rubric: module.assignmentConfig.rubric || '',
                        dueDate: module.assignmentConfig.dueDate || '',
                        allowLateSubmissions: module.assignmentConfig.allowLateSubmissions || false,
                        submissionType: module.assignmentConfig.submissionType || 'file',
                        allowedFileTypes: module.assignmentConfig.allowedFileTypes || [],
                        maxPoints: module.assignmentConfig.maxPoints || 100,
                        isOptional: module.assignmentConfig.isOptional || false
                    } : undefined,
                }));

                console.log('Enviando módulos al backend:', backendModules);

                const response = await fetch(`${API_BASE_URL}/api/courses/${courseData._id}`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ modules: backendModules })
                });

                if (response.ok) {
                    alert('Módulos guardados exitosamente en el backend');
                    onSave(modules);
                } else {
                    const errorData = await response.json();
                    console.error('Error del backend:', errorData);
                    alert('Error al guardar módulos: ' + (errorData.message || 'Error desconocido'));
                }
            } else {
                // Si no hay _id, solo pasar al componente padre
                alert('Módulos guardados. Recuerda guardar el curso para aplicar los cambios.');
                onSave(modules);
            }
        } catch (error: any) {
            console.error('Error al guardar módulos:', error);
            alert('Error al guardar módulos: ' + error.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-white dark:bg-prof-black z-[9999] flex overflow-hidden">
            {/* Sidebar - Lista de Módulos */}
            <div className="w-80 bg-gray-50 dark:bg-prof-black-light border-r border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Estructura del Curso</h3>
                    <div className="flex gap-2">
                        <button
                            onClick={handleSaveModules}
                            disabled={isSaving}
                            className="flex-1 py-2 bg-orange-start text-black font-semibold rounded-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSaving ? 'Guardando...' : 'Guardar'}
                        </button>
                        <button
                            onClick={onBack}
                            className="flex-1 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                        >
                            Volver
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {modules.map((module) => (
                        <div
                            key={module.id}
                            draggable
                            onDragStart={() => handleDragStart(module.id)}
                            onDragOver={(e) => handleDragOver(e, module.id)}
                            onDragEnd={handleDragEnd}
                            className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                selectedModule?.id === module.id
                                    ? 'bg-orange-start/20 border-orange-start'
                                    : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
                            } ${draggedModuleId === module.id ? 'opacity-50' : ''}`}
                            onClick={() => setSelectedModule(module)}
                        >
                            <div className="flex items-center gap-2">
                                <GripVertical className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0 cursor-grab active:cursor-grabbing" />
                                <span className="text-gray-900 dark:text-white text-sm font-medium flex-1">{module.title}</span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteModule(module.id);
                                    }}
                                    className="text-red-500 hover:text-red-400 text-xs"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
                    <button
                        onClick={() => addModule('content')}
                        className="w-full py-2 bg-white dark:bg-gray-800 text-orange-start font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 border border-orange-start"
                    >
                        + Añadir Módulo de Contenido
                    </button>
                    <button
                        onClick={() => addModule('evaluation')}
                        className="w-full py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-700"
                    >
                        + Añadir Módulo de Evaluación
                    </button>
                    <button
                        onClick={() => addModule('assignment')}
                        className="w-full py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-700"
                    >
                        + Añadir Módulo de Actividad/Tarea
                    </button>
                    <button
                        onClick={() => addModule('exam')}
                        className="w-full py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-700"
                    >
                        + Añadir Examen Final
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto p-8 bg-white dark:bg-prof-black">
                {selectedModule ? (
                    <div>
                        <div className="mb-6">
                            <h2 className="text-3xl font-bold text-orange-start mb-2">
                                Editando Módulo: {selectedModule.title}
                            </h2>
                            <input
                                type="text"
                                value={selectedModule.title}
                                onChange={(e) => updateModuleTitle(selectedModule.id, e.target.value)}
                                className="text-xl p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white w-full max-w-2xl"
                                placeholder="Título del Módulo"
                            />
                        </div>

                        {/* Contenido especial para Exámenes */}
                        {selectedModule.type === 'exam' && selectedModule.examConfig ? (
                            <div className="space-y-6">
                                {/* Configuración del Examen */}
                                <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">⚙️ Configuración del Examen</h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Límite de Tiempo */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                                ⏱️ Límite de Tiempo (minutos)
                                            </label>
                                            <input
                                                type="number"
                                                value={selectedModule.examConfig.timeLimit || ''}
                                                onChange={(e) => updateExamConfig('timeLimit', parseInt(e.target.value) || undefined)}
                                                placeholder="60"
                                                className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                            />
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Dejar vacío para sin límite</p>
                                        </div>

                                        {/* Intentos Máximos */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                                🔄 Número Máximo de Intentos
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                max="10"
                                                value={selectedModule.examConfig.maxAttempts}
                                                onChange={(e) => updateExamConfig('maxAttempts', parseInt(e.target.value) || 1)}
                                                className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        {/* Tiempo de Espera entre Intentos */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                                ⏳ Tiempo de Espera entre Intentos (horas)
                                            </label>
                                            <input
                                                type="number"
                                                value={selectedModule.examConfig.waitTimeBetweenAttempts || ''}
                                                onChange={(e) => updateExamConfig('waitTimeBetweenAttempts', parseInt(e.target.value) || undefined)}
                                                placeholder="0"
                                                className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                            />
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">0 = sin espera</p>
                                        </div>
                                    </div>

                                    <div className="mt-6 space-y-3">
                                        {/* Orden Aleatorio de Preguntas */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">🔀 Orden Aleatorio de Preguntas</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Evita copias mostrando preguntas en diferente orden</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.randomizeQuestions}
                                                    onChange={(e) => updateExamConfig('randomizeQuestions', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Orden Aleatorio de Opciones */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">🎲 Orden Aleatorio de Opciones</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Mezcla el orden de las respuestas en cada intento</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.randomizeOptions}
                                                    onChange={(e) => updateExamConfig('randomizeOptions', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Mostrar Feedback */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">💬 Mostrar Feedback al Finalizar</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Muestra explicaciones después del intento final</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.showFeedback}
                                                    onChange={(e) => updateExamConfig('showFeedback', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Mostrar Respuestas Correctas */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">✅ Mostrar Respuestas Correctas</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Indica cuál era la respuesta correcta al finalizar</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.showCorrectAnswers}
                                                    onChange={(e) => updateExamConfig('showCorrectAnswers', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Usar Banco de Preguntas */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">📚 Usar Banco de Preguntas</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Importa preguntas desde un banco centralizado</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.useQuestionBank}
                                                    onChange={(e) => updateExamConfig('useQuestionBank', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Lista de Preguntas */}
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            📝 Preguntas del Examen ({selectedModule.examConfig.questions.length})
                                        </h3>
                                        <button
                                            onClick={addQuestion}
                                            className="px-4 py-2 bg-orange-start text-black font-semibold rounded-lg hover:brightness-110"
                                        >
                                            + Agregar Pregunta
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        {selectedModule.examConfig.questions.map((question, index) => (
                                            <div key={question.id} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="px-2 py-1 bg-orange-start/20 text-orange-start text-xs font-semibold rounded">
                                                                Pregunta {index + 1}
                                                            </span>
                                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                                {question.type === 'multiple-choice' ? '✓ Opción Múltiple' : 
                                                                 question.type === 'true-false' ? '✓ Verdadero/Falso' : '✍️ Abierta'}
                                                            </span>
                                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                                {question.points} {question.points === 1 ? 'punto' : 'puntos'}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-900 dark:text-white font-medium">
                                                            {question.question || 'Sin pregunta'}
                                                        </p>
                                                        {question.type === 'multiple-choice' && question.options && (
                                                            <div className="mt-2 ml-4 space-y-1">
                                                                {question.options.map((opt, i) => (
                                                                    <div key={i} className="flex items-center gap-2">
                                                                        <span className={`text-sm ${i === question.correctAnswer ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-gray-600 dark:text-gray-400'}`}>
                                                                            {String.fromCharCode(65 + i)}) {opt || '(vacía)'}
                                                                            {i === question.correctAnswer && ' ✓'}
                                                                        </span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => setEditingQuestion(question)}
                                                            className="text-blue-500 hover:text-blue-400 text-sm font-medium"
                                                        >
                                                            Editar
                                                        </button>
                                                        <button
                                                            onClick={() => deleteQuestion(question.id)}
                                                            className="text-red-500 hover:text-red-400 text-sm font-medium"
                                                        >
                                                            Eliminar
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        
                                        {selectedModule.examConfig.questions.length === 0 && (
                                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                                No hay preguntas aún. Haz clic en "Agregar Pregunta" para comenzar.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : selectedModule.type === 'evaluation' && selectedModule.examConfig ? (
                            /* Contenido especial para Evaluaciones */
                            <div className="space-y-6">
                                {/* Configuración Simple de la Evaluación */}
                                <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">⚙️ Configuración de la Evaluación</h3>
                                    
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                        Las evaluaciones pueden realizarse sin límite de tiempo ni restricción de intentos.
                                    </p>

                                    <div className="space-y-3">
                                        {/* Orden Aleatorio de Preguntas */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">🔀 Orden Aleatorio de Preguntas</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Evita copias mostrando preguntas en diferente orden</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.randomizeQuestions}
                                                    onChange={(e) => updateExamConfig('randomizeQuestions', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Orden Aleatorio de Opciones */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">🎲 Orden Aleatorio de Opciones</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Mezcla el orden de las respuestas en cada intento</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.randomizeOptions}
                                                    onChange={(e) => updateExamConfig('randomizeOptions', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Mostrar Feedback */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">💬 Mostrar Feedback al Finalizar</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Muestra explicaciones después de completar</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.showFeedback}
                                                    onChange={(e) => updateExamConfig('showFeedback', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Mostrar Respuestas Correctas */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">✅ Mostrar Respuestas Correctas</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Indica cuál era la respuesta correcta al finalizar</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.showCorrectAnswers}
                                                    onChange={(e) => updateExamConfig('showCorrectAnswers', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Usar Banco de Preguntas */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">📚 Usar Banco de Preguntas</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Importa preguntas desde un banco centralizado</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.examConfig.useQuestionBank}
                                                    onChange={(e) => updateExamConfig('useQuestionBank', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Lista de Preguntas */}
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            📝 Preguntas del Examen ({selectedModule.examConfig.questions.length})
                                        </h3>
                                        <button
                                            onClick={addQuestion}
                                            className="px-4 py-2 bg-orange-start text-black font-semibold rounded-lg hover:brightness-110"
                                        >
                                            + Agregar Pregunta
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        {selectedModule.examConfig.questions.map((question, index) => (
                                            <div key={question.id} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="px-2 py-1 bg-orange-start/20 text-orange-start text-xs font-semibold rounded">
                                                                Pregunta {index + 1}
                                                            </span>
                                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                                {question.type === 'multiple-choice' ? '✓ Opción Múltiple' : 
                                                                 question.type === 'true-false' ? '✓ Verdadero/Falso' : '✍️ Abierta'}
                                                            </span>
                                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                                {question.points} {question.points === 1 ? 'punto' : 'puntos'}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-900 dark:text-white font-medium">
                                                            {question.question || 'Sin pregunta'}
                                                        </p>
                                                        {question.type === 'multiple-choice' && question.options && (
                                                            <div className="mt-2 ml-4 space-y-1">
                                                                {question.options.map((opt, i) => (
                                                                    <div key={i} className="flex items-center gap-2">
                                                                        <span className={`text-sm ${i === question.correctAnswer ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-gray-600 dark:text-gray-400'}`}>
                                                                            {String.fromCharCode(65 + i)}) {opt || '(vacía)'}
                                                                            {i === question.correctAnswer && ' ✓'}
                                                                        </span>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => setEditingQuestion(question)}
                                                            className="text-blue-500 hover:text-blue-400 text-sm font-medium"
                                                        >
                                                            Editar
                                                        </button>
                                                        <button
                                                            onClick={() => deleteQuestion(question.id)}
                                                            className="text-red-500 hover:text-red-400 text-sm font-medium"
                                                        >
                                                            Eliminar
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        
                                        {selectedModule.examConfig.questions.length === 0 && (
                                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                                No hay preguntas aún. Haz clic en "Agregar Pregunta" para comenzar.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : selectedModule.type === 'assignment' && selectedModule.assignmentConfig ? (
                            /* Contenido especial para Tareas/Actividades */
                            <div className="space-y-6">
                                <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">📋 Configuración de la Tarea</h3>

                                    {/* Título de la Tarea */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                            Título de la Tarea *
                                        </label>
                                        <input
                                            type="text"
                                            value={selectedModule.assignmentConfig.title}
                                            onChange={(e) => updateAssignmentConfig('title', e.target.value)}
                                            placeholder="Proyecto Final: Análisis de Datos del Trimestre"
                                            className="w-full p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                        />
                                    </div>

                                    {/* Instrucciones Detalladas */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                            Instrucciones Detalladas *
                                        </label>
                                        <textarea
                                            value={selectedModule.assignmentConfig.instructions}
                                            onChange={(e) => updateAssignmentConfig('instructions', e.target.value)}
                                            rows={6}
                                            placeholder="Describe qué se espera de la entrega, requisitos, formato, etc."
                                            className="w-full p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white resize-none"
                                        />
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            Incluye aquí la rúbrica de calificación si aplica
                                        </p>
                                    </div>

                                    {/* Rúbrica (Opcional) */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                            Rúbrica de Calificación (Opcional)
                                        </label>
                                        <textarea
                                            value={selectedModule.assignmentConfig.rubric || ''}
                                            onChange={(e) => updateAssignmentConfig('rubric', e.target.value)}
                                            rows={4}
                                            placeholder="Criterios de evaluación detallados..."
                                            className="w-full p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white resize-none"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        {/* Fecha y Hora de Entrega */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                                📅 Fecha y Hora de Entrega Límite
                                            </label>
                                            <input
                                                type="datetime-local"
                                                value={selectedModule.assignmentConfig.dueDate || ''}
                                                onChange={(e) => updateAssignmentConfig('dueDate', e.target.value)}
                                                className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        {/* Máxima Puntuación */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                                🎯 Máxima Puntuación *
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                max="1000"
                                                value={selectedModule.assignmentConfig.maxPoints}
                                                onChange={(e) => updateAssignmentConfig('maxPoints', parseInt(e.target.value) || 100)}
                                                className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                            />
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                Puntos para cálculo de nota final
                                            </p>
                                        </div>
                                    </div>

                                    {/* Tipo de Entrega */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                                            📎 Tipo de Entrega
                                        </label>
                                        <div className="flex gap-3 mb-3">
                                            <button
                                                onClick={() => updateAssignmentConfig('submissionType', 'file')}
                                                className={`px-4 py-2 rounded-lg font-medium ${
                                                    selectedModule.assignmentConfig.submissionType === 'file'
                                                        ? 'bg-orange-start text-black'
                                                        : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                                }`}
                                            >
                                                📁 Subir Archivo
                                            </button>
                                            <button
                                                onClick={() => updateAssignmentConfig('submissionType', 'text')}
                                                className={`px-4 py-2 rounded-lg font-medium ${
                                                    selectedModule.assignmentConfig.submissionType === 'text'
                                                        ? 'bg-orange-start text-black'
                                                        : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                                }`}
                                            >
                                                ✍️ Texto en Línea
                                            </button>
                                        </div>

                                        {/* Tipos de archivo permitidos (solo si es file) */}
                                        {selectedModule.assignmentConfig.submissionType === 'file' && (
                                            <div className="ml-4 p-3 bg-white dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600">
                                                <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                                                    Tipos de archivo permitidos:
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {['pdf', 'ppt', 'pptx', 'doc', 'docx', 'zip', 'rar'].map((type) => (
                                                        <label key={type} className="flex items-center gap-2 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedModule.assignmentConfig?.allowedFileTypes?.includes(type)}
                                                                onChange={() => toggleFileType(type)}
                                                                className="w-4 h-4 text-orange-start"
                                                            />
                                                            <span className="text-sm text-gray-900 dark:text-white uppercase">
                                                                {type}
                                                            </span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {/* Permitir Entregas Tardías */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">⏰ Permitir Entregas Tardías</label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Se marcarán como "Tardía" en los reportes
                                                </p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModule.assignmentConfig.allowLateSubmissions}
                                                    onChange={(e) => updateAssignmentConfig('allowLateSubmissions', e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>

                                        {/* Visibilidad de la Tarea */}
                                        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <label className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {selectedModule.assignmentConfig.isOptional ? '⭐ Actividad Opcional' : '✅ Actividad Obligatoria'}
                                                </label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {selectedModule.assignmentConfig.isOptional 
                                                        ? 'No es necesaria para finalizar el curso'
                                                        : 'Requerida para completar el curso'
                                                    }
                                                </p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={!selectedModule.assignmentConfig.isOptional}
                                                    onChange={(e) => updateAssignmentConfig('isOptional', !e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-300 dark:bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-start/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-start"></div>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Resumen */}
                                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                        <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">📊 Resumen de la Tarea</h4>
                                        <div className="text-xs text-blue-800 dark:text-blue-400 space-y-1">
                                            <p>• Puntuación: {selectedModule.assignmentConfig.maxPoints} puntos</p>
                                            <p>• Tipo: {selectedModule.assignmentConfig.submissionType === 'file' ? 'Subida de archivo' : 'Texto en línea'}</p>
                                            {selectedModule.assignmentConfig.dueDate && (
                                                <p>• Fecha límite: {new Date(selectedModule.assignmentConfig.dueDate).toLocaleString('es-ES')}</p>
                                            )}
                                            <p>• Estado: {selectedModule.assignmentConfig.isOptional ? 'Opcional' : 'Obligatoria'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Contenido normal para módulos de contenido */
                            <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Contenido del Módulo</h3>
                            
                            {/* Lista de bloques */}
                            <div className="space-y-4 mb-6">
                                {selectedModule.blocks.map((block) => (
                                    <div key={block.id} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="px-2 py-1 bg-orange-start/20 text-orange-start text-xs font-semibold rounded">
                                                    {block.type.toUpperCase()}
                                                </span>
                                                <span className="text-gray-900 dark:text-white font-medium">{block.title}</span>
                                            </div>
                                            <button
                                                onClick={() => deleteBlock(block.id)}
                                                className="text-red-500 hover:text-red-400 font-bold"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                        {block.type === 'text' && (
                                            <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">{block.content}</p>
                                        )}
                                        {block.type === 'image' && block.preview && (
                                            <img src={block.preview} alt="Preview" className="w-32 h-20 object-cover rounded mt-2" />
                                        )}
                                        {block.type === 'url' && (
                                            <a href={block.content} className="text-blue-500 dark:text-blue-400 text-sm hover:underline" target="_blank" rel="noopener noreferrer">
                                                {block.content}
                                            </a>
                                        )}
                                        {block.type === 'video' && block.preview && (
                                            <video src={block.preview} className="w-48 h-32 object-cover rounded mt-2" controls />
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Botones para agregar bloques */}
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={() => addBlock('text')}
                                    className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600"
                                >
                                    + Texto
                                </button>
                                <button
                                    onClick={() => addBlock('image')}
                                    className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600"
                                >
                                    + Imagen
                                </button>
                                <button
                                    onClick={() => addBlock('video')}
                                    className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600"
                                >
                                    + Video
                                </button>
                                <button
                                    onClick={() => addBlock('url')}
                                    className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600"
                                >
                                    + URL
                                </button>
                            </div>
                        </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-400 dark:text-gray-500 text-lg">Selecciona un módulo para editar</p>
                    </div>
                )}
            </div>

            {/* Modal de edición de bloque */}
            {editingBlock && (
                <div className="fixed inset-0 bg-black/80 z-[10000] flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-prof-black-light p-8 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-orange-start">
                                {editingBlock.type === 'text' && 'Texto'}
                                {editingBlock.type === 'image' && 'Imagen'}
                                {editingBlock.type === 'video' && 'Video'}
                                {editingBlock.type === 'url' && 'URL'}
                            </h3>
                            <button
                                onClick={() => setEditingBlock(null)}
                                className="text-red-500 hover:text-red-400 font-bold text-xl"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-gray-900 dark:text-white font-medium mb-2">Título del Bloque</label>
                                <input
                                    type="text"
                                    value={editingBlock.title}
                                    onChange={(e) => setEditingBlock({ ...editingBlock, title: e.target.value })}
                                    placeholder={
                                        editingBlock.type === 'text' ? 'Introducción al curso' :
                                        editingBlock.type === 'image' ? 'Diagrama de Arquitectura' :
                                        editingBlock.type === 'url' ? 'Documentación Oficial' :
                                        'Video de bienvenida'
                                    }
                                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                />
                            </div>

                            {editingBlock.type === 'text' && (
                                <div>
                                    <label className="block text-gray-900 dark:text-white font-medium mb-2">Contenido</label>
                                    <textarea
                                        value={editingBlock.content}
                                        onChange={(e) => setEditingBlock({ ...editingBlock, content: e.target.value })}
                                        rows={8}
                                        placeholder="¡Bienvenido a este curso de React!"
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white resize-none"
                                    />
                                </div>
                            )}

                            {editingBlock.type === 'image' && (
                                <div>
                                    <label className="block text-gray-900 dark:text-white font-medium mb-2">Método de carga</label>
                                    <div className="flex gap-4 mb-4">
                                        <button
                                            onClick={() => setEditingBlock({ ...editingBlock, uploadType: 'file', preview: '', content: '' })}
                                            className={`px-4 py-2 rounded-lg font-medium ${
                                                editingBlock.uploadType === 'file' || !editingBlock.uploadType
                                                    ? 'bg-orange-start text-black'
                                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                            }`}
                                        >
                                            Subir Archivo
                                        </button>
                                        <button
                                            onClick={() => setEditingBlock({ ...editingBlock, uploadType: 'url', preview: '', file: null })}
                                            className={`px-4 py-2 rounded-lg font-medium ${
                                                editingBlock.uploadType === 'url'
                                                    ? 'bg-orange-start text-black'
                                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                            }`}
                                        >
                                            URL
                                        </button>
                                    </div>

                                    {(editingBlock.uploadType === 'file' || !editingBlock.uploadType) && (
                                        <>
                                            <label className="inline-flex items-center px-4 py-2 bg-orange-start text-black font-semibold rounded-lg cursor-pointer hover:brightness-110">
                                                Seleccionar archivo
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                            {editingBlock.preview && (
                                                <img src={editingBlock.preview} alt="Preview" className="mt-4 w-full max-h-64 object-contain rounded-lg border border-gray-300 dark:border-gray-700" />
                                            )}
                                        </>
                                    )}

                                    {editingBlock.uploadType === 'url' && (
                                        <>
                                            <input
                                                type="url"
                                                value={editingBlock.content}
                                                onChange={(e) => setEditingBlock({ ...editingBlock, content: e.target.value, preview: e.target.value })}
                                                placeholder="https://ejemplo.com/imagen.jpg"
                                                className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                            />
                                            {editingBlock.preview && (
                                                <img src={editingBlock.preview} alt="Preview" className="mt-4 w-full max-h-64 object-contain rounded-lg border border-gray-300 dark:border-gray-700" />
                                            )}
                                        </>
                                    )}
                                </div>
                            )}

                            {editingBlock.type === 'video' && (
                                <div>
                                    <label className="block text-gray-900 dark:text-white font-medium mb-2">Método de carga</label>
                                    <div className="flex gap-4 mb-4">
                                        <button
                                            onClick={() => setEditingBlock({ ...editingBlock, uploadType: 'file', preview: '', content: '' })}
                                            className={`px-4 py-2 rounded-lg font-medium ${
                                                editingBlock.uploadType === 'file' || !editingBlock.uploadType
                                                    ? 'bg-orange-start text-black'
                                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                            }`}
                                        >
                                            Subir Archivo
                                        </button>
                                        <button
                                            onClick={() => setEditingBlock({ ...editingBlock, uploadType: 'url', preview: '', file: null })}
                                            className={`px-4 py-2 rounded-lg font-medium ${
                                                editingBlock.uploadType === 'url'
                                                    ? 'bg-orange-start text-black'
                                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                            }`}
                                        >
                                            URL
                                        </button>
                                    </div>

                                    {(editingBlock.uploadType === 'file' || !editingBlock.uploadType) && (
                                        <>
                                            <label className="inline-flex items-center px-4 py-2 bg-orange-start text-black font-semibold rounded-lg cursor-pointer hover:brightness-110">
                                                Seleccionar archivo
                                                <input
                                                    type="file"
                                                    accept="video/*"
                                                    onChange={handleFileUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                            {editingBlock.preview && (
                                                <video src={editingBlock.preview} className="mt-4 w-full max-h-64 rounded-lg border border-gray-300 dark:border-gray-700" controls />
                                            )}
                                        </>
                                    )}

                                    {editingBlock.uploadType === 'url' && (
                                        <>
                                            <input
                                                type="url"
                                                value={editingBlock.content}
                                                onChange={(e) => setEditingBlock({ ...editingBlock, content: e.target.value, preview: e.target.value })}
                                                placeholder="https://ejemplo.com/video.mp4 o https://youtube.com/watch?v=..."
                                                className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                            />
                                            {editingBlock.preview && (
                                                <video src={editingBlock.preview} className="mt-4 w-full max-h-64 rounded-lg border border-gray-300 dark:border-gray-700" controls />
                                            )}
                                        </>
                                    )}
                                </div>
                            )}

                            {editingBlock.type === 'url' && (
                                <div>
                                    <label className="block text-gray-900 dark:text-white font-medium mb-2">URL</label>
                                    <input
                                        type="url"
                                        value={editingBlock.content}
                                        onChange={(e) => setEditingBlock({ ...editingBlock, content: e.target.value })}
                                        placeholder="https://react.dev"
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={saveBlock}
                                className="flex-1 py-3 bg-orange-start text-black font-bold rounded-lg hover:brightness-110"
                            >
                                Guardar Bloque
                            </button>
                            <button
                                onClick={() => setEditingBlock(null)}
                                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de edición de pregunta de examen */}
            {editingQuestion && (
                <div className="fixed inset-0 bg-black/80 z-[10000] flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-prof-black-light p-8 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-orange-start">
                                {editingQuestion.id ? 'Editar Pregunta' : 'Nueva Pregunta'}
                            </h3>
                            <button
                                onClick={() => setEditingQuestion(null)}
                                className="text-red-500 hover:text-red-400 font-bold text-xl"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Tipo de Pregunta */}
                            <div>
                                <label className="block text-gray-900 dark:text-white font-medium mb-2">Tipo de Pregunta</label>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setEditingQuestion({ 
                                            ...editingQuestion, 
                                            type: 'multiple-choice',
                                            options: ['', '', '', ''],
                                            correctAnswer: 0
                                        })}
                                        className={`px-4 py-2 rounded-lg font-medium ${
                                            editingQuestion.type === 'multiple-choice'
                                                ? 'bg-orange-start text-black'
                                                : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                        }`}
                                    >
                                        Opción Múltiple
                                    </button>
                                    <button
                                        onClick={() => setEditingQuestion({ 
                                            ...editingQuestion, 
                                            type: 'true-false',
                                            options: ['Verdadero', 'Falso'],
                                            correctAnswer: 0
                                        })}
                                        className={`px-4 py-2 rounded-lg font-medium ${
                                            editingQuestion.type === 'true-false'
                                                ? 'bg-orange-start text-black'
                                                : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                        }`}
                                    >
                                        Verdadero/Falso
                                    </button>
                                    <button
                                        onClick={() => setEditingQuestion({ 
                                            ...editingQuestion, 
                                            type: 'open',
                                            options: undefined
                                        })}
                                        className={`px-4 py-2 rounded-lg font-medium ${
                                            editingQuestion.type === 'open'
                                                ? 'bg-orange-start text-black'
                                                : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                                        }`}
                                    >
                                        Respuesta Abierta
                                    </button>
                                </div>
                            </div>

                            {/* Pregunta */}
                            <div>
                                <label className="block text-gray-900 dark:text-white font-medium mb-2">Pregunta *</label>
                                <textarea
                                    value={editingQuestion.question}
                                    onChange={(e) => setEditingQuestion({ ...editingQuestion, question: e.target.value })}
                                    rows={3}
                                    placeholder="¿Cuál es la capital de Francia?"
                                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white resize-none"
                                />
                            </div>

                            {/* Opciones (solo para multiple-choice y true-false) */}
                            {editingQuestion.type !== 'open' && editingQuestion.options && (
                                <div>
                                    <label className="block text-gray-900 dark:text-white font-medium mb-2">
                                        Opciones de Respuesta
                                    </label>
                                    <div className="space-y-2">
                                        {editingQuestion.options.map((option, index) => (
                                            <div key={index} className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    checked={editingQuestion.correctAnswer === index}
                                                    onChange={() => setEditingQuestion({ ...editingQuestion, correctAnswer: index })}
                                                    className="w-4 h-4 text-orange-start"
                                                />
                                                <span className="text-gray-900 dark:text-white font-medium">
                                                    {String.fromCharCode(65 + index)})
                                                </span>
                                                <input
                                                    type="text"
                                                    value={option}
                                                    onChange={(e) => {
                                                        const newOptions = [...editingQuestion.options!];
                                                        newOptions[index] = e.target.value;
                                                        setEditingQuestion({ ...editingQuestion, options: newOptions });
                                                    }}
                                                    placeholder={`Opción ${String.fromCharCode(65 + index)}`}
                                                    disabled={editingQuestion.type === 'true-false'}
                                                    className="flex-1 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white disabled:opacity-50"
                                                />
                                                {editingQuestion.type === 'multiple-choice' && editingQuestion.options!.length > 2 && (
                                                    <button
                                                        onClick={() => {
                                                            const newOptions = editingQuestion.options!.filter((_, i) => i !== index);
                                                            const currentAnswer = typeof editingQuestion.correctAnswer === 'number' ? editingQuestion.correctAnswer : 0;
                                                            setEditingQuestion({ 
                                                                ...editingQuestion, 
                                                                options: newOptions,
                                                                correctAnswer: currentAnswer >= newOptions.length ? 0 : currentAnswer
                                                            });
                                                        }}
                                                        className="text-red-500 hover:text-red-400"
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        {editingQuestion.type === 'multiple-choice' && (
                                            <button
                                                onClick={() => {
                                                    setEditingQuestion({ 
                                                        ...editingQuestion, 
                                                        options: [...editingQuestion.options!, '']
                                                    });
                                                }}
                                                className="text-orange-start hover:text-orange-600 text-sm font-medium"
                                            >
                                                + Agregar Opción
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                        Selecciona el círculo de la respuesta correcta
                                    </p>
                                </div>
                            )}

                            {/* Respuesta correcta para preguntas abiertas */}
                            {editingQuestion.type === 'open' && (
                                <div>
                                    <label className="block text-gray-900 dark:text-white font-medium mb-2">Respuesta Esperada (Referencia)</label>
                                    <textarea
                                        value={typeof editingQuestion.correctAnswer === 'string' ? editingQuestion.correctAnswer : ''}
                                        onChange={(e) => setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })}
                                        rows={3}
                                        placeholder="Respuesta modelo para calificación manual"
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white resize-none"
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Esta pregunta requiere calificación manual del instructor
                                    </p>
                                </div>
                            )}

                            {/* Explicación/Feedback */}
                            <div>
                                <label className="block text-gray-900 dark:text-white font-medium mb-2">
                                    Explicación (Opcional)
                                </label>
                                <textarea
                                    value={editingQuestion.explanation || ''}
                                    onChange={(e) => setEditingQuestion({ ...editingQuestion, explanation: e.target.value })}
                                    rows={2}
                                    placeholder="Se mostrará al estudiante si falla o después del intento final"
                                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white resize-none"
                                />
                            </div>

                            {/* Puntos */}
                            <div>
                                <label className="block text-gray-900 dark:text-white font-medium mb-2">Puntos</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={editingQuestion.points}
                                    onChange={(e) => setEditingQuestion({ ...editingQuestion, points: parseInt(e.target.value) || 1 })}
                                    className="w-32 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={saveQuestion}
                                disabled={!editingQuestion.question.trim()}
                                className="flex-1 py-3 bg-orange-start text-black font-bold rounded-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Guardar Pregunta
                            </button>
                            <button
                                onClick={() => setEditingQuestion(null)}
                                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
