// ENFORCER ACADEMY - /pages/B2BServicesPage.tsx
// VERSIÓN FINAL Y COMPLETA: Contenido restaurado, diseño dual y estructura profesional.

import React, { useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import toast from 'react-hot-toast';
import {
    BuildingOfficeIcon, CogIcon, CheckIcon, PhoneIcon, EnvelopeIcon, MapPinIcon,
    ArrowRightIcon, BookOpenIcon, BriefcaseIcon, HandRaisedIcon, AcademicCapIcon, CalendarDaysIcon,
} from '@heroicons/react/24/outline';

// ====================================================================
// 🎨 PALETA DE COLORES DUAL (LA BASE DEL DISEÑO) 🎨
// ====================================================================
const PALETTE = {
    accent: "text-orange-600 dark:text-orange-400",
    accent_bg: "bg-orange-600 hover:bg-orange-500",
    accent_gradient: "bg-gradient-to-r from-orange-500 to-amber-500",
    secondary_button_bg: "bg-slate-200 hover:bg-slate-300 dark:bg-slate-700/50 dark:hover:bg-slate-700/80",
    secondary_button_border: "dark:border dark:border-slate-600",
    page_bg: "bg-slate-100 dark:bg-[#0A0E14]",
    card_bg: "bg-white dark:bg-slate-800/40",
    border: "border-slate-200 dark:border-slate-700",
    border_hover: "hover:border-orange-500/50 dark:hover:border-orange-400/50",
    input_bg: "bg-slate-200/60 dark:bg-slate-900/50",
    text_primary: "text-slate-900 dark:text-slate-50",
    text_secondary: "text-slate-600 dark:text-slate-400",
};

// ====================================================================
// 🔧 TIPOS, DATOS Y ANIMACIONES (ACTUALIZADO)
// ====================================================================
type IconType = React.FC<React.ComponentProps<'svg'>>;
type Service = { id: string; title: string; description: string; features: string[]; price: string; icon: IconType; };
type Client = { name: string; logo: string; sector: string; };
type Stat = { label: string; value: string; icon: IconType; };

const statsData: Stat[] = [
    { label: 'Empresas Capacitadas', value: '50+', icon: BuildingOfficeIcon },
    { label: 'Profesionales Certificados', value: '200+', icon: AcademicCapIcon },
    { label: 'Proyectos Exitosos', value: '20+', icon: CogIcon },
    { label: 'Años de Experiencia', value: '15+', icon: CalendarDaysIcon }
];
const servicesData: Service[] = [
    { id: 'institucional', title: 'Capacitación Institucional', description: 'Programas de capacitación para entidades gubernamentales y grandes corporaciones.', features: ['Diseño curricular a medida', 'Instructores certificados', 'Plataforma LMS dedicada', 'Certificaciones y avales oficiales'], price: 'Precio Personalizado', icon: AcademicCapIcon },
    { id: 'educativa', title: 'Capacitación Educativa', description: 'Formación especializada y técnica dirigida a instituciones académicas y estudiantes.', features: ['Cursos de especialización técnica', 'Acceso a simuladores virtuales', 'Bolsa de trabajo para egresados', 'Material didáctico exclusivo'], price: 'Precio por Alumno', icon: BookOpenIcon },
    { id: 'consultoria', title: 'Consultorías y Asesoría', description: 'Servicios de asesoría estratégica para optimizar la gestión y el rendimiento operativo.', features: ['Análisis y optimización de procesos', 'Implementación de Normas ISO', 'Planes de seguridad y gestión de riesgos'], price: 'Cotización por Proyecto', icon: BriefcaseIcon },
    { id: 'talleres', title: 'Talleres Intensivos', description: 'Sesiones prácticas enfocadas en habilidades específicas y certificación rápida.', features: ['Talleres técnicos de corta duración', 'Simulaciones prácticas in-situ', 'Formato presencial o virtual', 'Emisión de constancias inmediatas'], price: 'Modalidad Híbrida Disponible', icon: HandRaisedIcon }
];
const clientsData: Client[] = [
    { name: 'PEMEX', logo: '🛢️', sector: 'Petrolera Estatal' }, { name: 'Shell México', logo: '🐚', sector: 'Internacional' }, { name: 'Halliburton', logo: '🔧', sector: 'Servicios' }, { name: 'Schlumberger', logo: '⚡', sector: 'Tecnología' }, { name: 'Baker Hughes', logo: '🏭', sector: 'Equipos' }, { name: 'Weatherford', logo: '🌊', sector: 'Servicios' }
];

const motionVariants = {
    container: {
        hidden: {},
        show: { transition: { staggerChildren: 0.1 } },
    } satisfies Variants,
    item: {
        hidden: { y: 50, opacity: 0 },
        show: {
            y: 0,
            opacity: 1,
            transition: { type: 'spring', stiffness: 100 },
        },
    } satisfies Variants,
} as const;

// ====================================================================
// 🧩 SECCIONES COMPONENTIZADAS 🧩
// ====================================================================

const HeroSection = () => (
    <section className="relative overflow-hidden">
        <div className="absolute inset-0">
            <img src="https://images.pexels.com/photos/1550623/pexels-photo-1550623.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" alt="Infraestructura industrial moderna" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[#0A0E14]/70" />
            <div className="absolute inset-0 backdrop-blur-sm" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-48 text-center">
            <motion.div initial="hidden" animate="show" variants={motionVariants.container} className="mx-auto max-w-4xl">
                <motion.div variants={motionVariants.item} className="mb-4 inline-block rounded-full bg-orange-500/20 text-orange-400 px-4 py-1.5 text-sm font-semibold border border-orange-500/30">
                    Certificaciones Avaladas STPS & CONOCER
                </motion.div>
                <motion.h1 variants={motionVariants.item} className="text-4xl font-extrabold tracking-tight text-slate-50 sm:text-5xl lg:text-7xl">
                    Impulsa tu Empresa con <span className="text-orange-400">Soluciones Especializadas</span>
                </motion.h1>
                <motion.p variants={motionVariants.item} className="mx-auto mt-6 max-w-3xl text-lg text-slate-300 lg:text-xl">
                    Capacitación corporativa, consultoría técnica y alianzas estratégicas para el sector petrolero mexicano.
                </motion.p>
                <motion.div variants={motionVariants.item} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                    <motion.a href="#services" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`w-full sm:w-auto px-8 py-3 text-lg font-bold text-white shadow-lg shadow-orange-500/30 transition-all rounded-lg ${PALETTE.accent_gradient}`}>
                        Explorar Servicios
                    </motion.a>
                    <motion.a href="#contact" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`w-full sm:w-auto px-8 py-3 text-lg font-bold rounded-lg transition-all dark:backdrop-blur-sm ${PALETTE.text_primary} ${PALETTE.secondary_button_bg} ${PALETTE.secondary_button_border}`}>
                        Solicitar Cotización
                    </motion.a>
                </motion.div>
            </motion.div>
        </div>
    </section>
);

