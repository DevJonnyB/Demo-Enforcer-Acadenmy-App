// ENFORCER ACADEMY - /pages/PartnershipsPage.tsx
// VERSIÓN FINAL CORREGIDA: Fondo de tarjetas y categorías con color más oscuro y efecto blur.

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Building2, Globe, GraduationCap, Handshake, Check, ArrowRight, X, Zap,
    type LucideIcon
} from 'lucide-react';

// ====================================================================
// 🎨 PALETA DE DISEÑO DEFINITIVA (Con fondos y blur corregidos) 🎨
// ====================================================================
const PALETTE = {
    // Acentos (Naranja es el principal, Oro/Amarillo para un detalle premium)
    accent_primary: "text-[#E05A2A]",
    accent_primary_bg: "bg-[#E05A2A]",
    accent_primary_border: "border-[#E05A2A]",
    accent_primary_hover_border: "hover:border-[#E05A2A]",
    accent_primary_shadow: "shadow-[#E05A2A]/30",
    accent_secondary: "text-amber-400",
    accent_secondary_bg_light: "bg-amber-400/20",
    
    // --- FONDOS PRINCIPALES Y DE TARJETAS (CORREGIDO) ---
    page_bg: "bg-gray-50 dark:bg-[#111827]",      // El fondo azul petróleo oscuro (el lienzo)
    // Fondo más oscuro para tarjetas y panel de categorías (con blur)
    card_bg: "bg-white/90 dark:bg-[#0C131D]/80 dark:backdrop-blur-md", // Mismo para botones de categorías
    card_bg_alt: "bg-gray-100 dark:bg-[#111827]",  // Fondo para elementos internos como los stats
    card_bg_glass: "bg-white/80 dark:bg-[#1f2937]/50 dark:backdrop-blur-xl", // Para paneles/modales
    
    // Textos y Bordes
    text_primary: "text-dark-900 dark:text-white",
    text_secondary: "text-gray-600 dark:text-gray-400",
    text_on_accent: "text-white",
    border: "border-gray-200 dark:border-gray-700",
    
    // Secciones Específicas
    hero_bg: "bg-gradient-to-r from-[#111827] to-dark-800",
    cta_bg: "bg-[#111827]",
};

// ====================================================================
// 🔧 TIPOS, DATOS Y HELPERS
// ====================================================================
interface Partnership {
    id: number; name: string; logo: string; category: string; type: string;
    description: string; benefits: string[]; students: number; courses: number; since: string;
}
interface PartnershipsPageProps {
    onNavigate?: (section: string) => void; // Hacemos onNavigate opcional
}

const CATEGORY_ICONS: { [key: string]: LucideIcon } = {
    todos: Globe, petrolera: Building2, academica: GraduationCap, servicios: Handshake, tecnologia: Zap
};

const partnershipsData: Partnership[] = [
    { id: 1, name: 'PEMEX', logo: '🛢️', category: 'petrolera', type: 'Empresa Estatal', description: 'Convenio de capacitación especializada para personal técnico y operativo.', benefits: ['Certificaciones oficiales', 'Programas personalizados', 'Descuentos corporativos'], students: 1500, courses: 20, since: '2010' },
    { id: 2, name: 'Shell México', logo: '🐚', category: 'petrolera', type: 'Petrolera Internacional', description: 'Alianza estratégica para programas de seguridad industrial offshore de acuerdo a estándares globales.', benefits: ['Estándares internacionales', 'Certificación RIGPASS', 'Intercambio técnico'], students: 1200, courses: 15, since: '2012' },
    { id: 3, name: 'UNAM', logo: '🎓', category: 'academica', type: 'Institución Académica', description: 'Colaboración en investigación y desarrollo de contenidos especializados en Geología y Petrofísica.', benefits: ['Validación académica', 'Investigación conjunta', 'Intercambio estudiantil'], students: 800, courses: 12, since: '2015' },
    { id: 4, name: 'Halliburton', logo: '🔧', category: 'servicios', type: 'Servicios Petroleros', description: 'Convenio para capacitación en tecnologías de perforación avanzada y simulación de pozos.', benefits: ['Tecnología de punta', 'Simuladores especializados', 'Certificación técnica'], students: 600, courses: 8, since: '2014' },
    { id: 5, name: 'IPN', logo: '🏛️', category: 'academica', type: 'Institución Educativa', description: 'Alianza para programas de posgrado en ingeniería petrolera y desarrollo de talentos.', benefits: ['Doble titulación', 'Becas estudiantiles', 'Proyectos de investigación'], students: 500, courses: 10, since: '2016' },
    { id: 6, name: 'Schlumberger', logo: '⚡', category: 'tecnologia', type: 'Tecnología Petrolera', description: 'Convenio para capacitación en tecnologías de caracterización de yacimientos y software especializado.', benefits: ['Software especializado', 'Casos reales', 'Certificación internacional'], students: 400, courses: 6, since: '2013' }
];

