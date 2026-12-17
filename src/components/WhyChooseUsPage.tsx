import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
// Iconos de Lucide
import {
    BookOpen, Award, Sparkles, Users, Check, X, Star, Send, Zap, ChevronRight,
} from "lucide-react";

// --- MOCK: InfoRequestModal (Estilo Premium) ---
const InfoRequestModal: React.FC<{ open: boolean, onClose: () => void, onSubmit: (payload: any) => void, defaultCourse: string }> = ({ open, onClose, onSubmit }) => {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({ name, email, source: 'WhyChooseUs' });
        onClose();
        console.log("TOAST SUCCESS: ¡Solicitud enviada! Revisa tu correo."); // Usando console.log como mock de toast
        setName('');
        setEmail('');
    };

    if (!open) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 border border-amber-500/30"
                >
                    <div className="flex justify-between items-center mb-6 border-b pb-3 dark:border-gray-700">
                        <h3 className="text-2xl font-extrabold text-[#E05A2A] dark:text-amber-400">
                            Solicitar Información
                        </h3>
                        <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:text-gray-900 dark:hover:text-white transition">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 mb-4">Déjanos tus datos para recibir la guía completa del programa.</p>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Nombre completo"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] transition"
                        />
                       <input
                            type="email"
                            placeholder="Correo electrónico"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 border border-gray-300 dark:border-gray-700 rounded-xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-[#E05A2A] transition"
                        />
                        <motion.button
                            type="submit"
                            whileHover={{ scale: 1.02, boxShadow: "0 5px 15px rgba(224, 90, 42, 0.4)" }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-3 mt-4 bg-[#E05A2A] text-white font-bold rounded-xl hover:bg-opacity-90 transition flex items-center justify-center gap-2 shadow-lg shadow-[#E05A2A]/30"
                        >
                            <Send className="w-5 h-5" /> Enviar Solicitud
                        </motion.button>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
// ------------------------------------------------------------------------------------------------
// Utilidades locales
const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.98 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.25, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] },
    },
};


