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
    Building2, Zap, BookOpen, ChevronDown, MonitorPlay, X, Tag,
    type LucideIcon,
} from "lucide-react";

// Importaciones de datos (asumiendo que las rutas son correctas)
import { coursesData } from "../../../data/coursesData";
import { instructors as instructorsData } from "../../../data/instructors";
import PrePaymentQuiz from "../components/PrePaymentQuiz";
import { getRandomQuestions } from "../../../data/quizQuestions";
import { getYouTubeVideoId, getYouTubeEmbedUrl } from "../../../data/courseVideos";
import { useOffers } from "../../../contexts/OffersContext";
import type { Offer } from "../../../types/offer";

// Tipos de datos (se asume que están definidos en data/...)
type Course = typeof coursesData[0];
type Instructor = typeof instructorsData[0];

import { useAuth } from "../../../contexts/AuthContext";

type TabId = "overview" | "curriculum" | "instructor" | "reviews";

// ====================================================================
// COMPONENTE AUXILIAR: MODAL DE PAGO
// ====================================================================

interface PaymentModalProps {
    course: Course;
    onClose: () => void;
    onProceed: () => void;
    appliedOffer?: Offer;
    originalPrice?: number;
    finalPrice?: number;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ course, onClose, onProceed, appliedOffer, originalPrice, finalPrice }) => (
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
                
                {appliedOffer && originalPrice && finalPrice ? (
                    <>
                        <div className="flex justify-between items-center pt-2 text-sm">
                            <span className="text-gray-500 dark:text-gray-400">
                                Precio original:
                            </span>
                            <span className="text-gray-500 dark:text-gray-400 line-through">
                                {originalPrice.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                            </span>
                        </div>
                        <div className="flex justify-between items-center bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                            <span className="text-green-700 dark:text-green-400 font-semibold flex items-center gap-2">
                                <span className="bg-green-600 text-white px-2 py-0.5 rounded text-xs font-bold">
                                    {appliedOffer.discount}% OFF
                                </span>
                                {appliedOffer.title}
                            </span>
                            <span className="text-green-700 dark:text-green-400 font-bold">
                                -{(originalPrice - finalPrice).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                            </span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t dark:border-gray-700">
                            <span className="text-gray-600 dark:text-gray-400 font-medium">
                                Precio Final:
                            </span>
                            <span className="text-3xl font-extrabold text-[#E05A2A]">
                                {finalPrice.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                            </span>
                        </div>
                    </>
                ) : (
                    <div className="flex justify-between items-center pt-2">
                        <span className="text-gray-600 dark:text-gray-400 font-medium">
                            Precio Total:
                        </span>
                        <span className="text-3xl font-extrabold text-dark-900 dark:text-white">
                            {course.price} MXN
                        </span>
                    </div>
                )}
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
    
    // Obtener parámetro de oferta desde URL
    const searchParams = new URLSearchParams(window.location.search);
    const offerIdParam = searchParams.get('offer');
    
    // Obtener funciones del contexto de ofertas
    const { getActiveOfferForCourse } = useOffers();

    const [activeTab, setActiveTab] = useState<TabId>("overview");
    const [showPayment, setShowPayment] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [showQuiz, setShowQuiz] = useState(false);
    const [quizCompleted, setQuizCompleted] = useState(false);
    // const [quizScore, setQuizScore] = useState<number>(0);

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
    
    // Buscar oferta aplicable usando el contexto real
    const appliedOffer = useMemo(() => {
        if (!course) return undefined;
        return getActiveOfferForCourse(course.id);
    }, [course, getActiveOfferForCourse]);
    
    // Calcular precios
    const priceInfo = useMemo(() => {
        if (!course) return { original: 0, final: 0, hasDiscount: false };
        
        const originalPrice = parseFloat(course.price.replace(/,/g, ''));
        
        if (!appliedOffer) {
            return { original: originalPrice, final: originalPrice, hasDiscount: false };
        }
        
        const discount = appliedOffer.discount / 100;
        const finalPrice = originalPrice * (1 - discount);
        
        return { 
            original: originalPrice, 
            final: finalPrice, 
            hasDiscount: true,
            savings: originalPrice - finalPrice
        };
    }, [course, appliedOffer]);

    if (!course) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-dark-900 flex items-center justify-center text-center p-8">
                <div className="space-y-4">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                        Curso no encontrado 😔
                    </h1>
                    <Link
                        to="/courses"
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
            // Redirige a login y vuelve a la página de pago del curso
            navigate(`/auth/login?redirect=/pago/${id}`);
            return;
        }
        // Mostrar cuestionario antes del pago
        if (!quizCompleted) {
            setShowQuiz(true);
        } else {
            setShowPayment(true);
        }
    };

    const handleQuizComplete = () => {
        // setQuizScore(score);
        setQuizCompleted(true);
        setShowQuiz(false);
        // Mostrar modal de pago después del quiz
        setShowPayment(true);
    };

    const handleSkipQuiz = () => {
        setShowQuiz(false);
        setShowPayment(true);
    };

    // Obtener video ID del curso
    const videoId = getYouTubeVideoId(course.title);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-900 transition-colors duration-500">
            
            {/* ---------- BOTÓN VOLVER ---------- */}
            <div className="bg-white dark:bg-dark-800 border-b dark:border-gray-700">
                <div className="container mx-auto px-4 max-w-7xl py-4">
                    <button
                        onClick={() => navigate("/courses")}
                        className="inline-flex items-center space-x-2 text-[#E05A2A] hover:text-[#E05A2A]/80 transition font-semibold text-sm"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Volver al catálogo</span>
                    </button>
                </div>
            </div>

            {/* ---------- PORTADA DEL CURSO (HERO IMAGE) ---------- */}
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="relative w-full bg-gradient-to-b from-gray-100 to-white dark:from-dark-900 dark:to-dark-800"
            >
                <div className="container mx-auto px-4 max-w-7xl">
                    <div className="relative overflow-hidden rounded-xl my-6 shadow-2xl">
                        <img
                            src={course.image}
                            alt={course.title}
                            className="w-full h-auto object-contain"
                        />
                        {/* Overlay con botón de play */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-center">
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setShowVideoModal(true)}
                                className="w-20 h-20 bg-[#E05A2A] rounded-full flex items-center justify-center shadow-2xl hover:bg-[#E05A2A]/90 transition"
                                aria-label="Reproducir video"
                            >
                                <Play className="w-10 h-10 text-white ml-1" fill="currentColor" />
                            </motion.button>
                        </div>
                        {/* Badge de categoría */}
                        <div className="absolute top-4 left-4">
                            <span className="px-4 py-2 bg-[#E05A2A] text-white rounded-full text-sm font-bold shadow-lg">
                                {course.category}
                            </span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ---------- INFORMACIÓN DEL CURSO ---------- */}
            <div className="bg-white dark:bg-dark-800 py-8 border-b dark:border-gray-700">
                <div className="container mx-auto px-4 max-w-7xl">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* ----- Información Principal ----- */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            className="lg:col-span-2 space-y-4"
                        >
                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-dark-900 dark:text-white leading-tight">
                                {course.title}
                            </h1>

                            <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 leading-relaxed">
                                {course.description}
                            </p>

                            {/* Metadatos del curso */}
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm md:text-base pt-3">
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
                                {instructor && (
                                    <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
                                        <UserIcon className="h-5 w-5" />
                                        <span>{instructor.name}</span>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* ----- Sidebar de Inscripción ----- */}
                        <div className="lg:col-span-1">
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                transition={{ delay: 0.2 }}
                                className="lg:sticky lg:top-8 bg-gradient-to-br from-[#E05A2A]/10 to-orange-100/50 dark:from-[#E05A2A]/20 dark:to-orange-900/30 rounded-2xl p-6 shadow-xl border-2 border-[#E05A2A]/30 dark:border-[#E05A2A]/40"
                            >
                                <div className="space-y-6">
                                    {/* Precio y Nivel */}
                                    <div className="text-center border-b border-[#E05A2A]/20 pb-4">
                                        {appliedOffer && priceInfo.hasDiscount ? (
                                            <>
                                                <div className="mb-3">
                                                    <div className="inline-flex items-center gap-2 bg-green-600 text-white px-3 py-1 rounded-full text-sm font-bold mb-2">
                                                        <Tag className="w-4 h-4" />
                                                        {appliedOffer.discount}% OFF
                                                    </div>
                                                    <div className="text-gray-500 dark:text-gray-400 line-through text-xl">
                                                        {priceInfo.original.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                                                    </div>
                                                </div>
                                                <div className="text-5xl font-extrabold text-[#E05A2A] mb-2">
                                                    {priceInfo.final.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                                                </div>
                                                <div className="text-sm text-green-600 dark:text-green-400 font-semibold">
                                                    ¡Ahorras {priceInfo.savings?.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}!
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-5xl font-extrabold text-[#E05A2A] mb-2">
                                                {course.price} MXN
                                            </div>
                                        )}
                                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold mt-3 ${
                                            course.level === 'Avanzado' 
                                                ? 'bg-red-500 text-white' 
                                                : course.level === 'Intermedio'
                                                ? 'bg-yellow-500 text-white'
                                                : 'bg-green-500 text-white'
                                        }`}>
                                            Nivel {course.level}
                                        </span>
                                    </div>

                                    {/* Botón de Inscripción */}
                                    <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={handleEnroll}
                                        className="w-full px-6 py-4 bg-[#E05A2A] text-white rounded-xl font-bold text-lg hover:bg-[#E05A2A]/90 transition-all shadow-xl shadow-[#E05A2A]/50 hover:shadow-2xl"
                                    >
                                        {user ? "🚀 Inscribirse Ahora" : "🔐 Iniciar Sesión"}
                                    </motion.button>

                                    {/* Beneficios Rápidos */}
                                    <div className="space-y-3 text-sm">
                                        <div className="flex items-center gap-3 text-dark-900 dark:text-white">
                                            <CheckCircle className="w-5 h-5 text-[#E05A2A] flex-shrink-0" />
                                            <span className="font-medium">Acceso de por vida</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-dark-900 dark:text-white">
                                            <Award className="w-5 h-5 text-[#E05A2A] flex-shrink-0" />
                                            <span className="font-medium">Certificado oficial</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-dark-900 dark:text-white">
                                            <MonitorPlay className="w-5 h-5 text-[#E05A2A] flex-shrink-0" />
                                            <span className="font-medium">Videos en alta calidad</span>
                                        </div>
                                        <div className="flex items-center gap-3 text-dark-900 dark:text-white">
                                            <Zap className="w-5 h-5 text-[#E05A2A] flex-shrink-0" />
                                            <span className="font-medium">Soporte del instructor</span>
                                        </div>
                                    </div>

                                    {/* Garantía */}
                                    <div className="text-center pt-4 border-t border-[#E05A2A]/20">
                                        <p className="text-xs text-gray-600 dark:text-gray-300 font-medium">
                                            ✅ Garantía de satisfacción de 7 días
                                        </p>
                                    </div>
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

            {/* ---------- Modales (Quiz, Video y Pago) ---------- */}
            <AnimatePresence>
                {/* Modal de Cuestionario Pre-Pago */}
                {showQuiz && course && (
                    <PrePaymentQuiz
                        courseTitle={course.title}
                        questions={getRandomQuestions(course.category, 10)}
                        onComplete={handleQuizComplete}
                        onSkip={handleSkipQuiz}
                        passingScore={60}
                    />
                )}

                {/* Modal de Video */}
                {showVideoModal && course && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4"
                        onClick={() => setShowVideoModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            className="rounded-2xl overflow-hidden max-w-5xl w-full"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button 
                                onClick={() => setShowVideoModal(false)} 
                                className="absolute top-4 right-4 z-10 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                            >
                                <X className="w-6 h-6 text-white" />
                            </button>
                            <div className="aspect-video shadow-2xl bg-black">
                                <iframe
                                    src={getYouTubeVideoId(course.title) 
                                        ? getYouTubeEmbedUrl(getYouTubeVideoId(course.title)!) 
                                        : "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"}
                                    title={`Video de introducción: ${course.title}`}
                                    className="w-full h-full"
                                    frameBorder={0}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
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
                            navigate(`/pago/${course.id}${offerIdParam ? `?offer=${offerIdParam}` : ''}`);
                        }}
                        appliedOffer={appliedOffer}
                        originalPrice={priceInfo.original}
                        finalPrice={priceInfo.final}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default CourseDetailPage;