const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const itemVariants = { 
    hidden: { opacity: 0, y: 20 }, 
    visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100 } } 
};

// ====================================================================
// 🧩 SUB-COMPONENTES 🧩
// ====================================================================

const HeroSection = () => (
    <section className={`relative text-white py-24 md:py-36 shadow-2xl ${PALETTE.hero_bg}`}>
        <div className="absolute inset-0">
            <img src="https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" alt="Equipo de profesionales en una reunión" className="w-full h-full object-cover opacity-10" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#111827]/80 to-dark-800/60" />
        </div>
        <div className="relative z-10 container mx-auto px-4">
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8 }} className="text-center max-w-4xl mx-auto">
                <span className={`inline-block px-5 py-2 ${PALETTE.accent_secondary_bg_light} ${PALETTE.accent_secondary} rounded-full text-base font-bold mb-4 uppercase tracking-widest`}>Nuestra Red Global</span>
                <h1 className="text-5xl lg:text-7xl font-extrabold mb-6 leading-tight">Alianzas <span className={`block ${PALETTE.accent_primary}`}>Estratégicas</span></h1>
                <p className="text-xl text-gray-300 font-light mb-8">Colaboramos con empresas e instituciones líderes del sector para ofrecer programas inigualables.</p>
            </motion.div>
        </div>
    </section>
);

