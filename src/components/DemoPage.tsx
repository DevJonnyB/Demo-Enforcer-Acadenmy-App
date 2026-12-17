import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  PlayIcon,
  AcademicCapIcon,
  UserGroupIcon,
  TrophyIcon,
  SparklesIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

const DemoPage: React.FC = () => {
  const demoFeatures = [
    {
      title: 'Simulaciones 3D Interactivas',
      description: 'Experimenta entornos virtuales realistas de plataformas petroleras',
      icon: SparklesIcon,
      video: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    },
    {
      title: 'Certificaciones Internacionales',
      description: 'Obtén credenciales reconocidas mundialmente',
      icon: TrophyIcon,
      video: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    },
    {
      title: 'Comunidad de Expertos',
      description: 'Conecta con profesionales de la industria',
      icon: UserGroupIcon,
      video: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    },
    {
      title: 'Aprendizaje Personalizado',
      description: 'Rutas de aprendizaje adaptadas a tu nivel',
      icon: AcademicCapIcon,
      video: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    }
  ];

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-900">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-dark-900 to-dark-800 text-white py-20">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg"
            alt="Demo Enforcer Academy"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-900/80 to-dark-800/60" />
        </div>

        <div className="relative z-10 container mx-auto px-4">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              Demostración
              <span className="block text-primary-gold">Enforcer Academy</span>
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Descubre cómo nuestra plataforma revoluciona la capacitación 
              en la industria petrolera con tecnología de vanguardia
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/catalogo"
                className="px-8 py-4 bg-primary-orange text-white rounded-lg font-semibold hover:bg-primary-orange/90 transition-all flex items-center justify-center space-x-2"
              >
                <span>Explorar Catálogo</span>
                <ArrowRightIcon className="w-5 h-5" />
              </Link>
              <Link
                to="/auth/login"
                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white rounded-lg font-semibold border border-white/20 hover:bg-white/20 transition-all"
              >
                Comenzar Ahora
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Demo Features */}
      <section className="py-16 bg-white dark:bg-dark-800">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-dark-900 dark:text-white mb-4">
              Características Principales
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Explora las funcionalidades que hacen única nuestra plataforma
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {demoFeatures.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-light-100 dark:bg-dark-900 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all"
              >
                <div className="aspect-video bg-gray-200 dark:bg-gray-700 relative">
                  <iframe
                    src={feature.video}
                    title={feature.title}
                    className="w-full h-full"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <PlayIcon className="w-16 h-16 text-white" />
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <feature.icon className="w-8 h-8 text-primary-orange" />
                    <h3 className="text-xl font-bold text-dark-900 dark:text-white">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary-orange to-primary-amber">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
              ¿Listo para Comenzar tu Transformación?
            </h2>
            <p className="text-white/90 text-lg mb-8">
              Únete a los profesionales que ya están revolucionando sus carreras 
              con nuestros programas especializados
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/auth/login"
                className="px-8 py-4 bg-white text-primary-orange rounded-lg font-semibold hover:shadow-lg transition-all text-lg"
              >
                Crear Cuenta Gratis
              </Link>
              <Link
                to="/catalogo"
                className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-primary-orange transition-all text-lg"
              >
                Ver Cursos Disponibles
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default DemoPage;