const WhyChooseUsPage: React.FC = () => {
    const navigate = useNavigate();
    const [openForm, setOpenForm] = useState(false);

    const advantages = [
        {
            icon: BookOpen,
            title: "Desarrollo Profesional Acelerado",
            description: "Programas diseñados para impulsar tu carrera en la industria petrolera con competencias técnicas de alto valor y habilidades de liderazgo.",
            benefits: ["Certificaciones reconocidas internacionalmente", "Rutas de aprendizaje personalizadas", "Mentorías directas con expertos de la industria"],
            color: "text-blue-500",
            image: "https://enforceracad.s3.us-east-2.amazonaws.com/IM%C3%81GENES+POR+QU%C3%89+ELEGIRNOS/Desarrollo+Profesional+Acelerado.jpg",
        },
        {
            icon: Sparkles,
            title: "Tecnología de Vanguardia Inmersiva",
            description: "Simulaciones 3D, realidad virtual y plataformas interactivas que revolucionan la forma de aprender y te preparan para el campo.",
            // Beneficios con texto limpio
            benefits: ["Simuladores de última generación", "Laboratorios virtuales y entornos controlados", "Experiencias de aprendizaje práctico e inmersivo"],
            color: "text-purple-500",
            image: "https://enforceracad.s3.us-east-2.amazonaws.com/IM%C3%81GENES+POR+QU%C3%89+ELEGIRNOS/Tecnolog%C3%ADa+de+Vanguardia+Inmersiva.jpg",
        },
        {
            icon: Users,
            title: "Instructores con Experiencia Real",
            description: "Aprende de profesionales con décadas de experiencia en empresas líderes como PEMEX, Shell, Halliburton, garantizando un conocimiento aplicable.",
            // Beneficios con texto limpio
            benefits: ["Más de 20 años de experiencia promedio por instructor", "Análisis de casos reales y actuales de la industria", "Acceso a networking exclusivo con profesionales del sector"],
            color: "text-green-500",
            image: "https://enforceracad.s3.us-east-2.amazonaws.com/IM%C3%81GENES+POR+QU%C3%89+ELEGIRNOS/Instructores+con+Experiencia+Real.jpg",
        },
        {
            icon: Award,
            title: "Certificaciones de Alto Prestigio",
            description: "Obtén credenciales reconocidas mundialmente que abren puertas laborales y garantizan tu ascenso en la escala profesional.",
            // Beneficios con texto limpio
            benefits: ["Certificaciones RIGPASS, OPITO, IADC", "Validez internacional en más de 50 países", "Reconocimiento empresarial y promoción inmediata"],
            color: "text-yellow-500",
            image: "https://enforceracad.s3.us-east-2.amazonaws.com/IM%C3%81GENES+POR+QU%C3%89+ELEGIRNOS/Certificaciones+de+Alto+Prestigio.jpg",
        },
    ];

    // Stats
    const stats = [
        { value: "98%", label: "Tasa de Éxito", description: "Estudiantes que completan y aplican sus conocimientos" },
        { value: "25,000+", label: "Profesionales Graduados", description: "Egresados trabajando en líderes del sector" },
        { value: "15+", label: "Años de Liderazgo", description: "Experiencia liderando la capacitación en LATAM" },
    ];

    const testimonialHighlights = [
        {
            quote: "Enforcer Academy transformó mi carrera. Pasé de técnico a supervisor en 8 meses.",
            author: "Ing. Carlos Mendoza",
            position: "Supervisor de Perforación - PEMEX",
            rating: 5,
        },
        {
            quote: "Las simulaciones 3D me prepararon perfectamente para situaciones reales offshore.",
            author: "Dra. Ana García",
            position: "Especialista en Seguridad - Shell",
            rating: 5,
        },
        {
            quote: "La flexibilidad de horarios me permitió estudiar mientras trabajaba. Excelente plataforma.",
            author: "Ing. Roberto Silva",
            position: "Geólogo Senior - Halliburton",
            rating: 5,
        },
    ];

    const handleLead = async (payload: any) => {
        // Simulación de envío de lead
        console.log("Lead enviado:", payload);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
            },
        },
    };

    // variants defined at top-level

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-500">
            
            {/* 1. HERO SECTION (Impacto Máximo) */}
            <section className="relative bg-gradient-to-br from-gray-900 to-gray-800 text-white py-24 md:py-40 shadow-2xl">
                <div className="absolute inset-0">
                    <img
                        src="https://images.pexels.com/photos/162568/oil-pump-jack-sunset-clouds-pump-jack-162568.jpeg?auto=compress&cs=tinysrgb&w=1280"
                        alt="Industria Petrolera"
                        className="w-full h-full object-cover opacity-10"
                    />
                    <div className="absolute inset-0 bg-gray-900/85 backdrop-blur-sm" />
                </div>

                <div className="relative z-10 container mx-auto px-4">
                    <motion.div
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 1.0 }}
                        className="text-center max-w-5xl mx-auto"
                    >
                        <h1 className="text-5xl lg:text-7xl font-extrabold mb-4 leading-tight">
                            <span className="block">El Estándar Global de</span>
                            <span className="block text-[#E05A2A] mt-2">Capacitación en Energía</span>
                        </h1>
                        {/* Se eliminan los marcadores de formato visibles */}
                        <p className="text-xl md:text-2xl text-gray-300 font-light max-w-4xl mx-auto mb-12">
                            Descubre las razones fundamentales que hacen de nuestra plataforma la opción #1 para profesionales ambiciosos en el sector petrolero y energético.
                        </p>
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: "0 10px 40px rgba(224, 90, 42, 0.6)" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setOpenForm(true)}
                            className="px-12 py-4 bg-[#E05A2A] text-white rounded-xl font-extrabold text-xl hover:bg-opacity-90 transition-all shadow-xl shadow-[#E05A2A]/50 uppercase tracking-wider"
                        >
                            ¡Sí, Quiero Saber Más Ahora! <ChevronRight className="inline w-6 h-6 ml-1" />
                        </motion.button>
                    </motion.div>
                </div>
            </section>

            {/* 2. STATS SECTION (Enfoque en Métricas de Éxito) */}
            <motion.section
                initial="hidden"
                whileInView="visible"
                variants={containerVariants}
                viewport={{ once: true, amount: 0.5 }}
                className="py-16 bg-white dark:bg-gray-800"
            >
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-b pb-10 border-gray-200 dark:border-gray-700">
                        {stats.map((stat, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}
                                className="text-center p-8 bg-gray-50 dark:bg-gray-900 rounded-2xl shadow-md border-t-4 border-[#E05A2A] transition-all duration-300"
                            >
                                <div className="text-5xl font-extrabold text-[#E05A2A] mb-2">{stat.value}</div>
                                <div className="text-xl font-bold text-gray-900 dark:text-white mb-2">{stat.label}</div>
                                <div className="text-gray-600 dark:text-gray-400 text-sm">{stat.description}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.section>

            {/* 3. ADVANTAGES SECTION (Diseño Asimétrico y Contraste Fuerte) */}
            <section className="py-20 bg-gray-50 dark:bg-gray-900">
                <div className="container mx-auto px-4">
                    <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-16 text-center">
                        4 Pilares que Garantizan tu Crecimiento Profesional
                    </h2>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        variants={containerVariants}
                        viewport={{ once: true, amount: 0.3 }}
                        className="space-y-24"
                    >
                        {advantages.map((advantage, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                className={`flex flex-col lg:flex-row items-center gap-12 p-6 rounded-3xl bg-white dark:bg-gray-800 shadow-2xl ${
                                    index % 2 === 1 ? "lg:flex-row-reverse" : ""
                                }`}
                            >
                                {/* Panel de Contenido */}
                                <div className="lg:w-1/2 p-4">
                                    <div className="flex items-center space-x-4 mb-4">
                                        <div className={`w-16 h-16 bg-gradient-to-br from-[#E05A2A] to-amber-500 rounded-full flex items-center justify-center shadow-lg`}>
                                            <advantage.icon className={`w-8 h-8 text-white`} />
                                        </div>
                                        <h3 className={`text-3xl font-extrabold text-gray-900 dark:text-white transition-colors`}>{advantage.title}</h3>
                                    </div>

                                    <p className="text-gray-700 dark:text-gray-300 mb-6 text-xl leading-relaxed">
                                        {advantage.description}
                                    </p>

                                    <ul className="space-y-3 p-4 bg-gray-100 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
                                        {advantage.benefits.map((benefit: string, idx: number) => (
                                            <li key={idx} className="flex items-start space-x-3 text-lg">
                                                <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                                <span className="text-gray-800 dark:text-gray-200 font-medium">{benefit}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Visual / Imagen */}
                                <div className="lg:w-1/2">
                                    <motion.div whileHover={{ scale: 1.02, rotate: index % 2 === 0 ? 1 : -1 }} transition={{ duration: 0.3 }} className="relative rounded-2xl overflow-hidden shadow-2xl shadow-gray-900/40 dark:shadow-black/60 border-4 border-white dark:border-gray-800">
                                        <img
                                            src={advantage.image}
                                            alt={advantage.title}
                                            className="w-full h-96 object-cover" 
                                        />
                                        <div className="absolute inset-0 bg-gray-900/20 transition-opacity hover:bg-gray-900/10 rounded-2xl" />
                                    </motion.div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* 4. TESTIMONIALS SECTION (Quotes Limpios y Dinámicos) */}
            <section className="py-20 bg-white dark:bg-gray-800">
                <div className="container mx-auto px-4">
                    <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-12 text-center">
                        Resultados Comprobados por Nuestros Egresados
                    </h2>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        variants={containerVariants}
                        viewport={{ once: true, amount: 0.5 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-8"
                    >
                        {testimonialHighlights.map((testimonial, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                whileHover={{ scale: 1.02, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}
                                className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 shadow-xl border-t-8 border-[#E05A2A] transition-all duration-300 flex flex-col justify-between h-full"
                            >
                                <div className="mb-6">
                                    <blockquote className="text-gray-800 dark:text-white text-lg italic leading-relaxed mb-4">
                                        <Zap className="w-5 h-5 text-amber-500 inline mr-2 -mt-1" />
                                        {testimonial.quote}"
                                    </blockquote>
                                </div>
                                
                                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center space-x-1 mb-2">
                                        {[...Array(testimonial.rating)].map((_, i) => (
                                            <Star key={i} className="w-5 h-5 text-amber-400 fill-current" />
                                        ))}
                                    </div>
                                    <div className="font-extrabold text-gray-900 dark:text-white">{testimonial.author}</div>
                                    <div className="text-[#E05A2A] text-sm font-medium">{testimonial.position}</div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* 5. CTA SECTION (Barra de Conversión Final - Fuerte Contraste) */}
            <section className="py-16 bg-gradient-to-r from-gray-900 to-dark-800 shadow-inner">
                <div className="container mx-auto px-4 text-center">
                    <motion.div initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="max-w-4xl mx-auto">
                        <h2 className="text-3xl lg:text-5xl font-extrabold text-white mb-6 leading-tight">
                            ¡El Momento de Liderar es Ahora!
                        </h2>
                        <p className="text-white/90 text-xl mb-10 font-light">
                            Da el paso definitivo hacia el ascenso profesional que mereces. Certifícate con la élite.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate("/catalogo")}
                                className="px-12 py-4 bg-[#E05A2A] text-white rounded-xl font-extrabold hover:bg-opacity-90 transition-all text-xl uppercase tracking-wide shadow-xl shadow-[#E05A2A]/40"
                            >
                                Explorar Catálogo
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(255,255,255,0.2)" }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setOpenForm(true)}
                                className="px-12 py-4 bg-transparent border-2 border-white text-white rounded-xl font-bold hover:bg-white/10 transition-all text-xl uppercase tracking-wide"
                            >
                                Solicitar Información
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Modal de solicitud */}
            <InfoRequestModal
                open={openForm}
                onClose={() => setOpenForm(false)}
                defaultCourse="Información General"
                onSubmit={handleLead}
            />
        </div>
    );
};

export default WhyChooseUsPage;