const StatsSection = () => (
    <section className={`${PALETTE.page_bg} py-20 sm:py-24`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={motionVariants.container} className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
                {statsData.map((stat) => (
                    <motion.div key={stat.label} variants={motionVariants.item}>
                        <div className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-orange-600/10`}><stat.icon className={`h-8 w-8 ${PALETTE.accent}`} /></div>
                        <div className={`text-4xl font-extrabold ${PALETTE.text_primary}`}>{stat.value}</div>
                        <div className={`mt-1 text-base ${PALETTE.text_secondary}`}>{stat.label}</div>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    </section>
);

const ServicesSection = () => (
    <section id="services" className={`${PALETTE.page_bg} pt-10 pb-20 sm:pt-16 sm:pb-24`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12 lg:mb-16">
                <h2 className={`text-3xl font-bold tracking-tight ${PALETTE.text_primary} sm:text-4xl lg:text-5xl`}>Nuestros Servicios Corporativos</h2>
                <p className={`mx-auto mt-4 max-w-2xl text-lg ${PALETTE.text_secondary}`}>Soluciones integrales diseñadas para empresas líderes del sector.</p>
            </motion.div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
                {servicesData.map((service, index) => (
                    <motion.div key={service.id} initial={{ y: 50, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} transition={{ delay: index * 0.1 }} className={`group relative flex h-full flex-col rounded-2xl p-8 overflow-hidden shadow-2xl transition-all duration-300 dark:backdrop-blur-lg ${PALETTE.card_bg} ${PALETTE.border} ${PALETTE.border_hover}`}>
                        <div className={`absolute -inset-px rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100 bg-gradient-radial from-orange-500/20 dark:from-orange-400/30 to-transparent`} aria-hidden="true" />
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="flex items-start mb-6"><div className={`mr-4 flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-orange-600/10`}><service.icon className={`h-8 w-8 ${PALETTE.accent}`} /></div><div><h3 className={`text-2xl font-extrabold ${PALETTE.text_primary}`}>{service.title}</h3><p className={`${PALETTE.accent} text-lg font-semibold`}>{service.price}</p></div></div>
                            <p className={`mb-6 border-b pb-4 ${PALETTE.text_secondary} ${PALETTE.border}`}>{service.description}</p>
                            <p className={`mb-3 text-sm font-bold ${PALETTE.text_primary}`}>Beneficios Clave:</p>
                            <ul className="space-y-3 mb-8 flex-grow">{service.features.map((feature) => (<li key={feature} className="flex items-start space-x-3"><CheckIcon className={`h-5 w-5 flex-shrink-0 ${PALETTE.accent} mt-0.5`} /><span className={`${PALETTE.text_primary} text-base`}>{feature}</span></li>))}</ul>
                            <motion.a href="#contact" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={`mt-auto block w-full text-center font-bold py-3 px-4 rounded-lg transition-colors ${PALETTE.accent_bg} text-white`}>Solicitar Información <ArrowRightIcon className="inline h-4 w-4 ml-1" /></motion.a>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    </section>
);

const ClientsSection = () => (
    <section className={`${PALETTE.page_bg} py-20 sm:py-24`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12 lg:mb-16">
                <h2 className={`text-3xl font-bold tracking-tight ${PALETTE.text_primary} sm:text-4xl`}>Empresas que Confían en Nosotros 🤝</h2>
                <p className={`mx-auto mt-4 max-w-2xl text-lg ${PALETTE.text_secondary}`}>Líderes de la industria que han transformado sus equipos con nuestras soluciones.</p>
            </motion.div>
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={motionVariants.container} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 sm:gap-6">
                {clientsData.map((client) => (
                    <motion.div key={client.name} variants={motionVariants.item} whileHover={{ scale: 1.1, y: -5 }} className={`cursor-pointer rounded-2xl p-6 text-center shadow-lg transition-all dark:backdrop-blur-lg ${PALETTE.card_bg} ${PALETTE.border} ${PALETTE.border_hover}`}>
                        <div className="text-4xl mb-3">{client.logo}</div><h4 className={`text-base font-bold ${PALETTE.text_primary} truncate`}>{client.name}</h4><p className={`text-xs ${PALETTE.text_secondary}`}>{client.sector}</p>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    </section>
);

const ContactSection = () => {
    const [formData, setFormData] = useState({ company: '', name: '', email: '', phone: '', employees: '', service: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            toast.success("¡Solicitud enviada! Te contactaremos pronto.");
            setIsSubmitted(true);
        } catch (error) {
            console.error('Error submitting B2B contact form:', error);
            toast.error("Hubo un error al enviar el formulario.");
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <section id="contact" className={`${PALETTE.page_bg} py-20 sm:py-24`}>
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-2xl text-center px-4">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900"><CheckIcon className="h-8 w-8 text-green-500" /></div>
                    <h2 className={`mt-6 text-3xl font-bold ${PALETTE.text_primary}`}>¡Solicitud Enviada Exitosamente!</h2>
                    <p className={`mt-4 text-lg ${PALETTE.text_secondary}`}>Gracias por tu interés. Nuestro equipo de especialistas analizará tus requerimientos y se pondrá en contacto contigo en las próximas 24 horas.</p>
                </motion.div>
            </section>
        );
    }
    
    return (
        <section id="contact" className={`${PALETTE.page_bg} py-20 sm:py-24`}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-12">
                    <motion.div initial={{ x: -50, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.3 }}>
                        <h2 className={`text-4xl font-bold tracking-tight ${PALETTE.text_primary} sm:text-5xl`}>¿Listo para Transformar tu Empresa? 🚀</h2>
                        <p className={`mt-4 text-lg ${PALETTE.text_secondary}`}>Contáctanos para una consulta gratuita y descubre cómo podemos ayudar a tu empresa a alcanzar la excelencia operacional.</p>
                        <div className="mt-12 space-y-8">
                            {[ { icon: PhoneIcon, label: "Teléfono", value: "+52 999 512 8062" }, { icon: EnvelopeIcon, label: "Email", value: "admin@enforcerg.com.mx" }, { icon: MapPinIcon, label: "Oficinas", value: "Villahermosa, Tabasco" } ].map(item => (
                                <div key={item.label} className="flex items-start gap-4"><div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-orange-600/10`}><item.icon className={`h-6 w-6 ${PALETTE.accent}`} /></div><div><h3 className={`text-lg font-semibold ${PALETTE.text_primary}`}>{item.label}</h3><p className={`${PALETTE.text_secondary}`}>{item.value}</p></div></div>
                            ))}
                        </div>
                    </motion.div>
                    <motion.div initial={{ x: 50, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.3 }}>
                        <div className={`rounded-2xl p-8 shadow-2xl dark:backdrop-blur-lg ${PALETTE.card_bg} ${PALETTE.border}`}>
                            <h3 className={`text-2xl font-bold ${PALETTE.text_primary}`}>Solicitar Cotización</h3>
                            <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <InputField label="Empresa *" name="company" value={formData.company} onChange={handleInputChange} placeholder="Nombre de la empresa" required />
                                <InputField label="Nombre Completo *" name="name" value={formData.name} onChange={handleInputChange} placeholder="Tu nombre completo" required />
                                <InputField label="Email Corporativo *" name="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="email@empresa.com" required />
                                <InputField label="Teléfono" name="phone" type="tel" value={formData.phone} onChange={handleInputChange} placeholder="+52 55 1234 5678" />
                                <SelectField label="Número de Empleados" name="employees" value={formData.employees} onChange={handleInputChange} options={[ { value: "1-10", label: "1-10" }, { value: "11-50", label: "11-50" }, { value: "51-200", label: "51-200" }, { value: "200+", label: "200+" } ]} />
                                <SelectField label="Servicio de Interés" name="service" value={formData.service} onChange={handleInputChange} options={servicesData.map(s => ({ value: s.title, label: s.title }))} />
                                <div className="sm:col-span-2"><label className={`block text-sm font-medium mb-2 ${PALETTE.text_primary}`}>Mensaje</label><textarea name="message" rows={4} value={formData.message} onChange={handleInputChange} className={`w-full rounded-md border-transparent px-4 py-3 outline-none transition ${PALETTE.input_bg} ${PALETTE.text_primary} focus:ring-2 focus:ring-orange-500`} placeholder="Cuéntanos sobre tus necesidades específicas..."></textarea></div>
                                <div className="sm:col-span-2"><motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={`w-full rounded-lg px-8 py-3 text-lg font-bold text-white shadow-lg shadow-orange-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${PALETTE.accent_gradient}`}>{isSubmitting ? <span className="flex items-center justify-center"><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>Enviando...</span> : 'Enviar Solicitud'}</motion.button></div>
                            </form>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

type InputFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label: string;
};

