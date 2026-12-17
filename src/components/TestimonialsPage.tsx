// ENFORCER ACADEMY - /pages/TestimonialsPage.tsx
// VERSIÓN IMPRESIONANTE Y COHERENTE: Colores adaptativos, diseño refinado.

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Star, TrendingUp, BarChart3, Clock, X, Check, ShieldCheck, 
    GraduationCap, MessageCircle, DollarSign, ArrowRight, Loader2 
} from 'lucide-react';

// ====================================================================
// 🎨 PALETA DE DISEÑO ADAPTATIVA (Dark Mode First) 🎨
// ====================================================================
const THEME_COLORS = {
    // Backgrounds
    page_bg: "bg-gray-50 dark:bg-[#111827]", // Fondo principal de la página (claro: gris muy claro, oscuro: azul petróleo)
    card_bg: "bg-white dark:bg-dark-800",  // Fondos de tarjetas y paneles (claro: blanco, oscuro: azul oscuro ligeramente más claro que page_bg)
    card_nested_bg: "bg-gray-100 dark:bg-[#0B101A]", // Fondos dentro de tarjetas para más profundidad (claro: gris claro, oscuro: casi negro)

    // Text Colors
    text_primary: "text-gray-900 dark:text-white", // Texto principal (claro: negro, oscuro: blanco)
    text_secondary: "text-gray-600 dark:text-gray-400", // Texto secundario/descripciones (claro: gris, oscuro: gris más claro)
    text_on_accent: "text-white", // Texto sobre elementos de acento (siempre blanco)
    text_on_dark_bg: "text-white", // Texto sobre fondos muy oscuros o gradientes (siempre blanco)

    // Accent Colors
    accent_primary: "text-[#E05A2A]",      // Color de acento principal para texto
    accent_primary_bg: "bg-[#E05A2A]",     // Color de acento principal para fondos
    accent_primary_border: "border-[#E05A2A]", // Color de acento principal para bordes
    accent_primary_shadow: "shadow-[#E05A2A]/40", // Sombra para acento
    
    // Borders
    border_color: "border-gray-200 dark:border-gray-700", // Bordes generales
    
    // Specific elements
    hero_bg_gradient: "bg-gradient-to-r from-[#111827] to-dark-800", // Gradiente para Hero
    cta_bg_gradient: "bg-gradient-to-r from-[#0D121B] to-[#1D2B3D]", // Gradiente para CTA
    stat_card_border: "border-[#E05A2A]", // Borde inferior de tarjetas de estadísticas
};

// ====================================================================
// 🔧 TIPOS, DATOS Y HELPERS
// ====================================================================
interface Testimonial {
    id: number; name: string; position: string; company: string; course: string;
    rating: number; category: string; date: string; image: string; testimonial: string;
    beforeAfter: { before: string; after: string; salaryIncrease: string; };
    verified: boolean;
}

