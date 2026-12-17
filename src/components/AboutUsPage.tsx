// ENFORCER ACADEMY - /pages/AboutUsPage.tsx
// VERSIÓN DEFINITIVA CORREGIDA: Ruta del logo corregida para que se muestre correctamente.

import React, { useState } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { 
    BookOpen, Users, Award, Sparkles, Trophy, Clock, Layers,
    Lightbulb, Package, Briefcase, Star, X 
} from 'lucide-react';

// ====================================================================
// 🎨 PALETA DE DISEÑO CENTRALIZADA 🎨
// ====================================================================
const PALETTE = {
    accent_primary: "text-orange-600",
    accent_secondary: "text-amber-400",
    accent_gradient_bg: "bg-gradient-to-r from-orange-600 to-amber-500",
    accent_primary_border: "border-orange-500",
    page_bg: "bg-gray-50 dark:bg-gray-900",
    card_bg: "bg-white dark:bg-gray-800",
    text_primary: "text-gray-900 dark:text-white",
    text_secondary: "text-gray-600 dark:text-gray-400",
    border: "border-gray-200 dark:border-gray-700",
};

// ====================================================================
// 🔧 TIPOS, DATOS Y HELPERS
// ====================================================================
interface Instructor {
    id: number; name: string; title: string; avatar?: string; experiencia: string;
    especializacion: string; companias: string[]; bio: string; rating?: number;
}
interface AboutUsPageProps {}

const instructorsData: Instructor[] = [
    { id: 1, name: "Rafael Rodríguez Ortiz", title: "Ing. Petrofísico", experiencia: "17+ años", especializacion: "Modelos sedimentológicos, petrofísicos y petrofacies.", companias: ["PDVSA", "Schlumberger"], bio: "Ha liderado proyectos de caracterización de reservorios aplicando machine learning en análisis de facies y predicción de zonas productivas.", rating: 4.9 },
    { id: 2, name: "Saileth Cortez", title: "Ing. Geólogo", experiencia: "21+ años", especializacion: "Estratigrafía, geomodelado, bioestratigrafía y análisis de cuencas.", companias: ["PDVSA", "IFP"], bio: "Ha trabajado en estratigrafía secuencial y sismoestratigrafía, con publicaciones en AAPG y congresos internacionales.", rating: 4.8 },
    { id: 3, name: "Ludys Martínez Guevara", title: "Consultor Petrofísico Senior", experiencia: "14+ años", especializacion: "Petrofísica, análisis de registros, inversión sísmica y control geológico.", companias: ["OPEX G&G", "OGO"], bio: "Especialista en petrofísica de yacimientos clásticos y carbonatados, con experiencia en AVO, inversión sísmica y rehabilitación de pozos.", rating: 4.7 },
    { id: 4, name: "Viridiana Parra Hernández", title: "Ing. Petrolero", experiencia: "13+ años", especializacion: "Modelos geomecánicos, ingeniería de perforación, coordinación de operaciones.", companias: ["Consulting Solutions", "Grupo R"], bio: "Ha trabajado en diseño y seguimiento geomecánico, optimización de perforación y modelos 1D en cuencas del sureste mexicano.", rating: 4.6 },
    { id: 5, name: "Marian Gabriela Lara Ordaz", title: "Ing. de Petróleo", experiencia: "18+ años", especializacion: "Ingeniería de yacimientos y caracterización dinámica.", companias: ["ESPOIL", "PRFS"], bio: "Integración multidisciplinaria para maximizar el factor de recuperación. Maneja software como Kappa, OFM y tNavigator.", rating: 4.9 },
    { id: 6, name: "Luis Horacio Cara", title: "PhD. Geólogo", experiencia: "25+ años", especializacion: "Estratigrafía, sedimentología, modelado geológico y geoquímica.", companias: ["UCV", "PDVSA", "Petrobras"], bio: "Doctor en Ciencias Geológicas, autor de artículos científicos y consultor en estratigrafía y sedimentología aplicada.", rating: 4.9 },
    { id: 7, name: "Alejandro Monier", title: "MSc. Geofísico", experiencia: "20+ años", especializacion: "Geofísica aplicada, inversión sísmica y atributos sísmicos.", companias: ["PDVSA", "CGGVeritas", "Pemex"], bio: "Consultor en sísmica e interpretación geofísica, experto en técnicas modernas de inversión sísmica.", rating: 4.8 },
    { id: 8, name: "Milton Pedraza", title: "Ing. Petrolero", experiencia: "22+ años", especializacion: "Ingeniería de perforación, cementaciones, seguridad industrial.", companias: ["Schlumberger", "Halliburton", "Pemex"], bio: "Experto en diseño de pozos, cementaciones y control de pozos, con experiencia internacional.", rating: 4.7 },
    { id: 9, name: "Álvaro Mireles", title: "MSc. Geomecánico", experiencia: "15+ años", especializacion: "Geomecánica aplicada, fracturamiento hidráulico, estabilidad de pozos.", companias: ["Pemex", "Schlumberger"], bio: "Especialista en modelado 1D y 3D, análisis de estabilidad y optimización de perforación.", rating: 4.9 },
    { id: 10, name: "Jorge Dionicio", title: "PhD. Geólogo", experiencia: "30+ años", especializacion: "Micropaleontología, bioestratigrafía y análisis de cuencas.", companias: ["UNMSM", "YPF", "Petrobras"], bio: "Investigador y profesor en micropaleontología y estratigrafía. Autor de libros y artículos internacionales.", rating: 4.8 },
    { id: 11, name: "Jorge Artemio", title: "Ing. Petrolero", experiencia: "19+ años", especializacion: "Perforación, hidráulica de fluidos, control de pozos.", companias: ["Pemex", "Grupo R", "Perforadora Latina"], bio: "Experto en perforación direccional y control de pozos en aguas profundas.", rating: 4.7 },
];

