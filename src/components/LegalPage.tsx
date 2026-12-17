import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Iconos de Lucide
import { 
  FileText, // Documento
  ShieldCheck, // Privacidad
  Scale, // Términos
  AlertTriangle, // Advertencia
  Clock, // Fecha
  ChevronDown, // Acordeón
  Mail,
  Phone,
  User,
  MessageSquare,
  Send,
  X,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';

// --- DEFINICIÓN DE DATOS ---
interface LegalSection {
    title: string;
    content: string;
}

interface ContactPayload {
    name: string;
    email: string;
    subject: string;
    message: string;
}

// --- MOCK: Base de Datos (Simulación de envío) ---
const dbHelpers = {
  createLegalContact: (payload: ContactPayload) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log("Formulario Legal Enviado:", payload);
        resolve({ success: true });
      }, 1800); // Latencia un poco más larga para destacar la animación
    });
  }
};
// --------------------------------------------------

const termsContent: LegalSection[] = [
    { title: '1. Aceptación de los Términos', content: 'Al acceder y utilizar la plataforma Enforcer Academy, usted acepta estar sujeto a estos términos y condiciones de uso. Si no está de acuerdo con alguna parte de estos términos, no debe utilizar nuestros servicios.' },
    { title: '2. Descripción del Servicio y Alcance', content: 'Enforcer Academy es una plataforma educativa especializada en capacitación para la industria petrolera. Ofrecemos cursos en línea, certificaciones, simulaciones interactivas y servicios de consultoría especializada.' },
    { title: '3. Registro, Credenciales y Confidencialidad', content: 'Para acceder a ciertos servicios, debe crear una cuenta proporcionando información precisa y actualizada. Es responsable de mantener la confidencialidad de sus credenciales de acceso y de todas las actividades que ocurran bajo su cuenta.' },
    { title: '4. Pagos, Facturación y Políticas de Reembolso', content: 'Los precios de nuestros cursos están expresados en pesos mexicanos (MXN) e incluyen IVA. Los pagos se procesan a través de pasarelas seguras. Las políticas de reembolso se aplican según las condiciones específicas de cada curso, disponibles en la sección de compra.' },
    { title: '5. Propiedad Intelectual y Derechos de Autor', content: 'Todo el contenido de la plataforma, incluyendo textos, videos, simulaciones, y materiales educativos, está protegido por derechos de autor y es propiedad exclusiva de Enforcer Academy o sus licenciantes. Se prohíbe su reproducción sin consentimiento.' },
    { title: '6. Uso Aceptable y Restricciones', content: 'Se prohíbe el uso de la plataforma para actividades ilegales, la distribución no autorizada de contenido, el acceso no autorizado a sistemas, y cualquier actividad que pueda dañar o interferir con el funcionamiento de nuestros servicios.' },
    { title: '7. Validez y Falsificación de Certificaciones', content: 'Las certificaciones emitidas por Enforcer Academy tienen validez según los estándares internacionales especificados. La falsificación o uso indebido de certificaciones puede resultar en acciones legales y la anulación de su acreditación.' },
    { title: '8. Limitación de Responsabilidad', content: 'Enforcer Academy no será responsable por daños indirectos, incidentales, especiales o consecuentes que resulten del uso o la imposibilidad de usar nuestros servicios.' },
    { title: '9. Modificaciones y Notificación', content: 'Nos reservamos el derecho de modificar estos términos en cualquier momento. Las modificaciones entrarán en vigor inmediatamente después de su publicación en la plataforma. Se recomienda revisarlos periódicamente.' },
    { title: '10. Ley Aplicable y Jurisdicción', content: 'Estos términos se rigen por las leyes de México. Cualquier disputa será resuelta en los tribunales competentes de la Ciudad de México.' }
];

