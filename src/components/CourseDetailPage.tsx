// ================================================
// ENFORCER ACADEMY - CourseDetailPage.tsx (VERSIÓN PREMIUM)
// Vista detallada del curso con diseño responsive, sticky sidebar,
// acordeones para el currículo y animaciones fluidas.
// ================================================

import React, { useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Play, Clock, Star, Award, CheckCircle, ArrowLeft,
    Globe, Target, User as UserIcon, GraduationCap, MessageCircle,
    Building2, Zap, BookOpen, ChevronDown, MonitorPlay, X,
    type LucideIcon,
} from "lucide-react";

// Importaciones de datos (asumiendo que las rutas son correctas)
import { coursesData } from "../data/coursesData";
import { instructors as instructorsData } from "../data/instructors";

// Tipos de datos (se asume que están definidos en data/...)
type Course = typeof coursesData[0];
type Instructor = typeof instructorsData[0];

// Hook de autenticación (se mantiene la simulación de `useAuth`)
const useAuth = () => ({
    user: { id: 1, name: "Usuario Ejemplo" }, // Simulación: Usuario logueado
    // user: null, // Simulación: Usuario NO logueado
});

type TabId = "overview" | "curriculum" | "instructor" | "reviews";

// ====================================================================
// COMPONENTE AUXILIAR: MODAL DE PAGO
// ====================================================================

interface PaymentModalProps {
    course: Course;
    onClose: () => void;
    onProceed: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ course, onClose, onProceed }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4 backdrop-blur-sm"
        onClick={onClose}
    >
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="bg-white dark:bg-dark-800 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-[#E05A2A]/20"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-extrabold text-[#E05A2A]">
                    Confirmar Inscripción
                </h3>
                <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-dark-900 dark:hover:text-white transition">
                    <X className="h-6 w-6" />
                </button>
            </div>

            <div className="mb-6 space-y-3 bg-gray-50 dark:bg-dark-900 p-4 rounded-xl border dark:border-gray-700">
                <h4 className="font-semibold text-lg">{course.title}</h4>
                <div className="flex justify-between items-center pt-2">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">
                        Precio Total:
                    </span>
                    <span className="text-3xl font-extrabold text-dark-900 dark:text-white">
                        {course.price}
                    </span>
                </div>
            </div>

            <div className="flex space-x-3">
                <button
                    onClick={onClose}
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-700 transition font-semibold"
                >
                    Cancelar
                </button>
                <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={onProceed}
                    className="flex-1 px-4 py-3 bg-[#E05A2A] text-white rounded-xl font-bold hover:bg-opacity-90 transition shadow-lg shadow-[#E05A2A]/40"
                >
                    Proceder al Pago
                </motion.button>
            </div>
        </motion.div>
    </motion.div>
);

// ====================================================================
// COMPONENTE AUXILIAR: ACORDEÓN DEL CURRÍCULO
// ====================================================================

interface CurriculumAccordionProps {
    module: {
        module: string;
        lessons: { title: string; duration: string; completed?: boolean; hasSimulation?: boolean }[];
    };
    index: number;
}