const testimonialsData: Testimonial[] = [
    { id: 1, name: 'Ing. Carlos Mendoza', position: 'Supervisor de Perforación', company: 'PEMEX', course: 'RIGPASS - Certificación Internacional', rating: 5, category: 'seguridad', date: '2024-01-15', image: 'https://images.pexels.com/photos/837358/pexels-photo-837358.jpeg?auto=compress&cs=tinysrgb&w=800', testimonial: 'Enforcer Academy transformó completamente mi carrera. El curso RIGPASS no solo me dio la certificación internacional que necesitaba, sino que me preparó con conocimientos prácticos que uso diariamente. Pasé de técnico a supervisor en solo 8 meses.', beforeAfter: { before: 'Técnico de Perforación', after: 'Supervisor de Perforación', salaryIncrease: '45%' }, verified: true },
    { id: 2, name: 'Dra. Ana García', position: 'Especialista en Seguridad Industrial', company: 'Shell México', course: 'H2S Safety & Detection', rating: 5, category: 'seguridad', date: '2024-01-10', image: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=800', testimonial: 'La metodología de Enforcer Academy es excepcional: combina teoría sólida con casos reales y simulaciones que te preparan para situaciones críticas. Ahora lidero el programa de seguridad H2S en mi empresa.', beforeAfter: { before: 'Ingeniera de Seguridad', after: 'Especialista Senior H2S', salaryIncrease: '35%' }, verified: true },
    { id: 3, name: 'Ing. Roberto Silva', position: 'Geólogo Senior', company: 'Halliburton', course: 'Geología del Petróleo', rating: 5, category: 'geologia', date: '2024-01-08', image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=800', testimonial: 'La flexibilidad de estudiar en línea fue perfecta para mi horario. Pude acceder al contenido desde cualquier lugar. El material es de altísima calidad y siempre actualizado. Una inversión que valió cada peso.', beforeAfter: { before: 'Geólogo Junior', after: 'Geólogo Senior', salaryIncrease: '50%' }, verified: true },
    { id: 4, name: 'Ing. María López', position: 'Directora de Operaciones', company: 'Schlumberger', course: 'Interpretación Petrofísica', rating: 5, category: 'geologia', date: '2024-01-05', image: 'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg?auto=compress&cs=tinysrgb&w=800', testimonial: 'El curso de petrofísica me dio las herramientas para liderar proyectos complejos. Hoy dirijo un equipo de 25 ingenieros y todo comenzó con mi certificación aquí.', beforeAfter: { before: 'Ingeniera Petrofísica', after: 'Directora de Operaciones', salaryIncrease: '80%' }, verified: true },
    { id: 5, name: 'Ing. Luis Hernández', position: 'Consultor Independiente', company: 'Consultoría Propia', course: 'Múltiples Cursos', rating: 5, category: 'multiple', date: '2024-01-03', image: 'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg?auto=compress&cs=tinysrgb&w=800', testimonial: 'Tomé 8 cursos diferentes en Enforcer Academy. La calidad es consistente, los instructores son los mejores del sector, y el soporte técnico es excepcional. Pude independizarme y crear mi propia consultoría.', beforeAfter: { before: 'Empleado Corporativo', after: 'Consultor Independiente', salaryIncrease: '120%' }, verified: true },
    { id: 6, name: 'Ing. Patricia Vega', position: 'Jefa de Proyecto', company: 'Baker Hughes', course: 'Metodología de Perforación', rating: 4, category: 'perforacion', date: '2023-12-28', image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=800', testimonial: 'El curso superó todas mis expectativas. Los casos de estudio son reales y actuales, los simuladores de última generación, y la metodología de enseñanza muy efectiva.', beforeAfter: { before: 'Ingeniera de Perforación', after: 'Jefa de Proyecto', salaryIncrease: '40%' }, verified: true }
];

const statsData = [
    { label: 'Satisfacción Promedio', value: '4.9/5', icon: Star, color: "text-amber-500" },
    { label: 'Incremento Salarial Promedio', value: '55%', icon: TrendingUp, color: "text-green-500" },
    { label: 'Recomiendan el Programa', value: '98%', icon: BarChart3, color: "text-blue-500" },
    { label: 'Consiguen Empleo en 6 meses', value: '94%', icon: Clock, color: THEME_COLORS.accent_primary }
];

const categoriesData = [
    { id: 'todos', label: 'Todos' },
    { id: 'seguridad', label: 'Seguridad Industrial' },
    { id: 'geologia', label: 'Geología Petrolera' },
    { id: 'perforacion', label: 'Perforación' },
    { id: 'multiple', label: 'Múltiples Cursos' }
];

const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 30, scale: 0.98 }, visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100 } } };

// ====================================================================
// 🧩 SUB-COMPONENTES 🧩
// ====================================================================

