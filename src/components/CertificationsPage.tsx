import React from 'react';
import { motion } from 'framer-motion';
// Se usa <a> en lugar de <Link> para evitar el error de contexto del Router.
import {
  ShieldCheck, // Certificaciones generales
  Users, // CONOCER
  Truck, // RIGPASS/Logística
  BookOpen, // Formación Continua (Se reemplaza Monitor)
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
// Importar el nuevo modal (comentado - archivo eliminado)
// import CertificationContactModal from '../components/CertificationContactModal'; 
// Importar react-hot-toast si es necesario, asumiendo que ya está en App.tsx

const certificationPillars = [
  { 
    id: 1, 
    title: "RIGPASS & Certificaciones de Seguridad", 
    description: "Programas clave avalados internacionalmente para operadores y personal de campo.", 
    icon: Truck,
    details: ["Manejo de materiales peligrosos (HazMat)", "H2S Safety", "Primeros Auxilios Avanzados", "Trabajo en Alturas"],
    path: "/catalogo#rigpass"
  },
  { 
    id: 2, 
    title: "CONOCER (Estándares de Competencia)", 
    description: "Alineación y certificación de personal técnico bajo los Estándares de Competencia Nacionales.", 
    icon: Users,
    details: ["Perforación de pozos terrestres", "Geociencias aplicadas", "Supervisión de seguridad", "Gestión de proyectos petroleros"],
    path: "/certificaciones#conocer"
  },
  { 
    id: 3, 
    title: "Certificaciones de Especialidad Técnica", 
    description: "Validación de conocimientos avanzados en áreas específicas de geología y perforación.", 
    icon: ShieldCheck,
    details: ["Modelado de Petrofísica y yacimientos", "Cálculo de cementaciones", "Análisis de fallas estructurales", "Software especializado"],
    path: "/catalogo#especialidad"
  },
  { 
    id: 4, 
    title: "Formación Continua (Cursos y Diplomados)", 
    description: "Programas modulares para mantener y expandir la vigencia del conocimiento técnico.", 
    icon: BookOpen,
    details: ["Diplomados en Geomecánica", "Seminarios de Microfósiles", "Actualización en normativas API/ISO", "Talleres prácticos"],
    path: "/catalogo#continua"
  },
];

// Componente para una tarjeta de certificación con el nuevo diseño
const CertificationCard: React.FC<typeof certificationPillars[0]> = ({ title, description, icon: Icon, details, path }) => {
  const IconComponent = Icon;
  
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5 }}
      className="
        p-6 md:p-8 rounded-2xl relative overflow-hidden
        bg-white dark:bg-gray-800 
        border-b-4 border-transparent hover:border-orange-500
        shadow-xl dark:shadow-2xl dark:shadow-black/50
        transition-all duration-300 transform hover:-translate-y-1
      "
    >
      <div className="flex items-start space-x-4 mb-4">
        <div className="p-3 rounded-full bg-orange-100 dark:bg-orange-900/50">
          <IconComponent className="w-8 h-8 text-orange-600 dark:text-orange-400" />
        </div>
        <h3 className="text-xl font-extrabold text-gray-900 dark:text-white pt-2 leading-tight">{title}</h3>
      </div>
      
      <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">{description}</p>
      
      <h4 className="font-semibold text-orange-600 dark:text-orange-400 mb-3 text-xs uppercase tracking-wider">Temas Clave:</h4>
      <ul className="space-y-2 mb-6">
        {details.map((detail, index) => (
          <li key={index} className="flex items-center text-gray-600 dark:text-gray-400 text-sm">
            <ChevronRight className="w-4 h-4 mr-2 text-orange-400 dark:text-orange-500 flex-shrink-0" />
            {detail}
          </li>
        ))}
      </ul>
      
      <a 
        href={path} 
        className="
          inline-flex items-center font-semibold text-sm 
          text-orange-600 dark:text-orange-400 
          hover:text-orange-700 dark:hover:text-orange-300
          transition-colors
        "
      >
        Explorar Programas 
        <ExternalLink className="w-4 h-4 ml-2" />
      </a>
    </motion.div>
  );
};

const CertificationsPage: React.FC = () => {
  // Estilos base para Dual Mode
  const Styles = {
      // Fondo general
      pageBg: "bg-gray-100 dark:bg-gray-950",
      // Contenedor principal
      containerBg: "bg-white dark:bg-gray-900",
      // Títulos
      titleColor: "text-gray-900 dark:text-white",
      // Subtítulos
      subtitleColor: "text-gray-600 dark:text-gray-400",
      // Botón principal
      buttonPrimary: "bg-orange-600 hover:bg-orange-700 shadow-lg shadow-orange-500/50",
  }
  
  const openModal = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div className={`${Styles.pageBg} min-h-screen py-16 transition-colors`}>
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* === HEADER Y DESCRIPCIÓN === */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className={`text-4xl md:text-6xl font-extrabold ${Styles.titleColor} mb-4`}>
            Certificaciones de 
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-yellow-500"> Alto Impacto</span>
          </h1>
          <p className={`text-xl max-w-3xl mx-auto ${Styles.subtitleColor}`}>
            Obtén el reconocimiento global en la industria petrolera. Nuestra formación te prepara para obtener las acreditaciones más demandadas, desde seguridad hasta especialidad técnica.
          </p>
        </motion.header>

        {/* === GRID DE CERTIFICACIONES === */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {certificationPillars.map(pillar => (
            <CertificationCard key={pillar.id} {...pillar} />
          ))}
        </div>

        {/* === CTA DE REGISTRO/CONTACTO === */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7 }}
          className={`
            mt-20 p-8 md:p-12 rounded-3xl text-center
            bg-white dark:bg-gray-800 
            border-t-8 border-orange-500 shadow-2xl dark:shadow-black/70
          `}
        >
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">¿Listo para Acreditar tu Experiencia?</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
            Inicia tu proceso de certificación hoy. Contacta a nuestro equipo para una asesoría personalizada.
          </p>
          <button 
            onClick={openModal} // Usa el handler para abrir el modal
            className={`
              inline-flex items-center px-8 py-3 rounded-xl text-white font-bold text-lg 
              ${Styles.buttonPrimary} transition-all transform hover:scale-[1.02]
            `}
          >
            Solicitar Asesoría
            <ChevronRight className="w-5 h-5 ml-2" />
          </button>
        </motion.div>

      </div>
      
      {/* MODAL DE CONTACTO - Comentado: archivo eliminado */}
      {/* <CertificationContactModal isOpen={isModalOpen} onClose={closeModal} /> */}
    </div>
  );
};

export default CertificationsPage;