const privacyContent: LegalSection[] = [
    { title: '1. Información que Recopilamos', content: 'Recopilamos información personal que usted nos proporciona directamente (nombre, email, teléfono), información de uso de la plataforma, datos de progreso académico, y información técnica como dirección IP y tipo de navegador.' },
    { title: '2. Uso y Finalidad de su Información', content: 'Utilizamos su información para proporcionar y mejorar nuestros servicios, procesar pagos, enviar comunicaciones relacionadas con cursos, personalizar su experiencia de aprendizaje, y cumplir con obligaciones legales.' },
    { title: '3. Compartir y Transferencia de Datos', content: 'No vendemos ni alquilamos su información personal. Podemos compartir información con proveedores de servicios de confianza, autoridades legales cuando sea requerido, y con su consentimiento explícito para fines de vinculación laboral.' },
    { title: '4. Cookies y Tecnologías de Seguimiento', content: 'Utilizamos cookies y tecnologías similares para mejorar la funcionalidad de la plataforma, recordar sus preferencias, analizar el uso del sitio, y proporcionar contenido personalizado. Puede gestionar las cookies a través de su navegador.' },
    { title: '5. Seguridad y Protección de Datos', content: 'Implementamos medidas de seguridad técnicas y organizativas de última generación para proteger su información personal contra acceso no autorizado, alteración, divulgación o destrucción.' },
    { title: '6. Retención y Eliminación de Datos', content: 'Conservamos su información personal durante el tiempo necesario para cumplir con los propósitos descritos en esta política o según lo exija la ley. Puede solicitar la eliminación de sus datos en cualquier momento.' },
    { title: '7. Derechos ARCO y Opciones de Usuario', content: 'Tiene derecho a acceder, rectificar, cancelar y oponerse al tratamiento de sus datos personales. También puede solicitar la portabilidad de sus datos y retirar su consentimiento en cualquier momento.' },
    { title: '8. Transferencias Internacionales', content: 'Sus datos pueden ser transferidos y procesados en servidores ubicados fuera de México. Nos aseguramos de que dichas transferencias cumplan con las leyes de protección de datos aplicables.' },
    { title: '9. Menores de Edad', content: 'Nuestros servicios están dirigidos estrictamente a profesionales mayores de 18 años. No recopilamos intencionalmente información personal de menores de edad.' },
    { title: '10. Contacto para Consultas de Privacidad', content: 'Para ejercer sus derechos o realizar consultas sobre esta política de privacidad, puede contactarnos en: legal@enforcerg.com.mx o al teléfono +52 999 512 8062.' }
];

// =========================================================
// COMPONENTE: Acordeón de Sección Legal
// =========================================================