const getRandomColor = () => {
    const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-indigo-500', 'bg-pink-500', 'bg-teal-500'];
    return colors[Math.floor(Math.random() * colors.length)];
};

const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } },
} satisfies Variants;

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: "spring", stiffness: 100 },
    },
} satisfies Variants;

// ====================================================================
// 🧩 SUB-COMPONENTES 🧩
// ====================================================================

const HeroSection = () => (
    <section className="relative bg-gray-900 text-white pt-24 pb-20 md:pt-36 md:pb-32 shadow-2xl overflow-hidden">
        <div className="absolute inset-0 z-0">
            <img src="https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg?auto=compress&cs=tinysrgb&w=1280" alt="Equipo Enforcer Academy" className="w-full h-full object-cover opacity-20 saturate-50" />
            <div className="absolute inset-0 bg-gray-900/90"></div>
        </div>
        <div className="relative z-10 container mx-auto px-4 text-center">
            <motion.div initial="hidden" animate="visible" variants={containerVariants} className="max-w-4xl mx-auto">
                {/* --- CORRECCIÓN DEFINITIVA: RUTA DEL LOGO --- */}
                <motion.div variants={itemVariants} className="mb-8">
                    <img 
                        src="/horizontalicon.png" // <-- RUTA CORREGIDA
                        alt="Enforcer Academy Logo" 
                        className="w-full max-w-2xl mx-auto h-auto" // Ajustado max-w para mejor tamaño
                    />
                </motion.div>
                <motion.p variants={itemVariants} className="text-lg md:text-xl font-light leading-relaxed tracking-wide text-gray-200 max-w-3xl mx-auto">
                    Impulsa tu carrera en la Industria Petrolera. Tu futuro profesional, con respaldo internacional.
                </motion.p>
            </motion.div>
        </div>
    </section>
);