const HeroSection: React.FC = () => (
    <section className={`relative text-white py-24 md:py-36 shadow-2xl ${THEME_COLORS.hero_bg_gradient}`}>
        <div className="absolute inset-0">
            <img src="https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" alt="Equipo de profesionales" className="w-full h-full object-cover opacity-10" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#111827]/80 to-dark-800/60" />
        </div>
        <div className="relative z-10 container mx-auto px-4">
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8 }} className="text-center max-w-4xl mx-auto">
                <span className={`inline-block px-5 py-2 ${THEME_COLORS.accent_primary_bg}/20 ${THEME_COLORS.accent_primary} rounded-full text-base font-bold mb-4 uppercase tracking-widest`}>Impacto Comprobado</span>
                <h1 className="text-5xl lg:text-7xl font-extrabold mb-6 leading-tight">Tu Historia de Éxito <span className={`block ${THEME_COLORS.accent_primary}`}>Comienza Aquí</span></h1>
                <p className="text-xl text-gray-300 font-light mb-8">Profesionales como tú han transformado sus carreras y aumentado sus ingresos con la certificación de Enforcer Academy.</p>
            </motion.div>
        </div>
    </section>
);

const StatsSection: React.FC = () => {
    return (
        <motion.section initial="hidden" whileInView="visible" variants={containerVariants} viewport={{ once: true, amount: 0.5 }} className={`py-16 ${THEME_COLORS.card_bg}`}>
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {statsData.map((stat, index) => (
                        <motion.div 
                            key={index} 
                            variants={itemVariants} 
                            className={`text-center p-6 rounded-xl shadow-lg border-b-4 ${THEME_COLORS.stat_card_border} transition-all duration-300 ${THEME_COLORS.card_nested_bg}`}
                        >
                            <stat.icon className={`w-10 h-10 mx-auto mb-4 ${stat.color}`} />
                            <div className={`text-3xl lg:text-4xl font-extrabold ${THEME_COLORS.text_primary} mb-1`}>{stat.value}</div>
                            <div className={`${THEME_COLORS.text_secondary} text-sm font-medium uppercase`}>{stat.label}</div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.section>
    );
};

// --- Contact Form Modal (funcional y con colores adaptados) ---
interface ContactFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    prefilledData?: { interes: string };
}

const ContactFormModal: React.FC<ContactFormModalProps> = ({ isOpen, onClose, prefilledData }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        setSubmitSuccess(false);

        // Simulate API call
        try {
            await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
            if (name && email && message) {
                // Here you would typically send data to your backend
                console.log('Form Submitted:', { name, email, message, interes: prefilledData?.interes });
                setSubmitSuccess(true);
                setName(''); setEmail(''); setMessage('');
            } else {
                throw new Error('Por favor, completa todos los campos.');
            }
        } catch (err: any) {
            setError(err.message || 'Hubo un error al enviar el formulario.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.8, y: 50 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.8, y: 50 }}
                    onClick={(e) => e.stopPropagation()}
                    className={`w-full max-w-lg rounded-2xl shadow-2xl p-8 relative ${THEME_COLORS.card_bg} ${THEME_COLORS.text_primary}`}
                >
                    <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-200">
                        <X size={24} />
                    </button>
                    
                    <h3 className={`text-3xl font-extrabold ${THEME_COLORS.accent_primary} mb-4 text-center`}>Solicitar Información</h3>
                    <p className={`text-center mb-6 ${THEME_COLORS.text_secondary}`}>
                        Interesado en: <span className="font-semibold">{prefilledData?.interes || 'Información General'}</span>
                    </p>

                    <AnimatePresence mode="wait">
                        {submitSuccess ? (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="text-center py-10"
                            >
                                <Check className="w-20 h-20 text-green-500 mx-auto mb-6" />
                                <h4 className={`text-2xl font-bold ${THEME_COLORS.text_primary} mb-3`}>¡Mensaje Enviado con Éxito!</h4>
                                <p className={`${THEME_COLORS.text_secondary} mb-8`}>
                                    Agradecemos tu interés. Nos pondremos en contacto contigo a la brevedad.
                                </p>
                                <button onClick={onClose} className={`w-full py-3 ${THEME_COLORS.accent_primary_bg} ${THEME_COLORS.text_on_accent} rounded-lg font-bold hover:opacity-90 transition-all`}>
                                    Entendido
                                </button>
                            </motion.div>
                        ) : (
                            <motion.form
                                key="form"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                onSubmit={handleSubmit}
                                className="space-y-6"
                            >
                                <div>
                                    <label htmlFor="name" className={`block text-sm font-medium mb-2 ${THEME_COLORS.text_secondary}`}>Nombre Completo</label>
                                    <input 
                                        type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} 
                                        className={`w-full p-3 rounded-lg ${THEME_COLORS.card_nested_bg} ${THEME_COLORS.border_color} border focus:ring-2 focus:ring-[#E05A2A] outline-none ${THEME_COLORS.text_primary}`} 
                                        required 
                                    />
                                </div>
                                <div>
                                    <label htmlFor="email" className={`block text-sm font-medium mb-2 ${THEME_COLORS.text_secondary}`}>Correo Electrónico</label>
                                    <input 
                                        type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} 
                                        className={`w-full p-3 rounded-lg ${THEME_COLORS.card_nested_bg} ${THEME_COLORS.border_color} border focus:ring-2 focus:ring-[#E05A2A] outline-none ${THEME_COLORS.text_primary}`} 
                                        required 
                                    />
                                </div>
                                <div>
                                    <label htmlFor="message" className={`block text-sm font-medium mb-2 ${THEME_COLORS.text_secondary}`}>Tu Mensaje</label>
                                    <textarea 
                                        id="message" value={message} onChange={(e) => setMessage(e.target.value)} 
                                        rows={4} className={`w-full p-3 rounded-lg ${THEME_COLORS.card_nested_bg} ${THEME_COLORS.border_color} border focus:ring-2 focus:ring-[#E05A2A] outline-none ${THEME_COLORS.text_primary}`} 
                                        required
                                    ></textarea>
                                </div>
                                {error && (
                                    <p className="text-red-500 text-sm text-center">{error}</p>
                                )}
                                <motion.button 
                                    type="submit" 
                                    className={`w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center space-x-2 
                                        ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : THEME_COLORS.accent_primary_bg + ' hover:opacity-90'} 
                                        ${THEME_COLORS.text_on_accent}`}
                                    disabled={isSubmitting}
                                    whileHover={!isSubmitting ? { scale: 1.02 } : {}}
                                    whileTap={!isSubmitting ? { scale: 0.98 } : {}}
                                >
                                    {isSubmitting && <Loader2 className="animate-spin mr-2" size={20} />}
                                    {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
                                </motion.button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};


// ====================================================================
// 🚀 COMPONENTE PRINCIPAL ENSAMBLADO 🚀
// ====================================================================
const TestimonialsPage: React.FC = () => {
    const [selectedCategory, setSelectedCategory] = useState('todos');
    const [selectedRating, setSelectedRating] = useState('todos');
    const [showContactModal, setShowContactModal] = useState(false);

    // Calcular counts dinámicamente
    const categoriesWithCount = categoriesData.map(category => ({
        ...category,
        count: category.id === 'todos' ? testimonialsData.length : testimonialsData.filter(t => t.category === category.id).length
    }));

    const filteredTestimonials = testimonialsData.filter(testimonial => {
        const matchesCategory = selectedCategory === 'todos' || testimonial.category === selectedCategory;
        const matchesRating = selectedRating === 'todos' || testimonial.rating >= parseInt(selectedRating);
        return matchesCategory && matchesRating;
    });
    
    return (
        <div className={`min-h-screen transition-colors duration-500 ${THEME_COLORS.page_bg}`}>
            <HeroSection />
            <StatsSection />

            <section className={`py-20 ${THEME_COLORS.page_bg}`}>
                <div className="container mx-auto px-4">
                    <motion.div initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
                        <h2 className={`text-4xl font-extrabold ${THEME_COLORS.text_primary} mb-4`}>Historias de Éxito Verificadas</h2>
                        <p className={`text-xl ${THEME_COLORS.text_secondary}`}>
                            Mostrando {filteredTestimonials.length} testimonio{filteredTestimonials.length !== 1 ? 's' : ''}
                            {selectedCategory !== 'todos' && ` en ${categoriesWithCount.find(c => c.id === selectedCategory)?.label}`}
                        </p>
                    </motion.div>
                    
                    {/* Filtros */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }} 
                        animate={{ opacity: 1, y: 0 }} 
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className={`flex flex-col md:flex-row justify-between items-center gap-4 rounded-xl p-4 mb-12 shadow-lg ${THEME_COLORS.card_bg} ${THEME_COLORS.border_color} border`}
                    >
                        <div className="flex flex-wrap justify-center gap-2">
                            {categoriesWithCount.map((category) => (
                                <motion.button 
                                    key={category.id} 
                                    onClick={() => setSelectedCategory(category.id)} 
                                    whileHover={{ scale: 1.02 }} 
                                    whileTap={{ scale: 0.98 }} 
                                    className="relative flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors text-sm uppercase"
                                >
                                    {selectedCategory === category.id && (
                                        <motion.div 
                                            layoutId="active-testimonial-category" 
                                            className={`absolute inset-0 shadow-md rounded-lg ${THEME_COLORS.accent_primary_bg}`} 
                                            transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                        />
                                    )}
                                    <span className={`z-10 transition-colors ${selectedCategory === category.id ? THEME_COLORS.text_on_accent : THEME_COLORS.text_primary}`}>
                                        {category.label} ({category.count})
                                    </span>
                                </motion.button>
                            ))}
                        </div>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                            <label htmlFor="rating-filter" className={`text-sm font-medium ${THEME_COLORS.text_secondary}`}>Calificación Mínima:</label>
                            <select 
                                id="rating-filter" 
                                value={selectedRating} 
                                onChange={(e) => setSelectedRating(e.target.value)} 
                                className={`rounded-lg p-2 ${THEME_COLORS.card_nested_bg} ${THEME_COLORS.text_primary} ${THEME_COLORS.border_color} border focus:ring-2 focus:ring-[#E05A2A] outline-none`}
                            >
                                <option value="todos">Todas</option>
                                <option value="5">5 estrellas</option>
                                <option value="4">4+ estrellas</option>
                                <option value="3">3+ estrellas</option>
                            </select>
                        </div>
                    </motion.div>

                    {/* Grid de Testimonios */}
                    <AnimatePresence mode="wait">
                        <motion.div 
                            key={selectedCategory + selectedRating} 
                            initial="hidden" 
                            animate="visible" 
                            exit={{ opacity: 0 }} 
                            variants={containerVariants} 
                            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                        >
                            {filteredTestimonials.length > 0 ? (
                                filteredTestimonials.map((testimonial) => (
                                    <motion.div 
                                        key={testimonial.id} 
                                        variants={itemVariants} 
                                        whileHover={{ scale: 1.01, boxShadow: "0 15px 30px rgba(0,0,0,0.15)" }}
                                        className={`${THEME_COLORS.card_bg} rounded-2xl p-8 shadow-xl border-l-8 ${THEME_COLORS.accent_primary_border} transition-all duration-300`}
                                    >
                                        {/* Header de Testimonio */}
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center space-x-4">
                                                <img src={testimonial.image} alt={testimonial.name} className={`w-16 h-16 rounded-full object-cover border-2 ${THEME_COLORS.accent_primary_border}`} />
                                                <div>
                                                    <div className="flex items-center space-x-2">
                                                        <h3 className={`text-xl font-bold ${THEME_COLORS.text_primary}`}>{testimonial.name}</h3>
                                                        {testimonial.verified && <ShieldCheck className="w-5 h-5 text-green-500 fill-green-500/20" title="Testimonio Verificado" />}
                                                    </div>
                                                    <p className={`${THEME_COLORS.accent_primary} font-semibold text-sm`}>{testimonial.position} - {testimonial.company}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-1">{[...Array(testimonial.rating)].map((_, i) => (<Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />))}</div>
                                        </div>
                                        <p className={`italic leading-relaxed text-lg mb-6 ${THEME_COLORS.text_secondary}`}>
                                            <MessageCircle className={`w-6 h-6 ${THEME_COLORS.text_secondary} inline mr-2 -mt-1`} />
                                            {testimonial.testimonial}
                                        </p>
                                        
                                        {/* Detalles del Impacto */}
                                        <div className={`p-4 rounded-lg shadow-inner ${THEME_COLORS.card_nested_bg}`}>
                                            <div className={`flex items-center space-x-2 mb-3 border-b pb-2 ${THEME_COLORS.border_color}`}>
                                                <GraduationCap className={`w-5 h-5 ${THEME_COLORS.accent_primary}`} />
                                                <span className={`font-bold ${THEME_COLORS.text_primary} text-sm`}>Curso Clave:</span>
                                                <p className={`${THEME_COLORS.accent_primary} font-medium text-sm`}>{testimonial.course}</p>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4 items-center text-center">
                                                <div>
                                                    <p className={`text-xs ${THEME_COLORS.text_secondary} uppercase`}>Inicio</p>
                                                    <p className={`font-extrabold ${THEME_COLORS.text_primary} text-sm`}>{testimonial.beforeAfter.before}</p>
                                                </div>
                                                <ArrowRight className={`w-6 h-6 mx-auto ${THEME_COLORS.text_secondary}`} />
                                                <div>
                                                    <p className={`text-xs ${THEME_COLORS.text_secondary} uppercase`}>Actual</p>
                                                    <p className={`font-extrabold ${THEME_COLORS.accent_primary} text-sm`}>{testimonial.beforeAfter.after}</p>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Aumento Salarial */}
                                        <div className={`mt-4 text-center p-2 bg-green-500/10 dark:bg-green-900/20 rounded-lg border-2 border-green-500/50`}>
                                            <p className="text-xs text-green-600 dark:text-green-400 uppercase">Aumento Salarial</p>
                                            <div className="flex items-center justify-center space-x-1">
                                                <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
                                                <span className="text-green-600 dark:text-green-400 font-extrabold text-sm">+{testimonial.beforeAfter.salaryIncrease}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            ) : (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`lg:col-span-2 text-center py-12 ${THEME_COLORS.card_bg} rounded-xl shadow-inner ${THEME_COLORS.border_color} border`}>
                                    <MessageCircle className={`w-12 h-12 ${THEME_COLORS.accent_primary} mx-auto mb-4`} />
                                    <h3 className={`text-xl font-bold ${THEME_COLORS.text_primary} mb-2`}>No se encontraron testimonios</h3>
                                    <p className={`${THEME_COLORS.text_secondary}`}>Intenta con otros filtros de búsqueda.</p>
                                </motion.div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </section>
            
            {/* CTA Section */}
            <section className={`py-20 ${THEME_COLORS.cta_bg_gradient} shadow-2xl`}>
                <div className="container mx-auto px-4 text-center">
                    <motion.div initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="max-w-3xl mx-auto">
                        <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-6">¿Listo para Escribir tu Propia Historia de Éxito?</h2>
                        <p className="text-lg text-gray-300 mb-8">Únete a los profesionales que han transformado sus carreras. Explora nuestros programas y da el siguiente paso.</p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <motion.button 
                                onClick={() => window.location.href='/catalogo'} 
                                whileHover={{ scale: 1.05 }} 
                                whileTap={{ scale: 0.95 }} 
                                className={`px-8 py-4 ${THEME_COLORS.accent_primary_bg} ${THEME_COLORS.text_on_accent} rounded-xl font-bold text-lg shadow-lg ${THEME_COLORS.accent_primary_shadow} transition-all duration-300`}
                            >
                                Ver Catálogo de Cursos
                            </motion.button>
                            <motion.button 
                                onClick={() => setShowContactModal(true)} 
                                whileHover={{ scale: 1.05 }} 
                                whileTap={{ scale: 0.95 }} 
                                className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-xl font-bold hover:bg-white/10 text-lg transition-all duration-300"
                            >
                                Solicitar Información
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>
            
            {/* Contact Modal */}
            <ContactFormModal
                isOpen={showContactModal}
                onClose={() => setShowContactModal(false)}
                prefilledData={{ interes: 'Información General' }}
            />
        </div>
    );
};

export default TestimonialsPage;