const InputField: React.FC<InputFieldProps> = ({ label, ...props }) => (
    <div className="w-full">
        <label className={`block text-sm font-medium mb-2 ${PALETTE.text_primary}`}>{label}</label>
        <input
            {...props}
            className={`w-full rounded-md border-transparent px-4 py-3 outline-none transition ${PALETTE.input_bg} ${PALETTE.text_primary} focus:ring-2 focus:ring-orange-500`}
        />
    </div>
);

type SelectOption = { value: string; label: string };

type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
    label: string;
    options: SelectOption[];
};

const SelectField: React.FC<SelectFieldProps> = ({ label, options, ...props }) => (
    <div className="w-full">
        <label className={`block text-sm font-medium mb-2 ${PALETTE.text_primary}`}>{label}</label>
        <select
            {...props}
            className={`w-full rounded-md border-transparent px-4 py-3 outline-none transition ${PALETTE.input_bg} ${PALETTE.text_primary} focus:ring-2 focus:ring-orange-500`}
        >
            <option value="">Seleccionar</option>
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    </div>
);


// ====================================================================
// 🚀 PÁGINA PRINCIPAL ENSAMBLADA 🚀
// ====================================================================
const B2BServicesPage: React.FC = () => {
    return (
        <div className={`${PALETTE.page_bg} min-h-screen`}>
            <HeroSection />
            <StatsSection />
            <ServicesSection />
            <ClientsSection />
            <ContactSection />
        </div>
    );
};

export default B2BServicesPage;