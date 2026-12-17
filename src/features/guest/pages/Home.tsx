// ====================================================================
// ENFORCER ACADEMY - HomePage.tsx (VERSIÓN FINAL CON AJUSTES DE CATEGORÍA)
// ====================================================================

/* eslint-disable react-refresh/only-export-components */
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Link, useNavigate } from "react-router-dom";

// Iconos Adicionales para el Flow
import {
    Play, Star, Users, BookOpen, ChevronRight, Award,
    ShieldCheck, Search, MessageCircle, Megaphone, Newspaper, X, Tag, Clock, TrendingUp
} from "lucide-react";

// Data imports
import OnboardingOverlay from "../../../shared/components/OnboardingOverlay";
import { useOffers } from '../../../contexts/OffersContext';

// -------------------------------------------------------------------
// TIPOS DE DATOS (TypeScript) - Mantenidos
// -------------------------------------------------------------------

export interface Instructor { id: number; name: string; title: string; avatar?: string; experiencia: string; especializacion: string; companias: string[]; bio: string; }
export interface Course { id: number; title: string; instructorId: number; image: string; rating: number; students: number; duration: string; level: "Básico" | "Intermedio" | "Avanzado"; category: string; price: string; originalPrice?: string; badge?: string; description: string; tags: string[]; }
interface NewsData { id: number; title: string; summary: string; date: string; image: string; }
interface TestimonialData { id: number; quote: string; author: string; role: string; rating: number; }
interface CategoryInfo { name: string; icon: string; color: string; courseCount: number; }

// -------------------------------------------------------------------
// DATOS (Se mantienen del último contexto)
// -------------------------------------------------------------------

export const instructorsData: Instructor[] = [
    { id: 1, name: "Rafael Rodríguez Ortiz", title: "Ing. Petrofísico", experiencia: "17+ años", especializacion: "Modelos sedimentológicos, petrofísicos", companias: ["PDVSA", "Schlumberger", "Emerson/Paradigm"], bio: "Líder en proyectos de caracterización de reservorios aplicando machine learning." },
    { id: 2, name: "Saileth Cortez", title: "Ing. Geólogo", experiencia: "21+ años", especializacion: "Estratigrafía, geomodelado", companias: ["PDVSA", "IFP"], bio: "Experta en estratigrafía secuencial, con publicaciones en AAPG." },
    { id: 3, name: "Ludys Marinia Martínez Guevara", title: "Consultor Petrofísico Senior", experiencia: "14+ años", especializacion: "Petrofísica, análisis de registros", companias: ["OPEX G&G", "OGO", "POLAGAS"], bio: "Especialista en petrofísica de yacimientos clásticos y carbonatados." },
    { id: 4, name: "Viridiana Yamileth Parra Hernández", title: "Ing. Petrolero", experiencia: "13+ años", especializacion: "Perforación y geomecánica", companias: ["Grupo R", "PEMEX"], bio: "Ha trabajado en diseño y seguimiento geomecánico y optimización de perforación." },
    { id: 5, name: "Marian Gabriela Lara Ordaz", title: "Ing. de Petróleo", experiencia: "18+ años", especializacion: "Ingeniería de yacimientos", companias: ["Pemex", "PDVSA", "Petrozuata"], bio: "Experta en integración multidisciplinaria para maximizar el factor de recuperación." },
    { id: 6, name: "Luis Horacio Cara", title: "PhD. Geólogo", experiencia: "25+ años", especializacion: "Estratigrafía, sedimentología", companias: ["UCV", "PDVSA", "Petrobras"], bio: "Doctor en Ciencias Geológicas, autor de artículos científicos y consultor." },
    { id: 7, name: "Alejandro Monier", title: "MSc. Geofísico", experiencia: "20+ años", especializacion: "Geofísica, inversión sísmica", companias: ["PDVSA", "CGGVeritas", "Pemex"], bio: "Consultor en sísmica e interpretación geofísica." },
    { id: 8, name: "Milton Pedraza", title: "Ing. Petrolero", experiencia: "22+ años", especializacion: "Ingeniería de perforación", companias: ["Schlumberger", "Halliburton", "Pemex"], bio: "Experto en diseño de pozos, cementaciones y control de pozos." },
    { id: 9, name: "Álvaro Mireles", title: "MSc. Geomecánico", experiencia: "15+ años", especializacion: "Geomecánica aplicada", companias: ["Pemex", "Schlumberger"], bio: "Especialista en modelado 1D y 3D, análisis de estabilidad y optimización." },
    { id: 10, name: "Jorge Dionicio", title: "PhD. Geólogo", experiencia: "30+ años", especializacion: "Micropaleontología, bioestratigrafía", companias: ["UNMSM", "YPF", "Petrobras"], bio: "Investigador y profesor. Autor de libros y artículos internacionales." },
    { id: 11, name: "Jorge Artemio", title: "Ing. Petrolero", experiencia: "19+ años", especializacion: "Perforación, control de pozos", companias: ["Pemex", "Grupo R"], bio: "Experto en perforación direccional y control de pozos en aguas profundas." },
];

