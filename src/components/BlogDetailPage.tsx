// ====================================================================
// ENFORCER ACADEMY - BlogDetailPage.tsx
// Página de detalle de artículo individual con diseño moderno
// ====================================================================
import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Calendar, Clock, Eye, Flame, User, Tag, Share2, 
  Bookmark
} from 'lucide-react';

// Datos de blog (importar o duplicar desde BlogPage)
type CategoryID = 'todos' | 'industria' | 'tecnologia' | 'seguridad' | 'educacion';

const BLOG_POSTS = [
    { id: 1, title: 'El Futuro de la Exploración: Tecnologías Emergentes', excerpt: 'Descubre las últimas innovaciones en exploración petrolera, desde IA hasta sensores IoT que están revolucionando la forma en que encontramos y extraemos recursos energéticos.', author: 'Dr. Carlos Mendoza', authorRole: 'Especialista en Geología', date: '2025-11-15', readTime: '8 min', category: 'tecnologia' as CategoryID, tags: ['Exploración', 'Tecnología', 'IA'], image: 'https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg', views: 1250, likes: 89, featured: true, content: `
      <h2>Introducción a las Nuevas Tecnologías</h2>
      <p>La industria petrolera está experimentando una transformación sin precedentes impulsada por la inteligencia artificial, el Internet de las Cosas (IoT) y el análisis de Big Data. Estas tecnologías están revolucionando la forma en que exploramos, extraemos y gestionamos los recursos energéticos.</p>
      
      <h2>Inteligencia Artificial en la Exploración</h2>
      <p>Los algoritmos de machine learning están permitiendo analizar datos sísmicos con una precisión nunca antes vista. Los modelos de IA pueden identificar patrones en formaciones geológicas que serían imposibles de detectar por métodos tradicionales, reduciendo significativamente los costos de exploración y aumentando las tasas de éxito.</p>
      
      <h2>Sensores IoT y Monitoreo en Tiempo Real</h2>
      <p>La implementación de sensores IoT en pozos y plataformas permite un monitoreo continuo de parámetros críticos como presión, temperatura y flujo. Esta información en tiempo real facilita la toma de decisiones operativas más informadas y permite detectar problemas antes de que se conviertan en fallas costosas.</p>
      
      <h2>Big Data y Análisis Predictivo</h2>
      <p>El análisis de grandes volúmenes de datos históricos y en tiempo real permite crear modelos predictivos que optimizan la producción y minimizan el tiempo de inactividad. Las empresas que adoptan estas tecnologías están viendo mejoras significativas en eficiencia operativa.</p>
      
      <h2>Conclusión</h2>
      <p>La integración de estas tecnologías emergentes no solo está mejorando la eficiencia operativa, sino que también está contribuyendo a hacer la industria más sostenible y segura. El futuro de la exploración petrolera está aquí, y es digital.</p>
    ` },
    { id: 2, title: 'RIGPASS 2025: Nuevos Estándares de Seguridad Offshore', excerpt: 'Análisis completo de las actualizaciones más recientes en los protocolos RIGPASS y su impacto en la operación de plataformas offshore.', author: 'Dra. Ana García', authorRole: 'Experta en Seguridad Industrial', date: '2025-11-12', readTime: '6 min', category: 'seguridad' as CategoryID, tags: ['RIGPASS', 'Seguridad', 'Offshore'], image: 'https://images.pexels.com/photos/162568/oil-pump-jack-sunset-clouds-pump-jack-162568.jpeg', views: 980, likes: 67, featured: false, content: `
      <h2>Actualizaciones del Protocolo RIGPASS 2025</h2>
      <p>El protocolo RIGPASS ha implementado importantes actualizaciones para 2025, reforzando los estándares de seguridad en operaciones offshore. Estos cambios reflejan las lecciones aprendidas de incidentes recientes y las mejores prácticas de la industria.</p>
      
      <h2>Principales Cambios</h2>
      <p>Entre las actualizaciones más significativas se incluyen requisitos más estrictos de capacitación, procedimientos mejorados de evacuación de emergencia, y protocolos actualizados para trabajos en espacios confinados. Cada cambio ha sido diseñado para reducir riesgos y proteger al personal.</p>
      
      <h2>Impacto en las Operaciones</h2>
      <p>Las plataformas offshore deberán implementar estos nuevos estándares gradualmente durante 2025. Esto implica inversión en capacitación del personal, actualización de equipos de seguridad y revisión de procedimientos operativos.</p>
      
      <h2>Recomendaciones para Empresas</h2>
      <p>Es crucial que las empresas comiencen la transición inmediatamente, asegurando que todo el personal esté debidamente capacitado y certificado bajo los nuevos estándares antes de las fechas límite establecidas.</p>
    ` },
    { id: 3, title: 'Simulaciones 3D en la Educación Petrolera', excerpt: 'Cómo las simulaciones 3D están transformando la manera de enseñar conceptos complejos de perforación, completación y producción.', author: 'Ing. Roberto Silva', authorRole: 'Especialista en Perforación', date: '2025-11-10', readTime: '5 min', category: 'educacion' as CategoryID, tags: ['Simulaciones', '3D', 'Educación'], image: 'https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg', views: 756, likes: 45, featured: false, content: `
      <h2>La Revolución de las Simulaciones 3D</h2>
      <p>Las simulaciones 3D están transformando radicalmente la forma en que se enseñan conceptos complejos en la industria petrolera. Estas herramientas permiten a los estudiantes experimentar con escenarios realistas sin los riesgos y costos asociados con el entrenamiento en campo.</p>
      
      <h2>Ventajas del Aprendizaje Inmersivo</h2>
      <p>Los estudiantes pueden practicar operaciones de perforación, completación y producción en entornos virtuales que replican fielmente las condiciones reales. Esto acelera la curva de aprendizaje y mejora la retención de conocimientos.</p>
      
      <h2>Casos de Uso</h2>
      <p>Desde el diseño de pozos hasta la respuesta a emergencias, las simulaciones 3D cubren todo el espectro de operaciones petroleras. Los estudiantes pueden cometer errores en un entorno seguro y aprender de ellos sin consecuencias reales.</p>
    ` },
    { id: 4, title: 'IA en el Análisis de Registros Geofísicos', excerpt: 'Exploramos cómo la Inteligencia Artificial está mejorando la precisión y velocidad en la interpretación de registros de pozos.', author: 'Dr. Luis Hernández', authorRole: 'Especialista en Geofísica', date: '2025-11-08', readTime: '7 min', category: 'tecnologia' as CategoryID, tags: ['IA', 'Geofísica', 'Registros'], image: 'https://images.pexels.com/photos/207700/pexels-photo-207700.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', views: 1100, likes: 78, featured: true, content: `
      <h2>IA en la Interpretación de Registros</h2>
      <p>La inteligencia artificial está revolucionando el análisis de registros geofísicos, permitiendo interpretaciones más rápidas y precisas que nunca antes. Los algoritmos de deep learning pueden procesar miles de registros en minutos, identificando patrones y anomalías que podrían pasar desapercibidas.</p>
      
      <h2>Beneficios Operativos</h2>
      <p>Las empresas que implementan IA en el análisis de registros reportan reducciones de hasta 70% en el tiempo de interpretación y mejoras significativas en la precisión de las predicciones de productividad de pozos.</p>
    ` },
    { id: 5, title: 'Sostenibilidad en la Industria: Tendencias 2025', excerpt: 'Un análisis de las iniciativas de sostenibilidad más importantes que adoptan las empresas petroleras para reducir su huella de carbono.', author: 'Dra. María López', authorRole: 'Especialista en Medio Ambiente', date: '2025-11-05', readTime: '9 min', category: 'industria' as CategoryID, tags: ['Sostenibilidad', 'Medio Ambiente', 'ESG'], image: 'https://images.pexels.com/photos/4198137/pexels-photo-4198137.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', views: 890, likes: 56, featured: false, content: `
      <h2>Sostenibilidad: Una Prioridad Estratégica</h2>
      <p>Las empresas petroleras están adoptando iniciativas ambiciosas para reducir su huella de carbono y mejorar su desempeño ESG (Environmental, Social, and Governance).</p>
    ` },
    { id: 6, title: 'Capacitación Virtual vs Presencial: Ventajas y Desafíos', excerpt: 'Comparativa detallada entre modalidades de capacitación y cómo elegir la mejor opción para tu desarrollo profesional.', author: 'Ing. Patricia Vega', authorRole: 'Directora Académica', date: '2025-11-03', readTime: '6 min', category: 'educacion' as CategoryID, tags: ['Capacitación', 'Virtual', 'Metodología'], image: 'https://images.pexels.com/photos/3184328/pexels-photo-3184328.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', views: 654, likes: 42, featured: false, content: `
      <h2>Comparativa de Modalidades</h2>
      <p>La capacitación virtual y presencial tienen sus propias ventajas. La clave es entender cuál se adapta mejor a tus necesidades y estilo de aprendizaje.</p>
    ` },
    { id: 7, title: 'Transformación Digital en Campos Petroleros', excerpt: 'Cómo el IoT, Big Data y Cloud Computing están optimizando la producción y mantenimiento en campos maduros.', author: 'Ing. Marco Torres', authorRole: 'Consultor en Digitalización', date: '2025-11-01', readTime: '10 min', category: 'tecnologia' as CategoryID, tags: ['Digital', 'IoT', 'Producción'], image: 'https://images.pexels.com/photos/6457579/pexels-photo-6457579.jpeg?auto=compress&cs=tinysrgb&w=1260', views: 1420, likes: 102, featured: true, content: `
      <h2>Digitalización de Campos Maduros</h2>
      <p>Los campos petroleros maduros están experimentando una segunda vida gracias a la transformación digital. El IoT, Big Data y Cloud Computing están optimizando la producción y reduciendo costos operativos.</p>
    ` },
    { id: 8, title: 'Gestión de Riesgos en Perforación Direccional', excerpt: 'Estrategias clave para mitigar riesgos durante operaciones de perforación direccional y horizontal en formaciones complejas.', author: 'Ing. Laura Castillo', authorRole: 'Especialista en Perforación', date: '2025-10-28', readTime: '8 min', category: 'seguridad' as CategoryID, tags: ['Perforación', 'Riesgos', 'Direccional'], image: 'https://images.pexels.com/photos/8853502/pexels-photo-8853502.jpeg?auto=compress&cs=tinysrgb&w=1260', views: 845, likes: 61, featured: false, content: `
      <h2>Riesgos en Perforación Direccional</h2>
      <p>La perforación direccional presenta desafíos únicos que requieren estrategias específicas de gestión de riesgos.</p>
    ` },
    { id: 9, title: 'Nuevas Tendencias en Fracturamiento Hidráulico', excerpt: 'Innovaciones tecnológicas que están haciendo el fracking más eficiente, seguro y ambientalmente responsable.', author: 'Dr. Rafael Gómez', authorRole: 'Ingeniero de Yacimientos', date: '2025-10-25', readTime: '7 min', category: 'industria' as CategoryID, tags: ['Fracking', 'Innovación', 'Yacimientos'], image: 'https://images.pexels.com/photos/3646172/pexels-photo-3646172.jpeg?auto=compress&cs=tinysrgb&w=1260', views: 1090, likes: 73, featured: false, content: `
      <h2>Innovaciones en Fracturamiento</h2>
      <p>El fracturamiento hidráulico está evolucionando con nuevas tecnologías que lo hacen más eficiente y sostenible.</p>
    ` }
];

const BlogDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const post = BLOG_POSTS.find(p => p.id === Number(id));
  
  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0c1323] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Artículo no encontrado</h2>
          <Link to="/blog" className="text-[#E05A2A] hover:underline">
            Volver al blog
          </Link>
        </div>
      </div>
    );
  }

  const relatedPosts = BLOG_POSTS.filter(p => 
    p.id !== post.id && p.category === post.category
  ).slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0c1323] transition-colors duration-300">
      {/* Hero con imagen */}
      <section className="relative h-[60vh] overflow-hidden">
        <img 
          src={post.image} 
          alt={post.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
        
        {/* Botón volver */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/blog')}
          className="absolute top-8 left-8 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md text-white rounded-xl hover:bg-white/20 transition-all border border-white/20"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">Volver al blog</span>
        </motion.button>

        {/* Contenido del hero */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-4 text-white/90 mb-6">
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(post.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
                <span>•</span>
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {post.readTime}
                </span>
                <span>•</span>
                <span className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  {post.views.toLocaleString()}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
                {post.title}
              </h1>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-[#E05A2A] to-[#FF6B35] rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {post.author.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="text-white font-semibold text-lg">{post.author}</p>
                  <p className="text-white/70">{post.authorRole}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contenido del artículo */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/95 dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-3xl p-8 md:p-12 shadow-xl border border-gray-200/50 dark:border-slate-700/30"
        >
          {/* Excerpt */}
          <p className="text-xl text-gray-700 dark:text-gray-200 mb-8 italic border-l-4 border-[#E05A2A] pl-6">
            {post.excerpt}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-8 pb-8 border-b border-gray-200 dark:border-gray-700/30">
            {post.tags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800/40 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-medium backdrop-blur-sm"
              >
                <Tag className="w-4 h-4" />
                {tag}
              </span>
            ))}
          </div>

          {/* Contenido del artículo */}
          <div 
            className="prose prose-lg dark:prose-invert max-w-none
              prose-headings:font-bold prose-headings:text-gray-900 dark:prose-headings:text-gray-100
              prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6 prose-h2:text-gray-900 dark:prose-h2:text-gray-100
              prose-p:text-gray-800 dark:prose-p:text-gray-100 prose-p:leading-relaxed prose-p:mb-6
              prose-a:text-[#E05A2A] dark:prose-a:text-[#FF6B35] prose-a:no-underline hover:prose-a:underline
              prose-strong:text-gray-900 dark:prose-strong:text-white
              prose-ul:my-6 prose-li:text-gray-800 dark:prose-li:text-gray-100
              [&>*]:text-gray-800 dark:[&>*]:text-gray-100"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Footer del artículo */}
          <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-800/40 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700/60 transition-colors backdrop-blur-sm">
                  <Flame className="w-5 h-5 text-[#E05A2A]" />
                  <span className="font-semibold">{post.likes}</span>
                </button>
                <button className="flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-800/40 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700/60 transition-colors backdrop-blur-sm">
                  <Bookmark className="w-5 h-5" />
                  Guardar
                </button>
              </div>
              <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white rounded-xl hover:shadow-lg hover:shadow-[#E05A2A]/30 transition-all">
                <Share2 className="w-5 h-5" />
                Compartir
              </button>
            </div>
          </div>
        </motion.div>

        {/* Artículos relacionados */}
        {relatedPosts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-16"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8">
              Artículos Relacionados
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost) => (
                <Link
                  key={relatedPost.id}
                  to={`/blog/${relatedPost.id}`}
                  className="group"
                >
                  <div className="bg-white/95 dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border border-gray-200/50 dark:border-slate-700/30">
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={relatedPost.image} 
                        alt={relatedPost.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                    <div className="p-6">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 group-hover:text-[#E05A2A] transition-colors line-clamp-2 mb-3">
                        {relatedPost.title}
                      </h3>
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                        <User className="w-4 h-4 mr-2" />
                        {relatedPost.author}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default BlogDetailPage;