const StatsSection = () => {
    const stats = [
        { label: 'Años de Liderazgo', value: '15+', icon: '📅' },
        { label: 'Profesionales Certificados', value: '150+', icon: '🎓' },
        { label: 'Cursos de Especialidad', value: '30+', icon: '📚' },
        { label: 'Instructores con Experiencia', value: '11', icon: '👨 🏫' },
    ];
    return (
        <motion.section initial="hidden" whileInView="visible" variants={containerVariants} viewport={{ once: true, amount: 0.5 }} className={`py-12 md:py-16 shadow-inner ${PALETTE.card_bg}`}>
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
                    {stats.map((stat) => (
                        <motion.div key={stat.label} variants={itemVariants} className={`text-center p-4 sm:p-6 rounded-2xl transition-all duration-300 ${PALETTE.page_bg} ${PALETTE.border}`}>
                            <div className="text-3xl sm:text-4xl mb-2">{stat.icon}</div>
                            <div className={`text-3xl sm:text-4xl font-extrabold mb-1 ${PALETTE.accent_primary} dark:${PALETTE.accent_secondary}`}>{stat.value}</div>
                            <div className={`text-xs sm:text-base font-semibold ${PALETTE.text_secondary}`}>{stat.label}</div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </motion.section>
    );
};

const QuienesSomosContent = () => {
    const timelineEvents = [
        { title: 'Diagnóstico & Planificación', description: 'Evaluación de conocimientos y definición de objetivos profesionales a corto y largo plazo.', icon: Lightbulb },
        { title: 'Aprendizaje Inmersivo 3D', description: 'Uso de simulaciones, realidad virtual y contenido multimedia para un entendimiento profundo.', icon: Sparkles },
        { title: 'Aplicación Práctica y Labs', description: 'Ejercicios basados en casos reales de la industria con retroalimentación personalizada de expertos.', icon: Package },
        { title: 'Certificación Global', description: 'Preparación específica y obtención de credenciales internacionales (RIGPASS, IADC, etc.).', icon: Award },
        { title: 'Integración a la Red de Expertos', description: 'Acceso a la red de exalumnos y oportunidades laborales en empresas aliadas.', icon: Briefcase }
    ];
    return (
    <div className="max-w-7xl mx-auto space-y-16 py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
            <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 ${PALETTE.text_primary}`}>Nuestra Travesía hacia la <span className={PALETTE.accent_primary}>Excelencia</span></h2>
            <p className={`${PALETTE.text_secondary} text-base sm:text-lg max-w-3xl mx-auto`}>Desde nuestra fundación, hemos estado a la vanguardia de la capacitación petrolera, marcando hitos y formando líderes.</p>
        </div>
        <div className="relative">
            <div className="absolute left-4 lg:left-1/2 transform lg:-translate-x-1/2 w-1 h-full bg-gradient-to-b from-orange-500 to-amber-400 rounded-full shadow-lg"></div>
            {timelineEvents.map((event, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: index * 0.1 }} viewport={{ once: true, amount: 0.5 }} className="relative flex items-start mb-12">
                    <div className="flex-shrink-0 w-8 h-8 lg:w-16 lg:h-16 flex items-center justify-center rounded-full bg-gradient-to-br from-orange-600 to-amber-500 text-white shadow-2xl z-10 border-4 border-white dark:border-gray-800 lg:absolute lg:left-1/2 lg:transform lg:-translate-x-1/2">
                        <event.icon className="w-4 h-4 lg:w-8 lg:h-8" />
                    </div>
                    <div className="ml-8 lg:ml-0 lg:w-full">
                        <motion.div whileHover={{ scale: 1.02 }} className={`lg:w-[calc(50%-2rem)] p-6 rounded-xl shadow-2xl border-l-4 ${PALETTE.card_bg} ${PALETTE.accent_primary_border} ${index % 2 === 0 ? 'lg:mr-auto' : 'lg:ml-auto'}`}>
                            <h3 className={`text-xl sm:text-2xl font-bold mb-2 ${PALETTE.text_primary}`}>{event.title}</h3>
                            <p className={`${PALETTE.text_secondary} text-sm leading-relaxed`}>{event.description}</p>
                        </motion.div>
                    </div>
                </motion.div>
            ))}
        </div>
    </div>
    );
};

const MetodologiaContent = () => {
    const methodology = [
        { step: '01', title: 'Diagnóstico Estratégico', description: 'Evaluación profunda de competencias técnicas y definición de rutas de especialización en la industria energética.', icon: Lightbulb },
        { step: '02', title: 'Simulaciones de Campo Avanzadas', description: 'Uso de realidad virtual y simuladores de alta fidelidad para experiencia inmersiva en operaciones petroleras y energéticas.', icon: Sparkles },
        { step: '03', title: 'Proyectos Integrados de Ingeniería', description: 'Desarrollo de casos prácticos complejos, desde la conceptualización hasta la implementación, con mentoría de expertos de la industria.', icon: Package },
        { step: '04', title: 'Credenciales Internacionales', description: 'Preparación y obtención de certificaciones reconocidas globalmente en la industria de hidrocarburos y energías renovables.', icon: Award },
        { step: '05', title: 'Red de Liderazgo Energético', description: 'Acceso exclusivo a nuestra red de exalumnos y líderes, facilitando oportunidades de colaboración y empleo en empresas clave del sector.', icon: Briefcase }
    ];
    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 ${PALETTE.text_primary}`}>Nuestra Metodología de <span className={PALETTE.accent_primary}>Formación de Expertos</span></h2>
                <p className={`${PALETTE.text_secondary} text-base sm:text-lg max-w-2xl mx-auto`}>Un proceso comprobado para convertir el conocimiento teórico en habilidad práctica certificable para la industria energética.</p>
            </div>
            <motion.div initial="hidden" whileInView="visible" variants={containerVariants} viewport={{ once: true, amount: 0.1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 sm:gap-8">
                {methodology.map((item) => (
                    <motion.div key={item.step} variants={itemVariants} whileHover={{ y: -8, boxShadow: `0 15px 30px rgba(224, 90, 42, 0.3)` }} className={`flex flex-col items-center p-6 rounded-2xl shadow-xl transition-all h-full relative border-t-4 ${PALETTE.card_bg} ${PALETTE.accent_primary_border}/50`}>
                        <div className={`absolute -top-4 ${PALETTE.accent_gradient_bg} text-white rounded-full px-4 py-1 font-extrabold text-xl shadow-lg border-2 border-white dark:border-gray-800`}>{item.step}</div>
                        <div className={`text-5xl mb-4 mt-8 ${PALETTE.accent_primary}`}><item.icon className="w-12 h-12 mx-auto" /></div>
                        <h3 className={`text-lg sm:text-xl font-bold mb-2 text-center mt-auto ${PALETTE.text_primary}`}>{item.title}</h3>
                        <p className={`${PALETTE.text_secondary} text-sm text-center`}>{item.description}</p>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

const InstructoresContent: React.FC<{ onSelectInstructor: (instructor: Instructor) => void }> = ({ onSelectInstructor }) => (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
            <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 ${PALETTE.text_primary}`}>Conoce a Nuestra <span className={PALETTE.accent_primary}>Élite de Instructores</span></h2>
            <p className={`${PALETTE.text_secondary} text-base sm:text-lg max-w-2xl mx-auto`}>Expertos de calibre mundial, con décadas de experiencia probada en los yacimientos más complejos.</p>
        </div>
        <motion.div initial="hidden" whileInView="visible" variants={containerVariants} viewport={{ once: true, amount: 0.1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
            {instructorsData.map((instructor) => (
                <motion.div key={instructor.id} variants={itemVariants} whileHover={{ y: -8, boxShadow: "0 20px 45px rgba(224, 90, 42, 0.3)", zIndex: 10 }} className={`rounded-3xl shadow-xl transition-all duration-300 flex flex-col h-full border-2 border-orange-500/10 relative overflow-hidden cursor-pointer ${PALETTE.card_bg}`} onClick={() => onSelectInstructor(instructor)}>
                    <div className="relative h-36 sm:h-48 w-full">
                        <div className={`absolute inset-0 ${PALETTE.accent_gradient_bg}/95`}></div>
                        <div className="absolute bottom-[-50px] left-1/2 transform -translate-x-1/2">
                            <div className={`w-24 h-24 ${getRandomColor()} text-white rounded-full flex items-center justify-center text-2xl font-extrabold border-4 border-white dark:border-gray-800 shadow-2xl`}>{instructor.name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase()}</div>
                        </div>
                        <span className="absolute top-3 right-3 bg-gray-900/80 text-white px-3 py-1 text-xs font-bold rounded-full shadow-md flex items-center gap-1"><Clock className="w-3 h-3" /> {instructor.experiencia.split(' ')[0]}</span>
                        <span className="absolute top-3 left-3 bg-gray-900/80 text-white px-3 py-1 text-xs font-bold rounded-full shadow-md flex items-center gap-1"><Star className="w-3 h-3 text-yellow-400" fill="currentColor" /> {instructor.rating?.toFixed(1) || 'N/A'}</span>
                    </div>
                    <div className="p-6 pt-16 flex flex-col justify-between flex-grow text-center">
                        <h3 className={`text-xl sm:text-2xl font-extrabold mb-1 leading-tight ${PALETTE.text_primary}`}>{instructor.name}</h3>
                        <p className={`${PALETTE.accent_primary} font-semibold mb-3 text-sm sm:text-base italic`}>{instructor.title}</p>
                        <p className={`text-xs sm:text-sm leading-relaxed mb-4 line-clamp-3 ${PALETTE.text_secondary}`}>{instructor.bio}</p>
                        <div className={`pt-4 border-t mt-auto text-left ${PALETTE.border}`}>
                            <div className="text-xs sm:text-sm">
                                <span className={`${PALETTE.text_secondary} flex items-center gap-2 font-medium`}>
                                    <Trophy className={`w-4 h-4 ${PALETTE.accent_primary} flex-shrink-0`} /> Especialización: <strong className={`ml-1 ${PALETTE.text_primary} line-clamp-1`}>{instructor.especializacion.split(',')[0]}</strong>
                                </span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            ))}
        </motion.div>
    </div>
);

const InstructorDetailModal: React.FC<{ instructor: Instructor | null; onClose: () => void }> = ({ instructor, onClose }) => (
    <AnimatePresence>
        {instructor && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
                <motion.div initial={{ scale: 0.9, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 50 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-8 ${PALETTE.card_bg}`} onClick={(e) => e.stopPropagation()}>
                    <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"><X /></button>
                    <div className="flex flex-col sm:flex-row items-center gap-8 mb-6">
                        <div className={`w-32 h-32 ${getRandomColor()} text-white rounded-full flex-shrink-0 flex items-center justify-center text-4xl font-extrabold border-4 border-white dark:border-gray-900 shadow-2xl`}>{instructor.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}</div>
                        <div>
                            <h2 className={`text-3xl font-extrabold ${PALETTE.text_primary}`}>{instructor.name}</h2>
                            <p className={`text-xl font-semibold mt-1 ${PALETTE.accent_primary}`}>{instructor.title}</p>
                            <div className="flex items-center gap-4 mt-3 text-sm">
                                <span className={`flex items-center gap-2 font-medium ${PALETTE.text_secondary}`}><Clock className="w-4 h-4" />{instructor.experiencia}</span>
                                <span className={`flex items-center gap-2 font-medium ${PALETTE.text_secondary}`}><Star className="w-4 h-4 text-yellow-400" fill="currentColor" />Rating: {instructor.rating}</span>
                            </div>
                        </div>
                    </div>
                    <div className={`border-t pt-6 ${PALETTE.border}`}>
                        <h3 className={`text-lg font-bold mb-2 ${PALETTE.text_primary}`}>Biografía Profesional</h3>
                        <p className={`${PALETTE.text_secondary} mb-6`}>{instructor.bio}</p>
                        <h3 className={`text-lg font-bold mb-2 ${PALETTE.text_primary}`}>Áreas de Especialización</h3>
                        <p className={`${PALETTE.text_secondary} mb-6`}>{instructor.especializacion}</p>
                        <h3 className={`text-lg font-bold mb-2 ${PALETTE.text_primary}`}>Experiencia en Compañías Clave</h3>
                        <div className="flex flex-wrap gap-2 mb-8">
                            {instructor.companias.map(c => <span key={c} className={`px-3 py-1 text-sm rounded-full bg-gray-100 dark:bg-gray-900 ${PALETTE.border} ${PALETTE.text_secondary}`}>{c}</span>)}
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
);

// ====================================================================
// 🚀 COMPONENTE PRINCIPAL ENSAMBLADO 🚀
// ====================================================================
const AboutUsPage: React.FC<AboutUsPageProps> = () => {
    const [activeTab, setActiveTab] = useState('quienes-somos');
    const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);

    const tabs = [
        { id: 'quienes-somos', label: 'Nuestra Historia', icon: BookOpen },
        { id: 'metodologia', label: 'Metodología', icon: Layers },
        { id: 'instructores', label: 'Equipo de Expertos', icon: Users }
    ];

    return (
        <div className={`min-h-screen transition-colors duration-500 ${PALETTE.page_bg}`}>
            <HeroSection />
            <StatsSection />

            <section id="content" className="py-12 md:py-16">
                <div className="container mx-auto px-4">
                    <div className="flex justify-center mb-10 md:mb-12">
                        <div className={`flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 rounded-xl p-2 shadow-2xl ${PALETTE.card_bg} ${PALETTE.border}`}>
                            {tabs.map((tab) => (
                                <motion.button key={tab.id} onClick={() => setActiveTab(tab.id)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} className="relative flex items-center space-x-3 px-6 sm:px-8 py-3 rounded-lg font-bold text-sm sm:text-lg transition-colors w-full justify-center">
                                    {activeTab === tab.id && <motion.div layoutId="active-tab-indicator" className={`absolute inset-0 rounded-lg shadow-lg shadow-orange-500/40 ${PALETTE.accent_gradient_bg}`} />}
                                    <tab.icon className={`w-6 h-6 z-10 ${activeTab === tab.id ? 'text-white' : PALETTE.text_secondary}`} />
                                    <span className={`z-10 ${activeTab === tab.id ? 'text-white' : PALETTE.text_primary}`}>{tab.label}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div key={activeTab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
                            {activeTab === 'quienes-somos' && <QuienesSomosContent />}
                            {activeTab === 'metodologia' && <MetodologiaContent />}
                            {activeTab === 'instructores' && <InstructoresContent onSelectInstructor={setSelectedInstructor} />}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </section>
            
            <InstructorDetailModal instructor={selectedInstructor} onClose={() => setSelectedInstructor(null)} />
        </div>
    );
};

export default AboutUsPage;