export const coursesData: Course[] = [
    { id: 1, title: "Geología del Petróleo", instructorId: 1, image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Geolog%C3%ADa+del+petr%C3%B3leo.png", rating: 4.9, students: 3200, duration: "60 horas", level: "Intermedio", category: "Geología y Geoquímica", price: "3,499", description: "Fundamentos de geología aplicada a la exploración y producción.", tags: ["Geología", "Exploración"] },
    { id: 5, title: "Registros Geofísicos de Pozos", instructorId: 3, image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Registros+geof%C3%ADsicos+de+pozos.png", rating: 4.9, students: 2900, duration: "55 horas", level: "Intermedio", category: "Registros y Petrofísica", price: "3,199", description: "Interpretación de registros para caracterización de yacimientos.", tags: ["Registros", "Petrofísica"] },
    { id: 11, title: "Bioestratigrafía: Su Aporte en la Industria Petrolera", instructorId: 10, image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Bioestratigraf%C3%ADa_+su+aporte+en+la+industria+petrolera.png", rating: 4.8, students: 1456, duration: "48 horas", level: "Intermedio", category: "Micropaleontología y Bioestratigrafía", price: "2,799", description: "Aplicación de la bioestratigrafía en exploración de campos.", tags: ["Bioestratigrafía", "Correlación"] },
    { id: 14, title: "Geomodelado o Caracterización Estática en Arenas del Terciario", instructorId: 2, image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Geomodelado+o+caracterizaci%C3%B3n+est%C3%A1tica+en+arenas+del+Terciario.png", rating: 4.7, students: 1200, duration: "48 horas", level: "Avanzado", category: "Estratigrafía y Modelado", price: "3,099", description: "Modelado estático aplicado a arenas terciarias.", tags: ["Geomodelado", "Reservorios"] },
    { id: 25, title: "Hidráulica del Fluido de Perforación", instructorId: 8, image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Hidr%C3%A1ulica+del+fluido+de+perforaci%C3%B3n.png", rating: 4.8, students: 1987, duration: "48 horas", level: "Intermedio", category: "Perforación y Operaciones", price: "2,999", description: "Principios y aplicaciones de hidráulica en fluidos.", tags: ["Hidráulica", "Fluidos"] },
    { id: 27, title: "Geomecánica Operativa y Fundamentos de Geomecánica Aplicada", instructorId: 9, image: "https://enforcerbckt.s3.us-east-2.amazonaws.com/Portadas_EA_Cursos/Geomec%C3%A1nica+operativa+y+fundamentos+de+geomec%C3%A1nica+aplicada.png", rating: 4.7, students: 1200, duration: "46 horas", level: "Intermedio", category: "Perforación y Operaciones", price: "3,099", description: "Aplicación de geomecánica en operaciones de perforación.", tags: ["Geomecánica", "Pozos"] },
];

// -------------------------------------------------------------------
// CONSTANTES DE ESTRUCTURA Y RUTAS
// -------------------------------------------------------------------

const HERO_PHRASES: string[] = [
    "Certifícate con los mejores.", "Tu futuro petrolero comienza aquí.", "Formación técnica. Impacto real.",
    "Prepárate para liderar la energía.", "Conocimiento que impulsa tu carrera.", "Del aula al campo: conviértete en experto.",
    "La excelencia se entrena, no se improvisa.", "Capacítate. Certifícate. Destaca.", "Profesionales que hacen mover al mundo.",
    "Enforcer Academy: potencia tu perfil global.",
];

const STATS = [
    { value: "+30", label: "Programas de Alta Especialidad", icon: BookOpen },
    { value: "+250", label: "Alumnos Certificados", icon: Users },
    { value: "+15", label: "Instructores Internacionales", icon: Award },
    { value: "STPS & CONOCER", label: "Certificaciones Avaladas", icon: ShieldCheck },
];

const CATEGORY_MAP: { [key: string]: { icon: string; color: string } } = {
    "Geología y Geoquímica": { icon: "🌍", color: "from-green-500 to-green-600" },
    "Registros y Petrofísica": { icon: "📈", color: "from-cyan-500 to-cyan-600" },
    "Micropaleontología y Bioestratigrafía": { icon: "🔬", color: "from-purple-500 to-purple-600" },
    "Estratigrafía y Modelado": { icon: "🗺️", color: "from-blue-500 to-blue-600" },
    "Perforación y Operaciones": { icon: "🔩", color: "from-red-500 to-red-600" },
};

const CATEGORIES_INFO: CategoryInfo[] = Object.entries(coursesData.reduce((acc, course) => {
    acc[course.category] = (acc[course.category] || 0) + 1;
    return acc;
}, {} as { [key: string]: number })).map(([name, count]) => ({
    name, courseCount: count,
    icon: CATEGORY_MAP[name]?.icon || "🎓",
    color: CATEGORY_MAP[name]?.color || "from-gray-500 to-gray-700",
}));

const RECENT_NEWS: NewsData[] = [
    { id: 1, title: "Nuevo Laboratorio Virtual de Yacimientos", summary: "Lanzamos una plataforma de simulación de alta fidelidad para el modelado de yacimientos, mejorando la práctica de nuestros alumnos.", date: "12 OCT, 2025", image: "https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=800" },
    { id: 2, title: "Enforcer Academy, Socio Oficial de IADC", summary: "Nos complace anunciar nuestra alianza estratégica con IADC para garantizar la excelencia en nuestros programas de Perforación y Control de Pozos.", date: "05 OCT, 2025", image: "https://images.pexels.com/photos/3153856/pexels-photo-3153856.jpeg?auto=compress&cs=tinysrgb&w=800" },
];

const TESTIMONIALS: TestimonialData[] = [
    { id: 1, quote: "El curso de RIGPASS superó mis expectativas. La calidad de los simuladores es impresionante y el instructor tenía una experiencia inigualable.", author: "Juan Pérez M.", role: "Ing. de Perforación, PEMEX", rating: 5 },
    { id: 2, quote: "Finalmente, una plataforma que se enfoca en la práctica real. Obtuve mi certificación H2S y conseguí un mejor puesto en mi empresa actual.", author: "Sofía Castro", role: "Oficial de Seguridad, Schlumberger", rating: 5 },
    { id: 3, quote: "Las lecciones en Geología Petrolera me dieron el conocimiento profundo que necesitaba para mi maestría. Lo recomiendo a toda la comunidad petrolera.", author: "Roberto Damián H.", role: "Geólogo Jr., Repsol", rating: 4.8 },
];

// Rutas Centralizadas (MEJORA DE MANTENIMIENTO)
const CATALOG_ROUTE = "/courses";
const NEWS_BASE_ROUTE = "/blog";

// ====================================================================
// COMPONENTE AUXILIAR: Tarjeta de Curso Destacado
// ====================================================================
const FeaturedCourseCard: React.FC<{ course: Course; instructorName: string; index: number }> = ({ course, instructorName, index }) => {
    const { ref, inView } = useInView({ threshold: 0.2, triggerOnce: true });

    return (
        <motion.article
            ref={ref}
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
            className="flex flex-col h-full bg-white dark:bg-dark-800 rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-[#E05A2A]/20 overflow-hidden border dark:border-gray-700/50 group transition-all duration-300 hover:-translate-y-2"
        >
            <Link to={`/courses/${course.id}`} className="block relative h-48 flex-shrink-0 overflow-hidden">
                <img src={course.image} alt={course.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                {course.badge && <span className="absolute top-3 left-3 text-sm font-bold bg-[#E05A2A] text-white px-3 py-1 rounded-full shadow-lg">{course.badge}</span>}
                <div className="absolute bottom-0 right-0 p-2 bg-black/60 backdrop-blur-sm text-white rounded-tl-xl text-xs font-semibold">{course.level}</div>
            </Link>
            <div className="p-5 space-y-4 flex flex-col flex-grow">
                <h3 className="flex-grow">
                    <Link to={`/courses/${course.id}`} className="text-dark-900 dark:text-white font-bold text-lg leading-tight line-clamp-2 hover:text-[#E05A2A] transition-colors">{course.title}</Link>
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 border-b dark:border-gray-700 pb-3">por <span className="font-semibold">{instructorName}</span></p>
                <div className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-yellow-400"><Star className="w-4 h-4 text-yellow-400 fill-yellow-400" /> {course.rating.toFixed(1)}</span>
                    <span className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400"><Users className="w-4 h-4" /> +{course.students.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t dark:border-gray-700 mt-auto">
                    <span className="font-extrabold text-2xl text-[#E05A2A]">${course.price} MXN</span>
                    <Link to={`/courses/${course.id}`} className="rounded-lg bg-[#E05A2A] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#E05A2A]/90 transition-colors shadow-md shadow-[#E05A2A]/30">Ver Detalles</Link>
                </div>
            </div>
        </motion.article>
    );
};

// ====================================================================
// COMPONENTE AUXILIAR: Tarjeta de Noticia (MEJORA DE MODULARIDAD Y ANIMACIÓN)
// ====================================================================
const NewsCard: React.FC<{ news: NewsData; index: number }> = ({ news, index }) => (
    <motion.div initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50, scale: 0.95 }} whileInView={{ opacity: 1, x: 0, scale: 1 }} transition={{ duration: 0.7, delay: index * 0.15, ease: "easeOut" }} viewport={{ once: true, amount: 0.3 }}
        className="group bg-white dark:bg-dark-800 rounded-2xl overflow-hidden shadow-lg border dark:border-gray-700/50 hover:shadow-xl hover:shadow-gray-300/20 dark:hover:shadow-dark-700/20 transition-all duration-300">
        <Link to={NEWS_BASE_ROUTE} className="block">
            <div className="overflow-hidden h-56">
                <img src={news.image} alt={news.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            </div>
            <div className="p-6">
                <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2"><Newspaper className="w-4 h-4 text-[#E05A2A]" /><span className="font-semibold">{news.date}</span></p>
                <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-3 transition-colors group-hover:text-[#E05A2A]">{news.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">{news.summary}</p>
                <span className="inline-flex items-center text-[#E05A2A] font-bold text-sm">Leer más <ChevronRight className="w-4 h-4 ml-1 transition-transform duration-300 group-hover:translate-x-1" /></span>
            </div>
        </Link>
    </motion.div>
);

// ====================================================================
// COMPONENTE PRINCIPAL: HomePage
// ====================================================================
const HomePage: React.FC = () => {
    const navigate = useNavigate();
    // const { offers } = useOffers();
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [showOffersModal, setShowOffersModal] = useState(false);
    const [currentPhraseIndex, setCurrentPhraseIndex] = useState(0);
    const [selectedCategory, setSelectedCategory] = useState<CategoryInfo | null>(null);

    // --- Ofertas Activas desde OffersContext ---
    const { getActiveOffers, offers } = useOffers();
    
    // Recalcular ofertas activas cada vez que cambie el array de ofertas
    const activeOffers = useMemo(() => {
        return getActiveOffers();
    }, [offers, getActiveOffers]);
    
    // Debug logging
    useEffect(() => {
        if (activeOffers.length > 0) {
            console.log(`🎁 [Home] Mostrando ${activeOffers.length} ofertas activas`);
        } else if (offers.length > 0) {
            console.warn('⚠️ [Home] Hay ofertas pero ninguna está activa/en rango de fechas');
        }
    }, [offers, activeOffers]);

    // Temporary debug function to clear offers storage
    const clearOffersStorage = () => {
        localStorage.removeItem('enforcer.offers.v1');
        window.location.reload();
    };
    
    // Map Offer type to display format
    const currentOffer = activeOffers.length > 0 ? {
        title: activeOffers[0].headline || '¡Oferta Especial!',
        description: activeOffers[0].description || 'Aprovecha esta promoción por tiempo limitado',
        callToAction: activeOffers[0].callToAction || 'Ver Oferta',
        category: undefined, // We could map courseId to category if needed
    } : null;

    // --- Hooks y Lógica ---
    // Rotación del Hero
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentPhraseIndex((prevIndex) => (prevIndex + 1) % HERO_PHRASES.length);
        }, 8000); 
        return () => clearInterval(interval);
    }, []);

    // Onboarding: mostrar una sola vez (versión 2)
    useEffect(() => {
        try {
            const key = 'onboarding_seen_v2';
            const seen = typeof window !== 'undefined' ? window.localStorage.getItem(key) : '1';
            if (!seen) {
                setShowOnboarding(true);
                window.localStorage.setItem(key, '1');
            }
        } catch {
            // sin-op si localStorage no está disponible
        }
    }, []);

    // Referencias para Animaciones de Scroll con InView
    const { ref: heroRef, inView: heroInView } = useInView({ triggerOnce: true, threshold: 0.3 });
    const { ref: searchPromoRef, inView: searchPromoInView } = useInView({ triggerOnce: true, threshold: 0.2 });
    const { ref: coursesRef, inView: coursesInView } = useInView({ triggerOnce: true, threshold: 0.1 });
    const { ref: categoriesRef, inView: categoriesInView } = useInView({ triggerOnce: true, threshold: 0.1 });
    const { ref: testimonialsRef, inView: testimonialsInView } = useInView({ triggerOnce: true, threshold: 0.1 });
    const { ref: newsRef, inView: newsInView } = useInView({ triggerOnce: true, threshold: 0.1 });


    // Lógica de Búsqueda Consolidada
    const handleSearchSubmit = useCallback((q?: string) => {
        const query = (q ?? searchTerm).trim();
        if (query) {
            setSearchTerm(""); // Limpiar después de buscar
            navigate(`${CATALOG_ROUTE}?q=${encodeURIComponent(query)}`);
        }
    }, [searchTerm, navigate]);

    // Variantes para animaciones escalonadas
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1, // Retraso entre cada elemento hijo
            },
        },
    } satisfies Variants;

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5, ease: "easeOut" as const },
        },
    } satisfies Variants;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-900 transition-colors duration-500 overflow-x-hidden">



            {/* Onboarding inicial */}
            <OnboardingOverlay open={showOnboarding} onClose={() => setShowOnboarding(false)} />

            {/* --- MODAL DE VIDEO --- */}
            <AnimatePresence>
                {showVideoModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowVideoModal(false)}>
                        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }} transition={{ duration: 0.3 }}
                            className="relative w-full max-w-4xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
                            <button onClick={() => setShowVideoModal(false)} className="absolute top-4 right-4 z-10 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"><X className="w-6 h-6 text-white" /></button>
                            <iframe className="w-full h-full" src="https://www.youtube.com/embed/JnVyy9eKHoY?autoplay=1&rel=0&modestbranding=1" title="Video Promocional - Enforcer Academy" allow="autoplay; fullscreen" />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* --- MODAL DE OFERTAS --- */}
            <AnimatePresence>
                {showOffersModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => setShowOffersModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 50 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 50 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-dark-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="sticky top-0 z-10 bg-gradient-to-r from-[#E05A2A] to-orange-600 text-white p-6 rounded-t-3xl">
                                <button
                                    onClick={() => setShowOffersModal(false)}
                                    className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                                >
                                    <X className="w-6 h-6 text-white" />
                                </button>
                                <div className="flex items-center gap-3">
                                    <Tag className="w-8 h-8" />
                                    <div>
                                        <h2 className="text-3xl font-extrabold">Ofertas Disponibles</h2>
                                        <p className="text-white/80">Aprovecha estos descuentos exclusivos</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {(() => {
                                    // Mostrar todas las ofertas activas (sin filtros)
                                    const displayOffers = activeOffers.filter(offer => {
                                        const course = coursesData.find(c => c.id === offer.courseId);
                                        return course && (course.publicado !== false);
                                    });
                                    
                                    return displayOffers.length > 0 ? (
                                        displayOffers.map((offer) => {
                                        const offerCourse = coursesData.find(course => course.id === offer.courseId);
                                        
                                        if (!offerCourse) return null;
                                        
                                        return (
                                            <motion.div
                                                key={offer.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="bg-gray-50 dark:bg-dark-900/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all"
                                            >
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <span className="inline-flex items-center px-3 py-1 bg-[#E05A2A] text-white rounded-full text-sm font-bold">
                                                                {offer.discount}% OFF
                                                            </span>
                                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                                offer.isActive 
                                                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                                                            }`}>
                                                                {offer.isActive ? 'Activa' : 'Inactiva'}
                                                            </span>
                                                        </div>
                                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                                            {offer.headline || `¡${offer.discount}% de descuento!`}
                                                        </h3>
                                                        <p className="text-gray-600 dark:text-gray-400 mb-3">
                                                            {offer.description || `Aprovecha esta oferta especial en ${offerCourse.title}`}
                                                        </p>
                                                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                                                            <span className="flex items-center gap-1">
                                                                <Clock className="w-4 h-4" />
                                                                Válida hasta: {new Date(offer.endDate).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-4">
                                                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                                                        Curso incluido:
                                                    </p>
                                                    <div
                                                        onClick={() => {
                                                            setShowOffersModal(false);
                                                            navigate(`/courses/${offerCourse.id}?offer=${offer.id}`);
                                                        }}
                                                        className="flex items-center justify-between p-3 bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-[#E05A2A] hover:shadow-lg transition-all"
                                                    >
                                                        <div className="flex items-center gap-3 flex-1">
                                                            <img
                                                                src={offerCourse.image}
                                                                alt={offerCourse.title}
                                                                className="w-16 h-16 object-cover rounded-lg"
                                                            />
                                                            <div className="flex-1">
                                                                <h4 className="font-semibold text-gray-900 dark:text-white line-clamp-1">
                                                                    {offerCourse.title}
                                                                </h4>
                                                                <div className="flex items-center gap-2 mt-1">
                                                                    <span className="text-gray-400 dark:text-gray-500 line-through text-sm">
                                                                        ${offerCourse.price} MXN
                                                                    </span>
                                                                    <span className="text-[#E05A2A] font-bold text-lg">
                                                                        {(parseFloat(offerCourse.price.replace(/,/g, '')) * (1 - offer.discount / 100)).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })
                                    ) : (
                                        <div className="text-center py-12">
                                            <Tag className="w-16 h-16 mx-auto mb-4 text-gray-400 dark:text-gray-600" />
                                            <p className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                                No hay ofertas activas
                                            </p>
                                            <p className="text-gray-600 dark:text-gray-400">
                                                Vuelve pronto para ver nuevas promociones
                                            </p>
                                        </div>
                                    );
                                })()}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* --- MODAL DE CATEGORÍAS (ÉPICO - MEJORA ANIMACIÓN LAYOUT) --- */}
            <AnimatePresence>
                {selectedCategory && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedCategory(null)}>
                        {/* El uso de layoutId genera la transición visual fluida entre la tarjeta y el modal */}
                        <motion.div layoutId={`category-card-${selectedCategory.name}`}
                            className={`relative w-full max-w-lg p-8 rounded-3xl text-white shadow-2xl bg-gradient-to-br ${selectedCategory.color}`} onClick={(e) => e.stopPropagation()}>
                            <button onClick={() => setSelectedCategory(null)} className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"><X className="w-6 h-6 text-white" /></button>
                            <div className="text-center">
                                <span className="text-7xl block mb-4">{selectedCategory.icon}</span>
                                <h2 className="text-4xl font-extrabold mb-2">{selectedCategory.name}</h2>
                                <p className="text-lg opacity-80 mb-8">{selectedCategory.courseCount} programas especializados disponibles.</p>
                                <p className="text-lg mb-8">Sumérgete en el núcleo de la industria con nuestros cursos de **{selectedCategory.name.toLowerCase()}**, diseñados por expertos para darte una ventaja competitiva.</p>
                                <Link to={`${CATALOG_ROUTE}?category=${encodeURIComponent(selectedCategory.name)}`} onClick={() => setSelectedCategory(null)}
                                    className="inline-block px-10 py-4 bg-white text-gray-900 rounded-xl font-bold text-lg hover:bg-gray-200 transition-transform hover:scale-105">Ver Cursos</Link>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ------------------------------------------------------------------------------------------------------------------------------------------------------------------- */}
            {/* --- HERO SECTION --- */}
            <motion.section ref={heroRef} initial={{ opacity: 0 }} animate={{ opacity: heroInView ? 1 : 0 }} transition={{ duration: 0.8 }} className="relative overflow-hidden">
                <div className="absolute inset-0 z-0"><img src="https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg" alt="Plataforma Petrolera" className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-r from-dark-900/95 to-dark-800/80" /></div>
                <div className="relative z-10 container mx-auto px-4 py-24 lg:py-40">
                    <div className="max-w-5xl">
                        <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: heroInView ? 0 : 50, opacity: heroInView ? 1 : 0 }} transition={{ delay: 0.1, duration: 0.6 }} className="mb-8">
                            <span className="inline-block px-5 py-2 bg-[#E05A2A]/20 text-[#E05A2A] rounded-full text-base sm:text-lg font-bold mb-4">🚀 Certificaciones avaladas ante STPS y CONOCER.</span>
                        </motion.div>
                        <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: heroInView ? 0 : 50, opacity: heroInView ? 1 : 0 }} transition={{ delay: 0.25, duration: 0.6 }}>
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight min-h-[140px] md:min-h-[160px] flex items-center">
                                <AnimatePresence mode="wait">
                                    <motion.span key={currentPhraseIndex} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.7, ease: "easeInOut" }} className="block text-[#E05A2A] w-full">
                                        {HERO_PHRASES[currentPhraseIndex]}
                                    </motion.span>
                                </AnimatePresence>
                            </h1>
                            <p className="text-xl text-gray-300 mb-10 max-w-3xl font-light">Programas especializados, simulaciones de alta fidelidad y las certificaciones más demandadas de la industria.</p>
                        </motion.div>
                        <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: heroInView ? 0 : 50, opacity: heroInView ? 1 : 0 }} transition={{ delay: 0.4, duration: 0.6 }} className="flex flex-col sm:flex-row gap-5 mb-16">
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} onClick={() => navigate(CATALOG_ROUTE)} className="px-10 py-5 bg-[#E05A2A] text-white rounded-xl font-extrabold text-lg hover:bg-[#E05A2A]/90 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-[#E05A2A]/30">
                                <span>Ver Cursos Disponibles</span><ChevronRight className="w-6 h-6" />
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} onClick={() => setShowVideoModal(true)} className="px-10 py-5 bg-white/10 backdrop-blur-md text-white rounded-xl font-semibold border border-white/30 hover:bg-white/20 transition-all flex items-center justify-center gap-3">
                                <Play className="w-5 h-5 fill-white" /><span>Ver Video Promocional</span>
                            </motion.button>
                        </motion.div>
                        <motion.div initial="hidden" animate={heroInView ? "visible" : "hidden"} variants={containerVariants} className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                            {STATS.map((stat) => (
                                <motion.div key={stat.label} variants={itemVariants} className="text-center p-6 bg-dark-900/50">
                                    <stat.icon className="w-8 h-8 text-[#E05A2A] mx-auto mb-2" />
                                    <div className="text-3xl font-extrabold text-white">{stat.value}</div>
                                    <div className="text-gray-300 text-sm font-medium">{stat.label}</div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            <hr className="my-0 border-t border-gray-200 dark:border-gray-700/50" />

            {/* --- BANNER DE OFERTAS --- */}
            {currentOffer && (
                <section id="ofertas" className="bg-gray-100 dark:bg-dark-800/50 pt-8 scroll-mt-20">
                    <div className="container mx-auto px-4">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            onClick={() => setShowOffersModal(true)}
                            className="bg-gradient-to-r from-[#E05A2A] to-orange-600 text-white rounded-2xl shadow-xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-4 cursor-pointer hover:shadow-2xl hover:scale-[1.01] transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <Megaphone className="w-10 h-10 md:w-12 md:h-12 flex-shrink-0" />
                                <div>
                                    <h3 className="text-xl md:text-2xl font-extrabold">Aprovecha Nuestras Ofertas en Cursos</h3>
                                    <p className="text-white/90 text-sm md:text-base mt-1">Cursos con descuento publicados por nuestros instructores expertos</p>
                                </div>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-6 py-3 bg-white text-[#E05A2A] rounded-xl font-bold text-base shadow-lg hover:bg-gray-100 transition-colors whitespace-nowrap flex items-center gap-2"
                            >
                                Aprovechar Oferta
                                <TrendingUp className="w-5 h-5" />
                            </motion.button>
                        </motion.div>
                    </div>
                </section>
            )}

            {/* --- BUSCADOR Y PROMOCIONAL --- */}
            <section ref={searchPromoRef} className="py-20 bg-gray-100 dark:bg-dark-800/50">
                <div className="container mx-auto px-4">
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: searchPromoInView ? 1 : 0, y: searchPromoInView ? 0 : 30 }} transition={{ duration: 0.6, delay: 0.1 }} className="max-w-4xl mx-auto relative mb-16">
                        <div className="flex items-center gap-3 rounded-2xl bg-white dark:bg-dark-800 p-2 shadow-2xl border dark:border-gray-700">
                            <Search className="w-6 h-6 text-gray-500 ml-4" /> {/* Icono de búsqueda fijo para mejor UX */}
                            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit()}
                                placeholder="Busca certificaciones, temas clave o instructores..." className="flex-1 bg-transparent outline-none text-dark-900 dark:text-white placeholder:text-gray-500 text-lg px-2 py-3" />
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} onClick={() => handleSearchSubmit()} className="px-7 py-3 rounded-xl bg-[#E05A2A] text-white font-bold text-lg hover:bg-[#E05A2A]/90 transition-colors flex-shrink-0">Buscar</motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>

            <hr className="my-0 border-t border-gray-200 dark:border-gray-700/50" />

            {/* --- CURSOS DESTACADOS --- */}
            <section ref={coursesRef} className="py-20 bg-gray-50 dark:bg-dark-900">
                <div className="container mx-auto px-4">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: coursesInView ? 1 : 0, y: coursesInView ? 0 : 20 }} transition={{ duration: 0.6 }} className="text-center mb-12">
                        <h2 className="text-4xl font-extrabold text-dark-900 dark:text-white">Programas Más Demandados</h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400 mt-2">Formación que te posiciona un paso adelante en el sector.</p>
                    </motion.div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {coursesData.slice(0, 4).map((course, index) => {
                            const instructor = instructorsData.find(i => i.id === course.instructorId);
                            return <FeaturedCourseCard key={course.id} course={course} instructorName={instructor?.name || "Instructor Experto"} index={index} />;
                        })}
                    </div>
                    <div className="mt-16 text-center">
                        <Link to={CATALOG_ROUTE} className="group inline-flex items-center px-8 py-3 rounded-xl text-[#E05A2A] border-2 border-[#E05A2A] hover:bg-[#E05A2A] hover:text-white font-bold transition-all">
                            Ver Catálogo Completo <ChevronRight className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                    </div>
                </div>
            </section>

            <hr className="my-0 border-t border-gray-200 dark:border-gray-700/50" />

            {/* --- ÁREAS DE ESPECIALIDAD (Visualmente idéntico a image_cee480.jpg, listo para el filtrado) --- */}
            <section ref={categoriesRef} className="py-20 bg-white dark:bg-dark-800">
                <div className="container mx-auto px-4">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: categoriesInView ? 1 : 0, y: categoriesInView ? 0 : 20 }} transition={{ duration: 0.6 }} className="text-center mb-12">
                        <h2 className="text-4xl font-extrabold text-dark-900 dark:text-white">Explora por Área de Especialidad</h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400 mt-2">Encuentra el programa perfecto para tu perfil profesional.</p>
                    </motion.div>
                    <motion.div variants={containerVariants} initial="hidden" animate={categoriesInView ? "visible" : "hidden"} className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6 max-w-6xl mx-auto">
                        {CATEGORIES_INFO.map((cat) => (
                            <motion.div 
                                key={cat.name} 
                                layoutId={`category-card-${cat.name}`} 
                                // Cambio principal: Al hacer click, navega directamente al catálogo con el filtro.
                                // Se mantiene setSelectedCategory(cat) para usar el modal ÉPICO si lo deseas, pero el flujo es directo al catálogo.
                                onClick={() => navigate(`${CATALOG_ROUTE}?category=${encodeURIComponent(cat.name)}`)}
                                variants={{ hidden: { opacity: 0, scale: 0.9 }, visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: "easeOut" } } }}
                                whileHover={{ scale: 1.05, zIndex: 10, boxShadow: "0px 15px 25px rgba(0,0,0,0.3)" }} // Sombra más prominente
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                className={`cursor-pointer text-center p-6 rounded-2xl text-white shadow-lg transition-shadow duration-300 bg-gradient-to-br ${cat.color} flex flex-col justify-center items-center h-40`}>
                                {/* Estructura visual de image_cee480.jpg */}
                                <span className="text-4xl block mb-2">{cat.icon}</span> 
                                <h3 className="text-lg font-extrabold leading-tight">{cat.name}</h3>
                                <p className="text-sm opacity-80 mt-1">{cat.courseCount} Cursos</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            <hr className="my-0 border-t border-gray-200 dark:border-gray-700/50" />

            {/* --- TESTIMONIOS --- */}
            <section ref={testimonialsRef} className="py-20 bg-dark-900 text-white">
                <div className="container mx-auto px-4">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: testimonialsInView ? 1 : 0, y: testimonialsInView ? 0 : 20 }} transition={{ duration: 0.6 }} className="text-center mb-12">
                        <h2 className="text-4xl font-extrabold">Nuestros Egresados Hablan</h2>
                        <p className="text-xl text-gray-400 mt-2">Historias de éxito impulsadas por Enforcer Academy.</p>
                    </motion.div>
                    <motion.div variants={containerVariants} initial="hidden" animate={testimonialsInView ? "visible" : "hidden"} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {TESTIMONIALS.map((t) => (
                            <motion.div key={t.id} variants={itemVariants}
                                className="p-8 rounded-2xl bg-white/5 border border-white/10 shadow-xl flex flex-col h-full hover:shadow-2xl hover:shadow-white/10 transition-shadow duration-300">
                                <MessageCircle className="w-8 h-8 text-[#E05A2A] mb-4" />
                                <blockquote className="text-lg italic text-white/90 flex-grow mb-6">"{t.quote}"</blockquote>
                                <div>
                                    <div className="flex items-center gap-1 mb-2">
                                        {[...Array(5)].map((_, i) => <Star key={i} className={`w-5 h-5 ${i < t.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-600 dark:text-gray-500"}`} />)}
                                    </div>
                                    <p className="font-bold text-white">{t.author}</p><p className="text-sm text-gray-400">{t.role}</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            <hr className="my-0 border-t border-gray-200 dark:border-gray-700/50" />

            {/* --- NOTICIAS (Usa el nuevo NewsCard con animaciones mejoradas) --- */}
            <section ref={newsRef} className="py-20 bg-gray-50 dark:bg-dark-900">
                <div className="container mx-auto px-4">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: newsInView ? 1 : 0, y: newsInView ? 0 : 20 }} transition={{ duration: 0.6 }} className="text-center mb-12">
                        <h2 className="text-4xl font-extrabold text-dark-900 dark:text-white">Últimas Noticias del Sector</h2>
                    </motion.div>
                    <motion.div variants={containerVariants} initial="hidden" animate={newsInView ? "visible" : "hidden"} className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
                        {RECENT_NEWS.map((news, index) => (<NewsCard key={news.id} news={news} index={index} />))}
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: newsInView ? 1 : 0, y: newsInView ? 0 : 20 }} transition={{ duration: 0.6, delay: 0.4 }} className="text-center mt-12">
                        <Link to={NEWS_BASE_ROUTE} className="inline-flex items-center gap-2 px-8 py-4 bg-[#E05A2A] text-white rounded-xl font-bold text-lg hover:bg-[#E05A2A]/90 transition shadow-lg shadow-[#E05A2A]/30">
                            <Newspaper className="w-5 h-5" />
                            Ver Todas las Noticias
                            <ChevronRight className="w-5 h-5" />
                        </Link>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default HomePage; 