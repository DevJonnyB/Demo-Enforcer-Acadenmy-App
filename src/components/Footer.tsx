import React from 'react';
import { motion } from 'framer-motion';
// Se ha removido <Link> para evitar el error de contexto y se usa <a> en su lugar para la navegacion interna.
import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Linkedin,
  Send,
  ChevronRight,
} from 'lucide-react'; 
import { useAuth } from '../contexts/AuthContext';

// Definición de las URLs de Redes Sociales
const SOCIAL_LINKS = {
    facebook: "https://www.facebook.com/people/Enforcer-Containers-Solutions-in-Geology/61573214480566/#",
    whatsapp: "https://wa.me/529995128062",
    linkedin: "https://mx.linkedin.com/company/enforcercontainers",
};

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  // Contexto de autenticación para mostrar accesos útiles
  const { user, getDashboardPath } = useAuth();

  // Enlaces rápidos alineados con rutas reales definidas en routes.tsx
  const quickLinks = [
    { label: 'Inicio', path: '/' },
    { label: 'Cursos', path: '/courses' },
    { label: 'Certificaciones', path: '/certifications' },
    { label: 'Comunidad', path: '/community' },
    { label: 'Blog', path: '/blog' },
    { label: 'Contacto', path: '/contact' },
  ];

  // Servicios: apuntan al catálogo con filtros por etiqueta (si existiera) o a páginas de servicios
  const services = [
    { label: 'RIGPASS', path: '/courses?tag=rigpass' },
    { label: 'H2S Safety', path: '/courses?tag=h2s' },
    { label: 'Geología Petrolera', path: '/courses?tag=geologia' },
    { label: 'Perforación', path: '/courses?tag=perforacion' },
    { label: 'Servicios Corporativos', path: '/b2b-services' },
    { label: 'Certificaciones', path: '/certifications' },
  ];

  // Acerca de: enlaza a rutas informativas reales
  const aboutLinks = [
    { label: 'Quiénes Somos', path: '/about' },
    { label: 'Por qué Elegirnos', path: '/why-choose-us' },
    { label: 'Convenios', path: '/partnerships' },
    { label: 'Testimonios', path: '/testimonials' },
    { label: 'Legales', path: '/legal' },
  ];

  // Estilos base para Dual Mode
  const Styles = {
      footerBg: "bg-gray-50 dark:bg-gray-950",
      textColor: "text-gray-700 dark:text-gray-300",
      accentColor: "text-orange-600 dark:text-orange-400",
      dividerColor: "border-gray-200 dark:border-gray-800",
      infoCardBorder: "border-gray-300 dark:border-gray-800",
      navLink: "text-gray-500 dark:text-gray-400 hover:text-orange-500 dark:hover:text-orange-300",
      chevronIcon: "text-orange-500 dark:text-orange-500",
      bottomBarBg: "bg-white/50 dark:bg-gray-900/70 backdrop-blur-lg",
  }

  // Componente de Enlace Reutilizable: Vuelve a usar <a>
  const NavLink: React.FC<{ link: { label: string, path: string } }> = ({ link }) => {
      
      // La función ya no es necesaria, volvemos a usar el comportamiento nativo de <a>
      // const handleNavigation = (e: React.MouseEvent) => {
      //     e.preventDefault();
      //     window.location.href = link.path;
      // };

      return (
          <li>
              <a
                  href={link.path}
                  target="_self" // Fuerza la carga de la ruta en la misma ventana, ayudando a la navegación del router.
                  className={`${Styles.navLink} transition-colors text-sm flex items-center group w-full text-left`}
              >
                  <ChevronRight className={`w-3 h-3 mr-1 ${Styles.chevronIcon} group-hover:translate-x-0.5 transition-transform flex-shrink-0`} />
                  {link.label}
              </a>
          </li>
      );
  };

  return (
    <footer className={`${Styles.footerBg} ${Styles.textColor} shadow-inner shadow-gray-200/50 dark:shadow-none`}>
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Columna 1: Company Info (Span 4) */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className={`lg:col-span-4 space-y-6 border-b lg:border-b-0 lg:border-r ${Styles.infoCardBorder} pr-8 pb-8 lg:pb-0`}
          >
            <div className="flex items-center space-x-3">
              <img 
                src="/icon.png" 
                alt="Enforcer Academy" 
                className="w-16 h-16 object-contain p-1 rounded-xl bg-white dark:bg-gray-800 shadow-md"
              />
              <div>
                <h3 className={`text-2xl font-black ${Styles.textColor}`}>Enforcer Academy</h3>
                <p className="text-sm text-gray-500 dark:text-gray-500 font-semibold">Capacitación Petrolera</p>
              </div>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-base leading-relaxed">
              Líder en capacitación especializada para la industria petrolera en México, 
              formando profesionales de excelencia desde 2008.
            </p>
            
            {/* Contact Info */}
            <div className="pt-2 space-y-3">
              <div className="flex items-start space-x-2 text-sm">
                <MapPin className={`w-4 h-4 mt-0.5 ${Styles.accentColor} flex-shrink-0`} />
                <span className="text-gray-600 dark:text-gray-300">Villahermosa, Tabasco</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Phone className={`w-4 h-4 ${Styles.accentColor}`} />
                <a 
                  href={`tel:${SOCIAL_LINKS.whatsapp.split('wa.me/')[1]}`} 
                  className="text-gray-600 dark:text-gray-300 hover:text-orange-500 transition-colors"
                >
                  +52 999 512 8062
                </a>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Mail className={`w-4 h-4 ${Styles.accentColor}`} />
                <a 
                  href="mailto:admin@enforcerg.com.mx"
                  className="text-gray-600 dark:text-gray-300 hover:text-orange-500 transition-colors"
                >
                  admin@enforcerg.com.mx
                </a>
              </div>
            </div>
          </motion.div>

          {/* Columna 2: Quick Links (Span 2) */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <h4 className={`text-lg font-bold mb-4 ${Styles.accentColor} border-b ${Styles.dividerColor} pb-1`}>Enlaces Rápidos</h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => <NavLink key={index} link={link} />)}
            </ul>
            {/* Acciones según autenticación */}
            <div className="mt-6 space-y-3">
              {user ? (
                <a
                  href={getDashboardPath()}
                  className="inline-block px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold shadow-sm transition-colors"
                >
                  Ir a mi Panel
                </a>
              ) : (
                <div className="flex items-center gap-3">
                  <a href="/auth/login" className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold shadow-sm transition-colors">Iniciar Sesión</a>
                </div>
              )}
            </div>
          </motion.div>

          {/* Columna 3: Services (Span 3) */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3"
          >
            <h4 className={`text-lg font-bold mb-4 ${Styles.accentColor} border-b ${Styles.dividerColor} pb-1`}>Cursos & Servicios</h4>
            <ul className="space-y-3">
              {services.map((service, index) => <NavLink key={index} link={service} />)}
            </ul>
          </motion.div>

          {/* Columna 4: About Us & Social (Span 3) */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-3"
          >
            <h4 className={`text-lg font-bold mb-4 ${Styles.accentColor} border-b ${Styles.dividerColor} pb-1`}>Información Clave</h4>
            <ul className="space-y-3 mb-8">
              {aboutLinks.map((link, index) => <NavLink key={index} link={link} />)}
            </ul>

            {/* Social Media Icons (Dual Mode Elegante) */}
            <div>
              <h5 className={`text-lg font-semibold mb-4 ${Styles.textColor}`}>Redes Sociales</h5>
              <div className="flex space-x-3">
                
                {/* Función para generar íconos sociales */}
                {([
                  { name: 'Facebook', href: SOCIAL_LINKS.facebook, icon: Facebook, color: 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30', title: 'Facebook' },
                  { name: 'LinkedIn', href: SOCIAL_LINKS.linkedin, icon: Linkedin, color: 'bg-blue-800 hover:bg-blue-900 shadow-blue-700/30', title: 'LinkedIn' },
                  { name: 'WhatsApp', href: SOCIAL_LINKS.whatsapp, icon: Send, color: 'bg-green-500 hover:bg-green-600 shadow-green-400/30', title: 'WhatsApp' },
                ]).map(({ name, href, icon: Icon, color, title }) => (
                  <motion.a
                    key={name}
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 ${color}`}
                    title={title}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </motion.a>
                ))}

              </div>
            </div>

            {/* Newsletter / Suscripción */}
            <div className="mt-8">
              <h5 className={`text-lg font-semibold mb-3 ${Styles.textColor}`}>Recibe novedades</h5>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget as HTMLFormElement;
                  const email = (form.elements.namedItem('email') as HTMLInputElement)?.value || '';
                  const isValid = /.+@.+\..+/.test(email);
                  if (!isValid) {
                    alert('Por favor, ingresa un correo válido.');
                    return;
                  }
                  // Mock de envío
                  setTimeout(() => alert('¡Gracias! Te mantendremos al día.'), 400);
                  form.reset();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="tu@email.com"
                  className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-sm outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Suscribirme
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>

          {/* Bottom Bar: Copyright and Legal (Efecto BLUR) */}
      <div className={`border-t ${Styles.dividerColor} ${Styles.bottomBarBg}`}>
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center text-xs space-y-3 md:space-y-0 text-gray-500 dark:text-gray-400">
            {/* Copyright */}
            <div className="flex items-center space-x-2">
              <span className='text-orange-600 dark:text-orange-400'>&copy;</span>
              <span>{currentYear} Enforcer Academy. Todos los derechos reservados.</span>
            </div>
            
            {/* Legal/Links */}
            <div className="flex items-center space-x-4">
              <a href="/legal" className="hover:text-gray-900 dark:hover:text-white transition-colors">Aviso de Privacidad</a>
              <span className="opacity-50">•</span>
              <a href="/legal" className="hover:text-gray-900 dark:hover:text-white transition-colors">Términos y Condiciones</a>
              <span className="opacity-50">•</span>
              <span className='font-bold text-orange-600 dark:text-orange-400'>Impulsado por Enforcer</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;