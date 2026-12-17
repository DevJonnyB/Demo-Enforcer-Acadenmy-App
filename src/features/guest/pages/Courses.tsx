import React, { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Search, Star, SlidersHorizontal, Users, Clock, X, Filter } from "lucide-react";

// --- IMPORTS REALES ACTUALIZADOS ---
import { categories } from "../../../data/coursesData";
import { instructors as instructorsData } from "../../../data/instructors";
import { useCourses } from "../../../contexts/CoursesContext";

// --- TIPOS DE DATOS (SE MANTIENEN) ---
interface Course { id: number; title: string; instructorId: number; image: string; rating: number; students: number; duration: string; level: "Básico" | "Intermedio" | "Avanzado"; category: string; price: string; originalPrice?: string; badge?: string; description: string; tags: string[]; points?: number; }
interface Instructor { id: number; name: string; title: string; avatar?: string; experiencia: string; especializacion: string; companias: string[]; bio: string; }

// --- CONSTANTES DE FILTROS (SE MANTIENEN) ---
const levels = ["Todos", "Básico", "Intermedio", "Avanzado"];
const ratings = ["Todos", "4.5+", "4.0+", "3.5+"];
const categoriesWithAll = ["Todos", ...categories];

// ====================================================================
// ========== 🎨 NUEVA PALETA DE COLORES (APLICADA A TU CÓDIGO) 🎨 ==========
// ====================================================================
const PALETTE = {
    // Naranja de acento vibrante
    accent: "text-orange-500",
    accent_bg: "bg-orange-600 hover:bg-orange-700",
    accent_bg_static: "bg-orange-600",
    accent_shadow: "shadow-lg shadow-orange-600/25",
    accent_focus_ring: "focus:ring-orange-600 focus:border-orange-600",

    // Fondos oscuros estilo industrial
    page_bg: "bg-gray-100 dark:bg-[#0A131F]", // Fondo principal muy oscuro
    card_bg: "bg-white dark:bg-[#101827]",   // Fondo de tarjetas ligeramente más claro
    input_bg: "bg-gray-100 dark:bg-[#101827]",
    
    // Texto
    text_primary: "text-gray-900 dark:text-gray-100",
    text_secondary: "text-gray-600 dark:text-gray-400",
    text_on_accent: "text-white",

    // Bordes sutiles
    border: "border-gray-200 dark:border-gray-800",
};
// ====================================================================


// ====================================================================
// COMPONENTE AUXILIAR: Tarjeta de Curso (TU DISEÑO, NUEVOS COLORES)
// ====================================================================
interface CourseCardProps {
    course: Course;
    instructors: Instructor[];
    index: number;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, instructors, index }) => {
    const instructor = instructors.find(i => i.id === course.instructorId);

    return (
        <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: index * 0.05, duration: 0.5 }}
            whileHover={{ y: -5, boxShadow: "0 15px 30px rgba(249, 115, 22, 0.25)" }}
            className={`${PALETTE.card_bg} rounded-2xl shadow-lg border ${PALETTE.border} transition-all duration-300 overflow-hidden cursor-pointer group`}
        >
            <Link to={`/courses/${course.id}`} className="block h-full flex flex-col">
                <div className="relative overflow-hidden w-full">
                    {/* TU DISEÑO DE PORTADA SE CONSERVA INTACTO */}
                    <div className="aspect-video">
                        <img
                            src={course.image}
                            alt={course.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                    </div>
                    
                    <span className={`absolute top-3 right-3 text-xs font-bold px-3 py-1 rounded-full text-white shadow-md ${
                        course.level === 'Avanzado' ? 'bg-red-600' : course.level === 'Intermedio' ? PALETTE.accent_bg_static : 'bg-green-600'
                    }`}>
                        {course.level}
                    </span>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                    <h3 className={`font-extrabold text-xl line-clamp-2 ${PALETTE.text_primary} group-hover:${PALETTE.accent} transition-colors mb-2`}>
                        {course.title}
                    </h3>
                    <p className={`${PALETTE.text_secondary} text-sm mb-3 border-b ${PALETTE.border} pb-3`}>
                        Por: <span className={`font-semibold ${PALETTE.text_primary}`}>{instructor?.name || "Experto EA"}</span>
                    </p>
                    
                    <div className="flex items-center justify-between text-sm mb-4">
                        <div className="flex items-center space-x-1 text-yellow-500">
                            <Star className="w-4 h-4 fill-yellow-500" />
                            <span className={`font-bold ${PALETTE.text_primary}`}>{course.rating.toFixed(1)}</span>
                            <span className={`${PALETTE.text_secondary}`}>({course.students.toLocaleString()})</span>
                        </div>
                        <div className={`flex items-center space-x-1 ${PALETTE.text_secondary}`}>
                            <Clock className="w-4 h-4" />
                            <span>{course.duration}</span>
                        </div>
                    </div>
                    
                    <div className={`mt-auto flex justify-between items-center pt-4 border-t ${PALETTE.border}`}>
                        <span className={`font-extrabold text-2xl ${PALETTE.accent}`}>{course.price}</span>
                        <motion.button whileHover={{ scale: 1.05 }} className={`px-5 py-2 ${PALETTE.accent_bg} ${PALETTE.text_on_accent} rounded-xl text-sm font-semibold ${PALETTE.accent_shadow} transition-all`}>
                            Ver Detalles
                        </motion.button>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
};