const CurriculumAccordion: React.FC<CurriculumAccordionProps> = ({ module, index }) => {
    const [isOpen, setIsOpen] = useState(false);
    const totalDuration = module.lessons.reduce((acc, lesson) => acc + (parseInt(lesson.duration) || 0), 0);
    const lessonCount = module.lessons.length;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm"
        >
            <motion.header
                className={`p-5 cursor-pointer flex justify-between items-center transition-colors ${isOpen ? 'bg-gray-100 dark:bg-dark-700' : 'bg-white dark:bg-dark-800 hover:bg-gray-50 dark:hover:bg-dark-700/50'}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <div>
                    <h3 className="font-bold text-lg text-dark-900 dark:text-white">{module.module}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {lessonCount} lecciones • {totalDuration} min
                    </p>
                </div>
                <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
                    <ChevronDown className="h-5 w-5 text-[#E05A2A]" />
                </motion.div>
            </motion.header>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial="collapsed"
                        animate="open"
                        exit="collapsed"
                        variants={{
                            open: { opacity: 1, height: "auto" },
                            collapsed: { opacity: 0, height: 0 }
                        }}
                        transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                        className="bg-white dark:bg-dark-800 p-5 pt-0"
                    >
                        <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                            {module.lessons.map((lesson, j) => (
                                <li key={j} className="flex justify-between items-center py-3 text-sm text-gray-700 dark:text-gray-300">
                                    <div className="flex items-center space-x-2">
                                        <BookOpen className="h-4 w-4 text-gray-400" />
                                        <span>{lesson.title}</span>
                                        {lesson.hasSimulation && (
                                            <span className="text-xs font-bold text-white bg-blue-500 px-2 py-0.5 rounded-full ml-2">SIMULACIÓN</span>
                                        )}
                                    </div>
                                    <span className="text-gray-500">{lesson.duration}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

// ====================================================================
// COMPONENTE PRINCIPAL: CourseDetailPage
// ====================================================================

const CourseDetailPage: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState<TabId>("overview");
    const [showPayment, setShowPayment] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);

    // Búsqueda de datos
    const course = useMemo(
        () => coursesData.find((c) => c.id === Number(id)),
        [id]
    ) as Course | undefined;
    
    // Asume que instructorsData es una lista de Instructor
    const instructor = useMemo(
        () => instructorsData.find((i: Instructor) => i.id === course?.instructorId),
        [course]
    ) as Instructor | undefined;

    if (!course) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-dark-900 flex items-center justify-center text-center p-8">
                <div className="space-y-4">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                        Curso no encontrado 😔
                    </h1>
                    <Link
                        to="/catalogo"
                        className="inline-flex items-center space-x-2 px-6 py-3 bg-[#E05A2A] text-white rounded-xl hover:bg-opacity-90 transition font-semibold"
                    >
                        <ArrowLeft className="h-5 w-5" />
                        <span>Volver al catálogo</span>
                    </Link>
                </div>
            </div>
        );
    }

    // --- Definición de Tabs ---
    const tabs: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
        { id: "overview", label: "Descripción", icon: Target },
        { id: "curriculum", label: "Contenido", icon: CheckCircle },
        { id: "instructor", label: "Instructor", icon: UserIcon },
        { id: "reviews", label: "Reseñas", icon: MessageCircle },
    ];

    // --- Datos fallback (Se mantienen los fallbacks por seguridad) ---
    const objectives = course.objectives?.length ? course.objectives : ["Dominar los conceptos fundamentales del curso", "Aplicar conocimientos en escenarios prácticos", "Resolver problemas comunes de campo", "Prepararse para certificaciones profesionales"];
    const requirements = course.requirements?.length ? course.requirements : ["Conocimientos básicos del área", "Computadora con Internet", "Tiempo de estudio recomendado 4h/semana"];
    const benefits = course.benefits?.length ? course.benefits : ["Certificado oficial Enforcer Academy", "Acceso de por vida al material", "Materiales descargables y plantillas", "Soporte directo del instructor"];
    const curriculum = course.curriculum?.length ? course.curriculum : [
        { module: "Módulo 1: Fundamentos Esenciales", lessons: [{ title: "Introducción general", duration: "30 min" }, { title: "Principios básicos del área", duration: "45 min" }] },
        { module: "Módulo 2: Aplicaciones Prácticas", lessons: [{ title: "Casos de estudio", duration: "60 min", hasSimulation: true }, { title: "Ejercicios interactivos", duration: "45 min" }] },
    ];

    const handleEnroll = () => {
        if (!user) {
            navigate("/auth/login");
            return;
        }
        setShowPayment(true);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-900 transition-colors duration-500">
            
            {/* ---------- HERO SECTION & INFO GENERAL ---------- */}
            <div className="bg-white dark:bg-dark-800 py-10 md:py-16 shadow-lg border-b dark:border-gray-700">
                <div className="container mx-auto px-4 max-w-7xl">
                    <button
                        onClick={() => navigate("/catalogo")}
                        className="inline-flex items-center space-x-2 text-[#E05A2A] hover:text-[#E05A2A]/80 mb-6 transition font-semibold text-sm"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Volver al catálogo</span>
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
                        {/* ----- Columna principal (Título y Metadatos) ----- */}
                        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 space-y-6">
                            <span className="inline-block px-4 py-1 bg-[#E05A2A]/20 text-[#E05A2A] rounded-full text-sm font-bold">{course.category}</span>
                            
                            <h1 className="text-3xl md:text-5xl font-extrabold text-dark-900 dark:text-white leading-tight">
                                {course.title}
                            </h1>

                            <p className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed max-w-4xl">
                                {course.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm md:text-base pt-3 border-t dark:border-gray-700">
                                <div className="flex items-center space-x-2">
                                    <Star className="h-5 w-5 text-yellow-400 fill-current" />
                                    <span className="font-bold text-dark-900 dark:text-white">{course.rating.toFixed(1)}</span>
                                    <span className="text-gray-500 dark:text-gray-400">
                                        ({(course.students ?? 0).toLocaleString()} estudiantes)
                                    </span>
                                </div>
                                <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
                                    <Clock className="h-5 w-5" />
                                    <span>{course.duration || "60 horas"}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
                                    <Globe className="h-5 w-5" />
                                    <span>Español</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* ----- Columna de Compra (Sticky Sidebar) ----- */}
                        <div className="lg:col-span-1">
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
                                className="lg:sticky lg:top-8 bg-white dark:bg-dark-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
                            >
                                <div className="relative h-56 bg-gray-200 dark:bg-gray-700">
                                    <img
                                        src={course.image}
                                        alt={course.title}
                                        className="w-full h-full object-cover"
                                    />
                                    <button
                                        onClick={() => setShowVideoModal(true)}
                                        className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/50 transition"
                                        aria-label="Reproducir video de presentación"
                                    >
                                        <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center ring-4 ring-white/50 hover:scale-105 transition-transform">
                                            <Play className="h-8 w-8 text-[#E05A2A] ml-1" />
                                        </div>
                                    </button>
                                </div>

                                <div className="p-6">
                                    <div className="text-4xl font-extrabold text-[#E05A2A] mb-5 flex items-end justify-between">
                                        <span>{course.price}</span>
                                        <span className={`text-sm font-semibold px-2 py-0.5 rounded-lg ${course.level === 'Avanzado' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>{course.level}</span>
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handleEnroll}
                                        className="w-full px-6 py-3 bg-[#E05A2A] text-white rounded-xl font-bold text-lg hover:bg-[#E05A2A]/90 transition-colors mb-4 shadow-lg shadow-[#E05A2A]/40"
                                    >
                                        {user ? "Inscribirse Ahora" : "Iniciar Sesión e Inscribirse"}
                                    </motion.button>
                                    
                                    <p className="text-center text-xs text-gray-500 dark:text-gray-400">Garantía de satisfacción de 7 días. Acceso de por vida.</p>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ---------- TABS Y CONTENIDO PRINCIPAL ---------- */}
            <div className="container mx-auto px-4 max-w-7xl py-10 lg:py-16">
                
                {/* Tabs de Navegación */}
                <div className="border-b border-gray-200 dark:border-gray-700 mb-8 overflow-x-auto no-scrollbar">
                    <nav className="flex space-x-8 md:space-x-12">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.id;
                            return (
                                <motion.button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-bold text-base whitespace-nowrap transition-colors relative group ${
                                        active
                                            ? "text-[#E05A2A] border-[#E05A2A]"
                                            : "border-transparent text-gray-500 hover:text-dark-900 dark:hover:text-white"
                                    }`}
                                >
                                    <Icon className="h-5 w-5" />
                                    <span>{tab.label}</span>
                                    {active && (
                                        <motion.div layoutId="tabIndicator" className="absolute bottom-[-2px] left-0 right-0 h-0.5 bg-[#E05A2A]" />
                                    )}
                                </motion.button>
                            );
                        })}
                    </nav>
                </div>

                {/* Contenido Dinámico de Tabs */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="max-w-4xl"
                    >
                        {/* --- TAB: Descripción (Overview) --- */}
                        {activeTab === "overview" && (
                            <div className="space-y-10">
                                
                                <section className="p-6 bg-white dark:bg-dark-800 rounded-xl shadow-md border dark:border-gray-700">
                                    <h3 className="text-2xl font-extrabold text-dark-900 dark:text-white mb-4">¿Qué Aprenderás?</h3>
                                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 list-none">
                                        {objectives.map((o, i) => (
                                            <li key={i} className="flex items-start space-x-3 text-gray-700 dark:text-gray-300">
                                                <CheckCircle className="h-5 w-5 text-[#E05A2A] mt-1 flex-shrink-0" />
                                                <span>{o}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>

                                <section className="p-6 bg-white dark:bg-dark-800 rounded-xl shadow-md border dark:border-gray-700">
                                    <h3 className="text-2xl font-extrabold text-dark-900 dark:text-white mb-4">Requisitos y Beneficios</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div>
                                            <h4 className="text-xl font-bold mb-3 flex items-center gap-2 text-[#E05A2A]"><Target className="w-5 h-5" /> Requisitos Previos</h4>
                                            <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                                                {requirements.map((r, i) => <li key={i} className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-gray-500 rounded-full"></div>{r}</li>)}
                                            </ul>
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold mb-3 flex items-center gap-2 text-[#E05A2A]"><Award className="w-5 h-5" /> Beneficios Exclusivos</h4>
                                            <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                                                {benefits.map((b, i) => <li key={i} className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-gray-500 rounded-full"></div>{b}</li>)}
                                            </ul>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        )}

                        {/* --- TAB: Contenido (Curriculum) --- */}
                        {activeTab === "curriculum" && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Contenido Detallado</h2>
                                <p className="text-gray-600 dark:text-gray-400">El programa está dividido en {curriculum.length} módulos. Cada módulo incluye videos, lecturas y recursos descargables.</p>
                                {curriculum.map((m, i) => (
                                    <CurriculumAccordion key={i} module={m} index={i} />
                                ))}
                                <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-xl flex items-center space-x-3">
                                    <MonitorPlay className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                    <p className="text-sm text-blue-800 dark:text-blue-200 font-semibold">
                                        Nota: Este curso incluye prácticas de simulación de alta fidelidad.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* --- TAB: Instructor --- */}
                        {activeTab === "instructor" && instructor && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Conoce a tu Instructor Experto</h2>
                                <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-xl border dark:border-gray-700/70 grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="md:col-span-1 text-center">
                                        {/* Avatar simulado */}
                                        <div className="w-32 h-32 mx-auto rounded-full bg-gray-300 dark:bg-gray-600 mb-4 flex items-center justify-center text-4xl font-bold text-white border-4 border-[#E05A2A]">
                                            {instructor.name.charAt(0)}
                                        </div>
                                        <h3 className="text-xl font-extrabold text-[#E05A2A]">{instructor.name}</h3>
                                        <p className="text-gray-500 dark:text-gray-400 font-medium">{instructor.title || "Consultor"}</p>
                                    </div>
                                    <div className="md:col-span-2 space-y-4 border-t pt-4 md:border-t-0 md:pt-0 dark:border-gray-700">
                                        <p className="text-lg italic text-gray-700 dark:text-gray-300">"{instructor.bio || "Líder en su campo con trayectoria internacional."}"</p>
                                        
                                        <div className="space-y-2 text-gray-700 dark:text-gray-300">
                                            <p className="flex items-center gap-2 font-semibold">
                                                <Zap className="w-5 h-5 text-yellow-500" /> Especialización: {instructor.especializacion || "N/A"}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <GraduationCap className="w-5 h-5 text-blue-500" /> Experiencia: {instructor.experiencia || "—"}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Building2 className="w-5 h-5 text-green-500" /> Compañías: {instructor.companias?.join(", ") || "Varias empresas líderes"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* --- TAB: Reseñas (Reviews) --- */}
                        {activeTab === "reviews" && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Testimonios de Egresados</h2>
                                <div className="space-y-6">
                                    {[
                                        { name: "Carlos Mendoza (PEMEX)", rating: 5, comment: "Excelente curso, muy completo y bien estructurado. Los instructores son expertos en la materia." },
                                        { name: "Ana García (Schlumberger)", rating: 5, comment: "Las simulaciones 3D son increíbles. Me ayudaron a entender conceptos complejos, un gran salto profesional." },
                                        { name: "Roberto Silva (Repsol)", rating: 4, comment: "Muy buen contenido; me gustaría más ejercicios prácticos. Aun así, la certificación es de valor." },
                                    ].map((review, index) => (
                                        <motion.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
                                            className="bg-white dark:bg-dark-800 p-6 rounded-xl shadow-md border dark:border-gray-700/70"
                                        >
                                            <div className="flex items-center space-x-3 mb-2">
                                                <div className="w-10 h-10 bg-[#E05A2A]/20 rounded-full flex items-center justify-center text-[#E05A2A] font-bold">{review.name.charAt(0)}</div>
                                                <div>
                                                    <span className="font-semibold text-gray-900 dark:text-white">{review.name}</span>
                                                    <div className="flex items-center">
                                                        {[...Array(review.rating)].map((_, i) => (
                                                            <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="text-gray-700 dark:text-gray-300 mt-2 italic">"{review.comment}"</p>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* ---------- Modales (Video y Pago) ---------- */}
            <AnimatePresence>
                {/* Modal de Video */}
                {showVideoModal && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4"
                        onClick={() => setShowVideoModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            className="rounded-2xl overflow-hidden max-w-4xl w-full"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button onClick={() => setShowVideoModal(false)} className="absolute top-4 right-4 z-10 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"><X className="w-6 h-6 text-white" /></button>
                            <div className="aspect-video shadow-2xl">
                                <iframe
                                    // Simulación de URL de video promocional
                                    src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                                    title={`Trailer de ${course.title}`}
                                    className="w-full h-full"
                                    frameBorder={0}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            </div>
                        </motion.div>
                    </motion.div>
                )}
                {/* Modal de Pago */}
                {showPayment && (
                    <PaymentModal
                        course={course}
                        onClose={() => setShowPayment(false)}
                        onProceed={() => {
                            setShowPayment(false);
                            navigate(`/pago/${course.id}`);
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default CourseDetailPage;