const PartnershipCard: React.FC<{ partnership: Partnership, onSelect: () => void }> = ({ partnership, onSelect }) => (
    <motion.div variants={itemVariants} whileHover={{ scale: 1.03, y: -5, boxShadow: "0 15px 30px rgba(0,0,0,0.15)" }} className={`${PALETTE.card_bg} rounded-2xl p-6 shadow-xl border-t-8 border-transparent ${PALETTE.accent_primary_hover_border} transition-all duration-300 cursor-pointer flex flex-col`} onClick={onSelect}>
        <div className="flex items-center space-x-4 mb-4">
            <div className="text-4xl">{partnership.logo}</div>
            <div>
                <h3 className={`text-2xl font-extrabold ${PALETTE.text_primary}`}>{partnership.name}</h3>
                <p className={`${PALETTE.accent_primary} font-semibold text-sm`}>{partnership.type}</p>
            </div>
        </div>
        <p className={`${PALETTE.text_secondary} mb-6 flex-grow`}>{partnership.description}</p>
        <div className={`grid grid-cols-3 gap-3 text-center border-y py-3 mb-6 ${PALETTE.border}`}>
            {[{ label: "Estudiantes", value: partnership.students.toLocaleString() }, { label: "Cursos", value: partnership.courses }, { label: "Desde", value: partnership.since }].map(stat => (
                <div key={stat.label} className={`p-3 rounded-lg ${PALETTE.card_bg_alt}`}>
                    <div className={`text-xl font-extrabold ${PALETTE.accent_primary}`}>{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                </div>
            ))}
        </div>
        <div className={`w-full py-3 ${PALETTE.accent_primary_bg} ${PALETTE.text_on_accent} rounded-xl font-bold transition-all shadow-md ${PALETTE.accent_primary_shadow} text-center`}>Ver Detalles <ArrowRight className="w-4 h-4 inline ml-2" /></div>
    </motion.div>
);

const DetailsPanel: React.FC<{ partnership: Partnership | null; isOpen: boolean; onClose: () => void; onContact: () => void; }> = ({ partnership, isOpen, onClose, onContact }) => (
    <AnimatePresence>
        {isOpen && partnership && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-end" onClick={onClose}>
                <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className={`w-full max-w-md h-full shadow-2xl flex flex-col ${PALETTE.card_bg_glass}`} onClick={(e) => e.stopPropagation()}>
                    <div className="p-6 flex-grow overflow-y-auto">
                        <div className={`flex items-center justify-between mb-6 pb-4 border-b ${PALETTE.border}`}>
                            <h3 className={`text-2xl font-bold ${PALETTE.accent_primary}`}>Detalles del Convenio</h3>
                            <button onClick={onClose} className={`p-2 hover:bg-gray-100 dark:hover:${PALETTE.card_bg_alt} rounded-full ${PALETTE.text_primary}`} aria-label="Cerrar panel"><X className="w-6 h-6" /></button>
                        </div>
                        <div className="space-y-6">
                            <div className={`text-center p-4 rounded-xl ${PALETTE.card_bg_alt}`}>
                                <div className="text-5xl mb-2">{partnership.logo}</div>
                                <h4 className={`text-xl font-extrabold ${PALETTE.text_primary}`}>{partnership.name}</h4>
                                <p className={`${PALETTE.accent_primary} font-medium`}>{partnership.type}</p>
                            </div>
                            <div>
                                <h5 className={`font-bold text-lg mb-2 ${PALETTE.text_primary}`}>Descripción</h5>
                                <p className={`${PALETTE.text_secondary}`}>{partnership.description}</p>
                            </div>
                            <div>
                                <h5 className={`font-bold text-lg mb-2 ${PALETTE.text_primary}`}>Beneficios Clave</h5>
                                <ul className="space-y-2">{partnership.benefits.map((benefit, idx) => (<li key={idx} className="flex items-start space-x-2 text-sm"><Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" /><span className={`${PALETTE.text_secondary}`}>{benefit}</span></li>))}</ul>
                            </div>
                            <div className={`grid grid-cols-3 gap-3 text-center border-t pt-4 ${PALETTE.border}`}>
                                <div className={`p-3 rounded-lg ${PALETTE.card_bg_alt}`}><div className={`text-xl font-extrabold ${PALETTE.accent_primary}`}>{partnership.students.toLocaleString()}</div><div className="text-xs text-gray-500">Estudiantes</div></div>
                                <div className={`p-3 rounded-lg ${PALETTE.card_bg_alt}`}><div className={`text-xl font-extrabold ${PALETTE.accent_primary}`}>{partnership.courses}</div><div className="text-xs text-gray-500">Cursos</div></div>
                                <div className={`p-3 rounded-lg ${PALETTE.card_bg_alt}`}><div className={`text-xl font-extrabold ${PALETTE.accent_primary}`}>{partnership.since}</div><div className="text-xs text-gray-500">Desde</div></div>
                            </div>
                        </div>
                    </div>
                    <div className={`p-6 border-t ${PALETTE.border}`}>
                        <motion.button onClick={onContact} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={`w-full py-3 ${PALETTE.accent_primary_bg} ${PALETTE.text_on_accent} rounded-xl font-bold hover:bg-opacity-90 transition-colors shadow-lg ${PALETTE.accent_primary_shadow}`}>Solicitar Contacto</motion.button>
                    </div>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
);

const ContactFormModal: React.FC<{ isOpen: boolean; onClose: () => void; partnershipName: string; }> = ({ isOpen, onClose, partnershipName }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsSubmitting(false);
        setIsSubmitted(true);
    };

    const handleClose = () => {
        onClose();
        setTimeout(() => { setIsSubmitted(false); }, 300);
    };
    
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4" onClick={handleClose}>
                    <motion.div initial={{ scale: 0.8, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, y: 50 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} onClick={(e) => e.stopPropagation()} className={`w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden ${PALETTE.card_bg}`}>
                        <AnimatePresence mode="wait">
                            {isSubmitted ? (
                                <motion.div key="success" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-8 text-center">
                                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4"><Check className="w-8 h-8 text-green-500" /></div>
                                    <h3 className={`text-2xl font-bold ${PALETTE.text_primary} mb-2`}>¡Solicitud Enviada!</h3>
                                    <p className={`${PALETTE.text_secondary} mb-6`}>Gracias por tu interés en nuestro convenio con <span className={`font-bold ${PALETTE.text_primary}`}>{partnershipName}</span>. Un especialista se pondrá en contacto contigo a la brevedad.</p>
                                    <button onClick={handleClose} className={`w-full py-3 ${PALETTE.accent_primary_bg} ${PALETTE.text_on_accent} rounded-lg font-bold`}>Cerrar</button>
                                </motion.div>
                            ) : (
                                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-8">
                                    <h3 className={`text-2xl font-bold ${PALETTE.text_primary} mb-2`}>Solicitar Información</h3>
                                    <p className={`${PALETTE.text_secondary} mb-6`}>Interesado en el convenio con: <span className={`font-bold ${PALETTE.accent_primary}`}>{partnershipName}</span></p>
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div><label htmlFor="name" className={`text-sm font-medium ${PALETTE.text_secondary}`}>Nombre Completo</label><input id="name" type="text" required className={`mt-1 w-full p-3 rounded-lg bg-gray-100 dark:bg-dark-900 ${PALETTE.text_primary} focus:ring-2 focus:ring-[#E05A2A] outline-none ${PALETTE.border}`} /></div>
                                        <div><label htmlFor="email" className={`text-sm font-medium ${PALETTE.text_secondary}`}>Email Corporativo</label><input id="email" type="email" required className={`mt-1 w-full p-3 rounded-lg bg-gray-100 dark:bg-dark-900 ${PALETTE.text_primary} focus:ring-2 focus:ring-[#E05A2A] outline-none ${PALETTE.border}`} /></div>
                                        <div><label htmlFor="message" className={`text-sm font-medium ${PALETTE.text_secondary}`}>Mensaje (Opcional)</label><textarea id="message" rows={3} className={`mt-1 w-full p-3 rounded-lg bg-gray-100 dark:bg-dark-900 ${PALETTE.text_primary} focus:ring-2 focus:ring-[#E05A2A] outline-none ${PALETTE.border}`} /></div>
                                        <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={`w-full py-3 ${PALETTE.accent_primary_bg} ${PALETTE.text_on_accent} rounded-lg font-bold transition-all disabled:opacity-50`}>
                                            {isSubmitting ? <span className="flex items-center justify-center"><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>Enviando...</span> : 'Enviar Solicitud'}
                                        </motion.button>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

// ====================================================================
// 🚀 COMPONENTE PRINCIPAL ENSAMBLADO 🚀
// ====================================================================
const PartnershipsPage: React.FC<PartnershipsPageProps> = ({ onNavigate: _ }) => {
    const [activeCategory, setActiveCategory] = useState('todos');
    const [selectedPartnership, setSelectedPartnership] = useState<Partnership | null>(null);
    const [showPartnershipPanel, setShowPartnershipPanel] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);

    const filteredPartnerships = activeCategory === 'todos'
        ? partnershipsData
        : partnershipsData.filter(p => p.category === activeCategory);

    const handleOpenPanel = (partnership: Partnership) => {
        setSelectedPartnership(partnership);
        setShowPartnershipPanel(true);
    };

    const handleContactRequest = () => {
        setShowPartnershipPanel(false);
        setTimeout(() => setShowContactModal(true), 150);
    };
    
    return (
        <div className={`min-h-screen transition-colors duration-500 ${PALETTE.page_bg}`}>
            <HeroSection />

            <section className={`py-20 ${PALETTE.page_bg}`}>
                <div className="container mx-auto px-4">
                    <motion.div initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="text-center mb-12">
                        <h2 className={`text-4xl font-extrabold ${PALETTE.text_primary} mb-4`}>Nuestros Socios</h2>
                        <p className={`text-xl ${PALETTE.text_secondary}`}>Organizaciones e instituciones que elevan el estándar con nosotros.</p>
                    </motion.div>
                    
                    <div className="flex justify-center mb-12">
                        <div className={`flex flex-wrap justify-center gap-2 rounded-xl p-2 shadow-inner ${PALETTE.card_bg}`}>
                            {Object.entries(CATEGORY_ICONS).map(([id, Icon]) => (
                                <motion.button key={id} onClick={() => setActiveCategory(id)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="relative flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors text-sm uppercase">
                                    {activeCategory === id && <motion.div layoutId="active-category-indicator" className={`absolute inset-0 shadow-md rounded-lg ${PALETTE.accent_primary_bg}`} />}
                                    <Icon className={`w-5 h-5 z-10 transition-colors ${activeCategory === id ? 'text-white' : PALETTE.text_secondary}`} />
                                    <span className={`z-10 transition-colors ${activeCategory === id ? 'text-white' : PALETTE.text_primary}`}>{id === 'todos' ? 'Todos' : id}</span>
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div key={activeCategory} initial="hidden" animate="visible" exit={{ opacity: 0 }} variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredPartnerships.length > 0 ? (
                                filteredPartnerships.map((partnership) => (
                                    <PartnershipCard key={partnership.id} partnership={partnership} onSelect={() => handleOpenPanel(partnership)} />
                                ))
                            ) : (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="md:col-span-2 lg:col-span-3 text-center py-12">
                                    <p className={`${PALETTE.text_secondary}`}>No se encontraron convenios en esta categoría.</p>
                                </motion.div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </section>

            <section className={`py-20 ${PALETTE.cta_bg}`}>
                <div className="container mx-auto px-4 text-center">
                    <motion.div initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="max-w-3xl mx-auto">
                        <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-6">¿Interesado en Establecer un Convenio?</h2>
                        <p className="text-lg text-gray-300 mb-8">Únete a las empresas líderes que han transformado su capacitación y el futuro de sus equipos con nuestros programas.</p>
                        <motion.button onClick={() => { setSelectedPartnership(null); setShowContactModal(true); }} whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }} whileTap={{ scale: 0.95 }} className={`px-8 py-4 ${PALETTE.accent_primary_bg} ${PALETTE.text_on_accent} rounded-xl font-bold hover:bg-opacity-90 transition-all text-lg shadow-lg ${PALETTE.accent_primary_shadow}`}>
                            Solicitar Información
                        </motion.button>
                    </motion.div>
                </div>
            </section>
            
            <DetailsPanel 
                isOpen={showPartnershipPanel}
                partnership={selectedPartnership} 
                onClose={() => setShowPartnershipPanel(false)}
                onContact={handleContactRequest} 
            />
            
            <ContactFormModal 
                isOpen={showContactModal} 
                onClose={() => setShowContactModal(false)}
                partnershipName={selectedPartnership?.name || 'un convenio general'}
            />
        </div>
    );
};

export default PartnershipsPage;