// ====================================================================
// COMPONENTE PRINCIPAL: CatalogPage (TU CÓDIGO, NUEVOS COLORES)
// ====================================================================
const CatalogPage: React.FC = () => {
    // =============================
    // 0. CONTEXTO DE CURSOS (DINÁMICO)
    // =============================
    const { courses: allCourses, isLoading } = useCourses();
    
    // Solo mostrar cursos publicados en la vista pública
    const coursesData = useMemo(() => 
        allCourses.filter(course => course.published !== false),
        [allCourses]
    );

    const location = useLocation();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Todos");
    const [selectedLevel, setSelectedLevel] = useState("Todos");
    const [selectedRating, setSelectedRating] = useState("Todos");
    const [sortBy, setSortBy] = useState("popular");
        const [selectedTag, setSelectedTag] = useState<string>("");
    const [showFiltersModal, setShowFiltersModal] = useState(false);

    // --- Lógica de Inicialización por URL (SE MANTIENE) ---
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const urlQuery = params.get("q");
        const urlCategory = params.get("category");
            const urlTag = params.get("tag");
        if (urlQuery) { setSearchTerm(decodeURIComponent(urlQuery)); }
        if (urlCategory && categoriesWithAll.includes(urlCategory)) { setSelectedCategory(urlCategory); }
            if (urlTag) { setSelectedTag(decodeURIComponent(urlTag).toLowerCase()); }
    }, [location.search]);

    // --- Función parsePrice (SE MANTIENE) ---
    const parsePrice = useCallback((priceStr: string): number => parseFloat(priceStr.replace(/[^\d.]/g, '')) || 0, []);

    // --- Lógica de Filtrado y Ordenación (SE MANTIENE) ---
    const filteredCourses = useMemo(() => {
        let filtered = coursesData.filter((course) => {
            const instructor = instructorsData.find((i) => i.id === course.instructorId);
            const matchesSearch =
                course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                instructor?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                course.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesCategory = selectedCategory === "Todos" || course.category === selectedCategory;
            const matchesLevel = selectedLevel === "Todos" || course.level === selectedLevel;
            let matchesRating = selectedRating === "Todos" || course.rating >= parseFloat(selectedRating.replace("+", ""));
            const matchesTag = !selectedTag || course.tags.map(t => t.toLowerCase()).includes(selectedTag);
            return matchesSearch && matchesCategory && matchesLevel && matchesRating && matchesTag;
        });
        switch (sortBy) {
            case "rating": filtered.sort((a, b) => b.rating - a.rating); break;
            case "students": filtered.sort((a, b) => b.students - a.students); break;
            case "price-low": filtered.sort((a, b) => parsePrice(a.price) - parsePrice(b.price)); break;
            case "price-high": filtered.sort((a, b) => parsePrice(b.price) - parsePrice(a.price)); break;
            case "points": filtered.sort((a, b) => (b.points || 0) - (a.points || 0)); break;
            default: filtered.sort((a, b) => b.students - a.students); break;
        }
        return filtered;
    }, [searchTerm, selectedCategory, selectedLevel, selectedRating, sortBy, parsePrice]);

    // --- Componente FilterGroup (Adaptado a la nueva paleta) ---
    const FilterGroup: React.FC<{ title: string; children: React.ReactNode; full?: boolean }> = ({ title, children, full = false }) => (
        <div className={`py-4 ${full ? `border-b ${PALETTE.border}` : 'mb-6'}`}>
            <h3 className={`text-sm font-semibold uppercase ${PALETTE.accent} mb-3`}>{title}</h3>
            <div className="space-y-2">{children}</div>
        </div>
    );
    
    // --- Componente FilterButton (Adaptado a la nueva paleta) ---
    const FilterButton = useCallback((value: string, current: string, setter: React.Dispatch<React.SetStateAction<string>>) => (
        <motion.button key={value} onClick={() => setter(value)} whileTap={{ scale: 0.98 }}
            className={`w-full text-left px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
                current === value
                    ? `${PALETTE.accent_bg} ${PALETTE.text_on_accent} font-semibold ${PALETTE.accent_shadow}`
                    : `${PALETTE.input_bg} ${PALETTE.text_primary} hover:bg-gray-200 dark:hover:bg-gray-700`
            }`}
        >
            {value}
        </motion.button>
    ), []);

    // Estado de carga
    if (isLoading) {
        return (
            <div className={`${PALETTE.page_bg} ${PALETTE.text_primary} min-h-screen flex items-center justify-center`}>
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-orange-600 mx-auto mb-4"></div>
                    <p className={`text-xl ${PALETTE.text_secondary}`}>Cargando cursos...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`${PALETTE.page_bg} ${PALETTE.text_primary} min-h-screen transition-colors duration-500 py-12`}>
            <div className="container mx-auto px-4 max-w-7xl">
                
                {/* --- HEADER (TU DISEÑO, NUEVOS COLORES) --- */}
                <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-10">
                    <h1 className={`text-4xl lg:text-5xl font-extrabold ${PALETTE.text_primary} mb-2`}>Catálogo de Especialización <span className={`${PALETTE.accent}`}>Petrolera</span></h1>
                    <p className={`text-xl ${PALETTE.text_secondary}`}>Accede a la formación de élite y las certificaciones más demandadas.</p>
                </motion.div>

                {/* --- CONTENEDOR PRINCIPAL (TU DISEÑO) --- */}
                <div className="flex flex-col lg:flex-row gap-8">
                    
                    {/* --- COLUMNA DE FILTROS (TU DISEÑO, NUEVOS COLORES) --- */}
                    <motion.aside initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.5 }}
                        className="lg:w-1/4 sticky top-6 h-fit hidden lg:block"
                    >
                        <div className={`${PALETTE.card_bg} rounded-2xl shadow-xl border ${PALETTE.border} p-6 space-y-4`}>
                            <h2 className={`text-2xl font-extrabold ${PALETTE.accent} flex items-center gap-2 border-b ${PALETTE.border} pb-3 mb-4`}>
                                <Filter className="w-6 h-6" /> Filtros
                            </h2>

                            <div className="relative mb-6">
                                <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${PALETTE.text_secondary}`} />
                                <input
                                    type="text"
                                    placeholder="Buscar cursos..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className={`w-full pl-12 pr-4 py-3 ${PALETTE.input_bg} border ${PALETTE.border} rounded-xl ${PALETTE.accent_focus_ring} outline-none transition-colors`}
                                />
                            </div>

                            <FilterGroup title="Área Temática">{categoriesWithAll.map((cat) => FilterButton(cat, selectedCategory, setSelectedCategory))}</FilterGroup>
                            <FilterGroup title="Nivel">{levels.map((level) => FilterButton(level, selectedLevel, setSelectedLevel))}</FilterGroup>
                            <FilterGroup title="Calificación Mínima">{ratings.map((rating) => FilterButton(rating, selectedRating, setSelectedRating))}</FilterGroup>
                        </div>
                    </motion.aside>

                    {/* --- COLUMNA DE RESULTADOS (TU DISEÑO, NUEVOS COLORES) --- */}
                    <div className="lg:w-3/4">
                        
                        <div className={`mb-6 p-4 ${PALETTE.card_bg} rounded-xl shadow-lg border ${PALETTE.border} lg:p-0 lg:bg-transparent lg:dark:bg-transparent lg:shadow-none lg:border-none`}>
                            <div className="flex justify-between items-center mb-4 lg:mb-0">
                                <p className={`text-lg font-medium ${PALETTE.text_secondary}`}>
                                    Mostrando <span className={`font-bold ${PALETTE.accent}`}>{filteredCourses.length}</span> de {coursesData.length} cursos.
                                </p>
                                
                                <motion.button whileTap={{ scale: 0.98 }} onClick={() => setShowFiltersModal(true)}
                                    className={`lg:hidden flex items-center space-x-2 px-4 py-2 ${PALETTE.accent_bg} ${PALETTE.text_on_accent} font-bold rounded-lg ${PALETTE.accent_shadow} transition-colors`}>
                                    <SlidersHorizontal className="w-5 h-5" />
                                    <span>Filtros</span>
                                </motion.button>
                            </div>

                            <div className="flex items-center space-x-3 w-full lg:justify-end">
                                <label className={`${PALETTE.text_primary} font-medium whitespace-nowrap hidden lg:block`}>
                                    Ordenar por:
                                </label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className={`w-full lg:w-auto px-4 py-3 border ${PALETTE.border} ${PALETTE.input_bg} rounded-xl shadow-sm ${PALETTE.accent_focus_ring} transition`}
                                >
                                    <option value="popular">🔥 Más Popular</option>
                                    <option value="rating">⭐ Mayor Calificación</option>
                                    <option value="students">🎓 Más Estudiantes</option>
                                    <option value="price-low">💰 Precio: Menor a Mayor</option>
                                    <option value="price-high">💸 Precio: Mayor a Menor</option>
                                    <option value="points">⚡ Más Puntos</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                            {filteredCourses.length > 0 ? (
                                filteredCourses.map((course, index) => (
                                    <CourseCard key={course.id} course={course} instructors={instructorsData as Instructor[]} index={index} />
                                ))
                            ) : (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`col-span-full text-center p-12 ${PALETTE.card_bg} rounded-2xl shadow-2xl`}>
                                    <Users className={`w-12 h-12 ${PALETTE.accent} mx-auto mb-4`} />
                                    <h3 className="text-2xl font-bold">¡Lo sentimos, no hay resultados!</h3>
                                    <p className={`${PALETTE.text_secondary} mt-2`}>Intenta **reducir** la estrictez de tus filtros o utiliza la barra de búsqueda.</p>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MODAL DE FILTROS (TU DISEÑO, NUEVOS COLORES) --- */}
            <AnimatePresence>
                {showFiltersModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setShowFiltersModal(false)}
                    >
                        <motion.aside
                            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className={`absolute right-0 top-0 h-full w-4/5 max-w-sm ${PALETTE.card_bg} shadow-2xl p-6 overflow-y-auto`}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={`flex justify-between items-center mb-6 border-b pb-4 ${PALETTE.border}`}>
                                <h2 className={`text-2xl font-extrabold ${PALETTE.accent}`}>Ajustar Filtros</h2>
                                <button onClick={() => setShowFiltersModal(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <FilterGroup title="Ordenar por" full>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className={`w-full px-4 py-3 border ${PALETTE.border} ${PALETTE.input_bg} rounded-xl shadow-sm`}
                                >
                                    <option value="popular">🔥 Más Popular</option>
                                    <option value="rating">⭐ Mayor Calificación</option>
                                    <option value="students">🎓 Más Estudiantes</option>
                                    <option value="price-low">💰 Precio: Menor a Mayor</option>
                                    <option value="price-high">💸 Precio: Mayor a Menor</option>
                                    <option value="points">⚡ Más Puntos</option>
                                </select>
                            </FilterGroup>

                            <FilterGroup title="Área Temática" full>{categoriesWithAll.map((cat) => FilterButton(cat, selectedCategory, setSelectedCategory))}</FilterGroup>
                            <FilterGroup title="Nivel" full>{levels.map((level) => FilterButton(level, selectedLevel, setSelectedLevel))}</FilterGroup>
                            <FilterGroup title="Calificación Mínima" full>{ratings.map((rating) => FilterButton(rating, selectedRating, setSelectedRating))}</FilterGroup>
                            
                            <div className="pt-6">
                                <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                                    onClick={() => setShowFiltersModal(false)}
                                    className={`w-full px-6 py-3 ${PALETTE.accent_bg} ${PALETTE.text_on_accent} font-bold rounded-xl ${PALETTE.accent_shadow}`}
                                >
                                    Aplicar Filtros y Ver {filteredCourses.length} Cursos
                                </motion.button>
                            </div>
                        </motion.aside>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Export por defecto
export { CatalogPage as Courses };
export default CatalogPage;