const LegalAccordion: React.FC<{ section: LegalSection, index: number }> = ({ section, index }) => {
    const [isOpen, setIsOpen] = useState(false);

    const Icon = section.title.includes('Aceptación') || section.title.includes('Información') ? FileText : (
               section.title.includes('Derechos') || section.title.includes('Seguridad') ? ShieldCheck : Scale);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
            viewport={{ once: true }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full text-left p-5 flex items-center justify-between transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
                aria-expanded={isOpen}
            >
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center space-x-3">
                    <Icon className="w-6 h-6 text-orange-600 flex-shrink-0" />
                    <span>{section.title}</span>
                </h3>
                <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${isOpen ? 'rotate-180 text-orange-600' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                    >
                        <motion.div className="p-5 pt-0">
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed border-t border-dashed border-gray-300 dark:border-gray-700 pt-4">
                                {section.content}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

// =========================================================
// COMPONENTE: Modal de Contacto Legal (Formulario)
// =========================================================
const LegalContactModal: React.FC<{ isOpen: boolean, onClose: () => void }> = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const payload = { 
            name: formData.name, 
            email: formData.email, 
            subject: "Consulta Legal desde LegalPage", 
            message: formData.message 
        };
        
        try {
            await dbHelpers.createLegalContact(payload);
            toast.success('Consulta enviada. Recibirá respuesta del área legal pronto.');
            setFormData({ name: '', email: '', message: '' });
            setTimeout(onClose, 500); // Cierra después de ver el toast
        } catch (error) {
            toast.error('Error al enviar la consulta. Intente de nuevo.');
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
                className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, y: 50 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 50 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-2xl p-8"
                >
                    <div className="flex justify-between items-center mb-6 border-b pb-3 border-gray-200 dark:border-gray-700">
                        <h3 className="text-2xl font-extrabold text-orange-600 dark:text-amber-400 flex items-center gap-2">
                            <Mail className="w-6 h-6" /> Contactar Área Legal
                        </h3>
                        <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <InputField label="Nombre Completo" name="name" type="text" value={formData.name} onChange={handleInputChange} required placeholder="Su nombre" />
                        <InputField label="Correo Electrónico" name="email" type="email" value={formData.email} onChange={handleInputChange} required placeholder="correo@ejemplo.com" />
                        
                        <div>
                            <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
                                Mensaje o Consulta Específica *
                            </label>
                            <textarea
                                name="message"
                                required
                                rows={5}
                                value={formData.message}
                                onChange={handleInputChange as (e: React.ChangeEvent<HTMLTextAreaElement>) => void}
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white resize-none transition-colors"
                                placeholder="Describa su consulta legal o derechos ARCO..."
                            />
                        </div>

                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-3 mt-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center space-x-3 text-lg"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Enviando...</span>
                                </>
                            ) : (
                                <>
                                    <Send className="w-5 h-5" />
                                    <span>Enviar Consulta Legal</span>
                                </>
                            )}
                        </motion.button>
                        <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2">
                            Su mensaje será dirigido al equipo de cumplimiento y privacidad.
                        </p>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

// --- Componente Reutilizable para campos de input ---
const InputField: React.FC<InputFieldProps> = ({ label, name, type, value, onChange, required, placeholder }) => (
    <div>
        <label className="block text-sm font-bold text-gray-900 dark:text-white mb-2">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
            type={type}
            name={name}
            required={required}
            value={value}
            onChange={onChange as (e: React.ChangeEvent<HTMLInputElement>) => void}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white transition-colors placeholder:text-gray-500 dark:placeholder:text-gray-600"
            placeholder={placeholder}
        />
    </div>
);


// =========================================================
// COMPONENTE PRINCIPAL: LegalPage
// =========================================================
const LegalPage: React.FC = () => {
    const [activeSection, setActiveSection] = useState('terms'); 
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Scroll/activate section on hash change
    useEffect(() => {
        const handleHash = () => {
            const hash = window.location.hash;
            if (hash === '#privacy') {
                setActiveSection('privacy');
                setTimeout(() => {
                    const el = document.getElementById('privacy-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            } else if (hash === '#terms') {
                setActiveSection('terms');
                setTimeout(() => {
                    const el = document.getElementById('terms-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            }
        };
        handleHash();
        window.addEventListener('hashchange', handleHash);
        return () => window.removeEventListener('hashchange', handleHash);
    }, []);

    const activeContent = activeSection === 'terms' ? termsContent : privacyContent;
    const isTerms = activeSection === 'terms';

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-500">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-r from-gray-900 to-gray-800 text-white py-24 shadow-xl">
                <div className="absolute inset-0">
                    <img
                        src="https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg"
                        alt="Aspectos Legales"
                        className="w-full h-full object-cover opacity-10 saturate-50"
                    />
                    <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm" />
                </div>

                <div className="relative z-10 container mx-auto px-4 text-center max-w-4xl">
                    <motion.div
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h1 className="text-5xl lg:text-7xl font-extrabold mb-4">
                            Información <span className="text-amber-400">Legal</span>
                        </h1>
                        <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
                            Transparencia y confianza. Consulte nuestros términos de uso y políticas de privacidad actualizadas.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Layout Principal: Sidebar y Contenido Desplegable */}
            <div className="container mx-auto px-4 py-16 md:py-24">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                    
                    {/* Columna 1: Sidebar de Navegación Fija (Sticky) */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-1"
                    >
                        <div className="sticky top-20 space-y-6 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-orange-500/20">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white border-b pb-3 mb-4">
                                Documentos Oficiales
                            </h2>
                            <motion.button
                                onClick={() => setActiveSection('terms')}
                                whileHover={{ x: 5 }}
                                className={`w-full text-left flex items-center space-x-3 p-3 rounded-lg font-bold transition-all ${
                                    isTerms
                                        ? 'bg-orange-600 text-white shadow-md'
                                        : 'text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                            >
                                <Scale className="w-5 h-5" />
                                <span>Términos y Condiciones</span>
                            </motion.button>
                            <motion.button
                                onClick={() => setActiveSection('privacy')}
                                whileHover={{ x: 5 }}
                                className={`w-full text-left flex items-center space-x-3 p-3 rounded-lg font-bold transition-all ${
                                    !isTerms
                                        ? 'bg-orange-600 text-white shadow-md'
                                        : 'text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                            >
                                <ShieldCheck className="w-5 h-5" />
                                <span>Política de Privacidad</span>
                            </motion.button>

                            <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                                <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                                    Información de Contacto
                                </h3>
                                <a href="mailto:legal@enforcerg.com.mx" className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 hover:text-orange-600 transition">
                                    <Mail className="w-4 h-4 text-orange-500" />
                                    <span>legal@enforcerg.com.mx</span>
                                </a>
                                <a href="tel:+529995128062" className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 hover:text-orange-600 transition">
                                    <Phone className="w-4 h-4 text-orange-500" />
                                    <span>+52 999 512 8062</span>
                                </a>
                                <div className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300">
                                    <Clock className="w-4 h-4 text-orange-500" />
                                    <span className="font-medium">Última Actualización: 15/01/2024</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Columna 2: Contenido Dinámico (Acordeón) */}
                    <div className="lg:col-span-3">
                        {/* Anchor divs for scroll-to-section */}
                        <div id="terms-section" style={{ position: 'relative', top: '-120px' }}></div>
                        <div id="privacy-section" style={{ position: 'relative', top: '-120px' }}></div>
                        <motion.div 
                            key={activeSection}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="space-y-6"
                        >
                            {/* Panel de Advertencia Fijo */}
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-6 border border-yellow-200 dark:border-yellow-800 shadow-md"
                            >
                                <div className="flex items-start space-x-4">
                                    <AlertTriangle className="w-8 h-8 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h3 className="font-extrabold text-lg text-yellow-800 dark:text-yellow-200 mb-1">
                                            {isTerms ? 'Aceptación Requerida' : 'Compromiso de Privacidad'}
                                        </h3>
                                        <p className="text-yellow-700 dark:text-yellow-300">
                                            {isTerms 
                                                ? 'La lectura y aceptación de estos términos son obligatorios antes de utilizar nuestros servicios. Su uso continuo implica la aceptación total.'
                                                : 'Protegemos su información personal bajo los más altos estándares. Consulte sus derechos ARCO en esta sección.'
                                            }
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white pt-6">
                                {isTerms ? 'Términos y Condiciones de Uso' : 'Política de Privacidad y Manejo de Datos'}
                            </h2>
                            {/* Renderizado de Acordeones */}
                            <div className="space-y-4">
                                {activeContent.map((section, index) => (
                                    <LegalAccordion key={index} section={section} index={index} />
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Contact Section (Abre Modal) */}
            <section className="py-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                <div className="container mx-auto px-4">
                    <motion.div
                        initial={{ y: 30, opacity: 0 }}
                        whileInView={{ y: 0, opacity: 1 }}
                        className="text-center max-w-4xl mx-auto p-8 bg-gray-50 dark:bg-gray-900 rounded-xl shadow-2xl border border-orange-500/10"
                    >
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                            ¿Necesita Asistencia Legal o Ejercer Derechos?
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-8">
                            Utilice el formulario oficial para contactar directamente a nuestro equipo de cumplimiento y privacidad.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsModalOpen(true)}
                                className="px-8 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center justify-center gap-2 text-lg shadow-md shadow-orange-600/40"
                            >
                                <Mail className="w-5 h-5" /> Abrir Formulario de Consulta
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>
            
            {/* Modal de Contacto Legal */}
            <LegalContactModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
};

export default LegalPage;