// ====================================================================
// ENFORCER ACADEMY - BlogPage.tsx (VERSIÓN REMASTERIZADA)
// Sistema de blog con diseño moderno, filtros inteligentes y UX mejorada
// ====================================================================

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Tag, Search, Eye, X, Calendar, Clock, TrendingUp,
    Newspaper, BrainCircuit, ShieldHalf, GraduationCap, Flame, ArrowRight, Filter
} from 'lucide-react';

// -------------------------------------------------------------------
// Tipos de Datos y Datos de Ejemplo
// -------------------------------------------------------------------
type CategoryID = 'todos' | 'industria' | 'tecnologia' | 'seguridad' | 'educacion' | 'noticias';

interface Category {
  id: CategoryID;
  label: string;
  icon: React.FC<any>;
  color: string;
}

const CATEGORIES: Category[] = [
    { id: 'industria', label: 'Industria', icon: Flame, color: 'text-red-500' },
    { id: 'tecnologia', label: 'Tecnología', icon: BrainCircuit, color: 'text-blue-500' },
    { id: 'seguridad', label: 'Seguridad', icon: ShieldHalf, color: 'text-amber-500' },
    { id: 'educacion', label: 'Educación', icon: GraduationCap, color: 'text-green-500' },
];

const BLOG_POSTS = [
    { id: 1, title: 'El Futuro de la Exploración: Tecnologías Emergentes', excerpt: 'Descubre las últimas innovaciones en exploración petrolera, desde IA hasta sensores IoT que están revolucionando la forma en que encontramos y extraemos recursos energéticos.', author: 'Dr. Carlos Mendoza', authorRole: 'Especialista en Geología', date: '2025-11-15', readTime: '8 min', category: 'tecnologia' as CategoryID, tags: ['Exploración', 'Tecnología', 'IA'], image: 'https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg', views: 1250, likes: 89, featured: true },
    { id: 2, title: 'RIGPASS 2025: Nuevos Estándares de Seguridad Offshore', excerpt: 'Análisis completo de las actualizaciones más recientes en los protocolos RIGPASS y su impacto en la operación de plataformas offshore.', author: 'Dra. Ana García', authorRole: 'Experta en Seguridad Industrial', date: '2025-11-12', readTime: '6 min', category: 'seguridad' as CategoryID, tags: ['RIGPASS', 'Seguridad', 'Offshore'], image: 'https://images.pexels.com/photos/162568/oil-pump-jack-sunset-clouds-pump-jack-162568.jpeg', views: 980, likes: 67, featured: false },
    { id: 3, title: 'Simulaciones 3D en la Educación Petrolera', excerpt: 'Cómo las simulaciones 3D están transformando la manera de enseñar conceptos complejos de perforación, completación y producción.', author: 'Ing. Roberto Silva', authorRole: 'Especialista en Perforación', date: '2025-11-10', readTime: '5 min', category: 'educacion' as CategoryID, tags: ['Simulaciones', '3D', 'Educación'], image: 'https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg', views: 756, likes: 45, featured: false },
    { id: 4, title: 'IA en el Análisis de Registros Geofísicos', excerpt: 'Exploramos cómo la Inteligencia Artificial está mejorando la precisión y velocidad en la interpretación de registros de pozos.', author: 'Dr. Luis Hernández', authorRole: 'Especialista en Geofísica', date: '2025-11-08', readTime: '7 min', category: 'tecnologia' as CategoryID, tags: ['IA', 'Geofísica', 'Registros'], image: 'https://images.pexels.com/photos/207700/pexels-photo-207700.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', views: 1100, likes: 78, featured: true },
    { id: 5, title: 'Sostenibilidad en la Industria: Tendencias 2025', excerpt: 'Un análisis de las iniciativas de sostenibilidad más importantes que adoptan las empresas petroleras para reducir su huella de carbono.', author: 'Dra. María López', authorRole: 'Especialista en Medio Ambiente', date: '2025-11-05', readTime: '9 min', category: 'industria' as CategoryID, tags: ['Sostenibilidad', 'Medio Ambiente', 'ESG'], image: 'https://images.pexels.com/photos/4198137/pexels-photo-4198137.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', views: 890, likes: 56, featured: false },
    { id: 6, title: 'Capacitación Virtual vs Presencial: Ventajas y Desafíos', excerpt: 'Comparativa detallada entre modalidades de capacitación y cómo elegir la mejor opción para tu desarrollo profesional.', author: 'Ing. Patricia Vega', authorRole: 'Directora Académica', date: '2025-11-03', readTime: '6 min', category: 'educacion' as CategoryID, tags: ['Capacitación', 'Virtual', 'Metodología'], image: 'https://images.pexels.com/photos/3184328/pexels-photo-3184328.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2', views: 654, likes: 42, featured: false },
    { id: 7, title: 'Transformación Digital en Campos Petroleros', excerpt: 'Cómo el IoT, Big Data y Cloud Computing están optimizando la producción y mantenimiento en campos maduros.', author: 'Ing. Marco Torres', authorRole: 'Consultor en Digitalización', date: '2025-11-01', readTime: '10 min', category: 'tecnologia' as CategoryID, tags: ['Digital', 'IoT', 'Producción'], image: 'https://images.pexels.com/photos/6457579/pexels-photo-6457579.jpeg?auto=compress&cs=tinysrgb&w=1260', views: 1420, likes: 102, featured: true },
    { id: 8, title: 'Gestión de Riesgos en Perforación Direccional', excerpt: 'Estrategias clave para mitigar riesgos durante operaciones de perforación direccional y horizontal en formaciones complejas.', author: 'Ing. Laura Castillo', authorRole: 'Especialista en Perforación', date: '2025-10-28', readTime: '8 min', category: 'seguridad' as CategoryID, tags: ['Perforación', 'Riesgos', 'Direccional'], image: 'https://images.pexels.com/photos/8853502/pexels-photo-8853502.jpeg?auto=compress&cs=tinysrgb&w=1260', views: 845, likes: 61, featured: false },
    { id: 9, title: 'Nuevas Tendencias en Fracturamiento Hidráulico', excerpt: 'Innovaciones tecnológicas que están haciendo el fracking más eficiente, seguro y ambientalmente responsable.', author: 'Dr. Rafael Gómez', authorRole: 'Ingeniero de Yacimientos', date: '2025-10-25', readTime: '7 min', category: 'industria' as CategoryID, tags: ['Fracking', 'Innovación', 'Yacimientos'], image: 'https://images.pexels.com/photos/3646172/pexels-photo-3646172.jpeg?auto=compress&cs=tinysrgb&w=1260', views: 1090, likes: 73, featured: false }
];

type BlogPost = (typeof BLOG_POSTS)[number];

// -------------------------------------------------------------------
// Componentes de la UI
// -------------------------------------------------------------------

interface BlogPostCardProps {
    post: BlogPost;
    onTagClick: (tag: string) => void;
    featured?: boolean;
}

const BlogPostCard: React.FC<BlogPostCardProps> = ({ post, onTagClick, featured = false }) => {
    const category = CATEGORIES.find(c => c.id === post.category);
    const categoryIcon = category?.icon || Newspaper;
    
    return (
        <motion.article
            layout
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0 }}
            whileHover={{ y: -8 }}
            transition={{ duration: 0.5 }}
            className={`group relative bg-white/95 dark:bg-[#1a2332]/90 backdrop-blur-xl rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl border border-gray-200/50 dark:border-slate-700/30 transition-all duration-500 flex flex-col ${featured ? 'md:col-span-2' : ''}`}
        >
            {/* Badge de Featured */}
            {post.featured && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4 z-10 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-2"
                >
                    <TrendingUp className="w-4 h-4" />
                    DESTACADO
                </motion.div>
            )}

            {/* Imagen con overlay moderno */}
            <Link to={`/blog/${post.id}`} className="block">
                <div className={`relative ${featured ? 'h-64 md:h-72' : 'h-52'} overflow-hidden`}>
                    <img 
                        src={post.image} 
                        alt={post.title} 
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    
                    {/* Categoría flotante con icono */}
                    <div className="absolute top-4 left-4">
                        <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold shadow-lg backdrop-blur-md ${category?.color || 'bg-gray-500'}`}>
                            {React.createElement(categoryIcon, { className: 'w-4 h-4' })}
                            {category?.label}
                        </span>
                    </div>

                    {/* Metadata en overlay */}
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                        <div className="flex items-center gap-4 text-xs md:text-sm flex-wrap">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                <span className="font-medium">
                                    {new Date(post.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                <span>{post.readTime}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Eye className="w-4 h-4" />
                                <span>{post.views.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </Link>

            {/* Contenido */}
            <div className={`p-6 ${featured ? 'md:p-8' : ''} flex flex-col flex-grow`}>
                <Link to={`/blog/${post.id}`}>
                    <h3 className={`font-bold ${featured ? 'text-2xl md:text-3xl' : 'text-xl'} mb-3 text-gray-900 dark:text-gray-100 group-hover:text-[#E05A2A] transition-colors duration-300 line-clamp-2`}>
                        {post.title}
                    </h3>
                </Link>
                
                <p className={`text-gray-600 dark:text-gray-200 ${featured ? 'text-base' : 'text-sm'} mb-4 line-clamp-3 flex-grow`}>
                    {post.excerpt}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-5">
                    {post.tags.map(tag => (
                        <motion.button
                            key={tag}
                            onClick={() => onTagClick(tag)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 dark:bg-gray-800/40 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-medium hover:bg-[#E05A2A]/10 hover:text-[#E05A2A] dark:hover:bg-[#E05A2A]/20 transition-colors backdrop-blur-sm"
                        >
                            <Tag className="w-3 h-3" />
                            {tag}
                        </motion.button>
                    ))}
                </div>

                {/* Footer con autor */}
                <div className="pt-5 border-t border-gray-200 dark:border-gray-700/30 mt-auto">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-[#E05A2A] to-[#FF6B35] rounded-full flex items-center justify-center text-white font-bold text-sm">
                                {post.author.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{post.author}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-300">{post.authorRole}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-300">
                            <Flame className="w-4 h-4 text-orange-500" />
                            <span className="font-semibold">{post.likes}</span>
                        </div>
                    </div>
                    
                    <motion.div
                        className="text-[#E05A2A] font-bold flex items-center justify-center gap-2 group-hover:gap-3 transition-all text-sm py-2 bg-[#E05A2A]/5 dark:bg-[#E05A2A]/10 rounded-lg"
                        whileHover={{ x: 5 }}
                    >
                        Leer artículo completo
                        <ArrowRight className="w-4 h-4" />
                    </motion.div>
                </div>
            </div>
        </motion.article>
    );
};


interface SidebarProps {
    categories: Category[];
    popularPosts: BlogPost[];
    selectedCategory: CategoryID;
    onCategorySelect: (category: CategoryID) => void;
    onShowAll: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ categories, popularPosts, selectedCategory, onCategorySelect, onShowAll }) => (
    <aside className="lg:col-span-1 space-y-6">
        {/* Categorías con diseño moderno */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/95 dark:bg-[#111b2f]/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-slate-700/50"
        >
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-[#E05A2A] to-[#FF6B35] rounded-lg flex items-center justify-center">
                    <Filter className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Categorías</h3>
            </div>
            <ul className="space-y-2">
                <li>
                    <motion.button
                        onClick={onShowAll}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition-all flex items-center justify-between ${
                            selectedCategory === 'todos' 
                                ? 'bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white shadow-lg' 
                                : 'bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/70 text-gray-700 dark:text-gray-300'
                        }`}
                    >
                        <span>Todos los Artículos</span>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                            selectedCategory === 'todos' 
                                ? 'bg-white/20' 
                                : 'bg-gray-200 dark:bg-gray-700/70'
                        }`}>
                            {BLOG_POSTS.length}
                        </span>
                    </motion.button>
                </li>
                {categories.map(cat => (
                    <li key={cat.id}>
                        <motion.button
                            onClick={() => onCategorySelect(cat.id)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition-all flex items-center justify-between ${
                                selectedCategory === cat.id 
                                    ? `bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white shadow-lg` 
                                    : 'bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/70 text-gray-700 dark:text-gray-300'
                            }`}
                        >
                            <span className="flex items-center gap-3">
                                <cat.icon className="w-5 h-5" /> 
                                {cat.label}
                            </span>
                            <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                                selectedCategory === cat.id 
                                    ? 'bg-white/20' 
                                    : 'bg-gray-200 dark:bg-gray-700/70'
                            }`}>
                                {BLOG_POSTS.filter(p => p.category === cat.id).length}
                            </span>
                        </motion.button>
                    </li>
                ))}
            </ul>
        </motion.div>

        {/* Posts Populares con diseño mejorado */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/95 dark:bg-[#111b2f]/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-slate-700/50"
        >
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-[#E05A2A] to-[#FF6B35] rounded-lg flex items-center justify-center">
                    <Flame className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Más Populares</h3>
            </div>
            <ul className="space-y-4">
                {popularPosts.map((post, index) => (
                    <motion.li 
                        key={post.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                    >
                        <Link to={`/blog/${post.id}`} className="group flex items-start gap-4 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all">
                            <div className="relative flex-shrink-0">
                                <img 
                                    src={post.image} 
                                    alt={post.title} 
                                    className="w-20 h-20 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300" 
                                />
                                <div className="absolute -top-2 -left-2 w-6 h-6 bg-gradient-to-br from-[#E05A2A] to-[#FF6B35] rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
                                    {index + 1}
                                </div>
                            </div>
                            <div className="flex-grow min-w-0">
                                <p className="font-bold text-sm line-clamp-2 text-gray-900 dark:text-gray-100 group-hover:text-[#E05A2A] transition-colors">{post.title}</p>
                                <span className="text-xs text-gray-500 dark:text-gray-300 flex items-center mt-1"><Eye className="w-3 h-3 mr-1.5"/> {post.views} vistas</span>
                            </div>
                        </Link>
                    </motion.li>
                ))}
            </ul>
        </motion.div>
    </aside>
);


// -------------------------------------------------------------------
// Componente Principal de la Página del Blog
// -------------------------------------------------------------------
type SortOption = 'latest' | 'popular' | 'trending';

const BlogPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryID>('todos');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('latest');

  const popularPosts = useMemo(() => {
    return [...BLOG_POSTS].sort((a, b) => b.views - a.views).slice(0, 3);
  }, []);

  const filteredPosts = useMemo(() => {
    let posts = BLOG_POSTS.filter(post => {
      const matchesCategory = selectedCategory === 'todos' || post.category === selectedCategory;
      const matchesTag = !selectedTag || post.tags.includes(selectedTag);
      const matchesSearch = searchTerm === '' ||
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesCategory && matchesTag && matchesSearch;
    });

    // Aplicar ordenamiento
    switch (sortBy) {
      case 'latest':
        return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      case 'popular':
        return posts.sort((a, b) => b.views - a.views);
      case 'trending':
        return posts.sort((a, b) => b.likes - a.likes);
      default:
        return posts;
    }
  }, [selectedCategory, selectedTag, searchTerm, sortBy]);
  
  const handleTagClick = (tag: string) => {
    setSelectedTag(tag);
    setSelectedCategory('todos'); // Reset category when a tag is clicked for clarity
  };
  
  const clearFilters = () => {
      setSelectedCategory('todos');
      setSelectedTag(null);
      setSearchTerm('');
  };

  const activeFilter = selectedTag || (selectedCategory !== 'todos' ? CATEGORIES.find(c => c.id === selectedCategory)?.label : null);

  // Post destacado
  const featuredPost = useMemo(() => BLOG_POSTS.find(p => p.featured), []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0c1323] text-gray-900 dark:text-gray-100 transition-colors duration-300">
      
      {/* Hero con Post Destacado */}
      <section className="relative text-white py-12 sm:py-16 bg-gradient-to-br from-gray-900 via-gray-800 to-dark-900">
        <div className="absolute inset-0 overflow-hidden">
            <img 
              src="https://images.pexels.com/photos/162568/oil-pump-jack-sunset-clouds-pump-jack-162568.jpeg" 
              alt="Blog Background" 
              className="w-full h-full object-cover opacity-10"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#E05A2A]/20 via-transparent to-dark-900/90"/>
        </div>
        <div className="relative z-10 container mx-auto px-4">
            <motion.div 
              initial={{y: 20, opacity: 0}} 
              animate={{y: 0, opacity: 1}} 
              transition={{duration: 0.6}}
              className="text-center mb-12"
            >
                <h1 className="text-4xl lg:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                    Noticias y Artículos
                </h1>
                <p className="mt-4 text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
                    Conocimiento técnico, análisis profundos y tendencias clave de la industria petrolera
                </p>
            </motion.div>

            {/* Post Hero Destacado */}
            {featuredPost && (
              <motion.div
                initial={{y: 30, opacity: 0}}
                animate={{y: 0, opacity: 1}}
                transition={{duration: 0.7, delay: 0.2}}
                className="max-w-5xl mx-auto"
              >
                <Link to={`/blog/${featuredPost.id}`}>
                  <div className="group relative bg-white/5 backdrop-blur-md rounded-3xl overflow-hidden border border-white/10 hover:border-[#E05A2A]/50 transition-all duration-500 hover:shadow-2xl hover:shadow-[#E05A2A]/20">
                    <div className="grid md:grid-cols-2 gap-6 p-6">
                      {/* Imagen */}
                      <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden">
                        <img 
                          src={featuredPost.image} 
                          alt={featuredPost.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        <div className="absolute top-4 left-4 bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white px-5 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          ARTÍCULO DESTACADO
                        </div>
                      </div>

                      {/* Contenido */}
                      <div className="flex flex-col justify-center p-4">
                        <div className="flex items-center gap-4 text-sm text-gray-300 mb-4">
                          <span className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {new Date(featuredPost.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </span>
                          <span className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            {featuredPost.readTime}
                          </span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white group-hover:text-[#E05A2A] transition-colors">
                          {featuredPost.title}
                        </h2>
                        <p className="text-gray-300 text-lg mb-6 line-clamp-3">
                          {featuredPost.excerpt}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-[#E05A2A] to-[#FF6B35] rounded-full flex items-center justify-center text-white font-bold">
                              {featuredPost.author.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <p className="font-semibold text-white">{featuredPost.author}</p>
                              <p className="text-sm text-gray-400">{featuredPost.authorRole}</p>
                            </div>
                          </div>
                          <motion.div
                            whileHover={{ x: 5 }}
                            className="flex items-center gap-2 text-[#E05A2A] font-bold"
                          >
                            Leer más
                            <ArrowRight className="w-5 h-5" />
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )}
        </div>
      </section>
      
      {/* Contenido Principal */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            
            {/* Sidebar */}
            <Sidebar 
                categories={CATEGORIES}
                popularPosts={popularPosts}
                selectedCategory={selectedCategory}
                onCategorySelect={(catId) => { setSelectedCategory(catId); setSelectedTag(null); }}
                onShowAll={clearFilters}
            />
            
            {/* Grid de Artículos */}
            <main className="lg:col-span-3">
                {/* Barra de búsqueda y filtros mejorada */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white/95 dark:bg-[#111b2f]/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-slate-700/50"
                >
                    {/* Búsqueda */}
                    <div className="relative mb-4">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <input 
                            type="text"
                            placeholder="Buscar artículos, tags o palabras clave..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-800/70 border-2 border-transparent focus:border-[#E05A2A] rounded-xl transition-all text-gray-900 dark:text-gray-100 placeholder-gray-400"
                        />
                    </div>

                    {/* Controles de ordenamiento y filtros activos */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        {/* Ordenamiento */}
                        <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Ordenar por:</span>
                            <div className="flex gap-2">
                                {[
                                    { id: 'latest' as SortOption, label: 'Más Recientes', icon: Calendar },
                                    { id: 'popular' as SortOption, label: 'Más Vistos', icon: Eye },
                                    { id: 'trending' as SortOption, label: 'Tendencia', icon: TrendingUp }
                                ].map(option => (
                                    <motion.button
                                        key={option.id}
                                        onClick={() => setSortBy(option.id)}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                            sortBy === option.id
                                                ? 'bg-gradient-to-r from-[#E05A2A] to-[#FF6B35] text-white shadow-lg'
                                                : 'bg-gray-100 dark:bg-gray-800/70 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700/80'
                                        }`}
                                    >
                                        <option.icon className="w-4 h-4" />
                                        <span className="hidden sm:inline">{option.label}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Filtro activo y contador */}
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-500 dark:text-gray-300">
                                {filteredPosts.length} {filteredPosts.length === 1 ? 'artículo' : 'artículos'}
                            </span>
                            {activeFilter && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="flex items-center gap-2 bg-[#E05A2A]/10 text-[#E05A2A] px-4 py-2 rounded-full font-semibold text-sm"
                                >
                                    {selectedTag && <Tag className="w-4 h-4"/>}
                                    <span>{activeFilter}</span>
                                    <button 
                                      onClick={clearFilters} 
                                      className="ml-1 hover:bg-[#E05A2A]/20 rounded-full p-1 transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </motion.div>
                
                {/* Grid de Posts */}
                <AnimatePresence mode="wait">
                    {filteredPosts.length > 0 ? (
                        <motion.div 
                          layout 
                          className="grid grid-cols-1 md:grid-cols-2 gap-8"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                            {filteredPosts.map((post, index) => (
                                <motion.div
                                    key={post.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={post.featured ? 'md:col-span-2' : ''}
                                >
                                    <BlogPostCard 
                                        post={post} 
                                        onTagClick={handleTagClick}
                                        featured={post.featured}
                                    />
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div 
                          initial={{opacity: 0, scale: 0.9}} 
                          animate={{opacity: 1, scale: 1}} 
                          exit={{opacity: 0, scale: 0.9}}
                          className="text-center py-20 bg-white/95 dark:bg-[#111b2f]/80 backdrop-blur-sm rounded-2xl border-2 border-dashed border-gray-300 dark:border-slate-700/70"
                        >
                            <Newspaper className="w-20 h-20 mx-auto text-gray-300 dark:text-gray-600 mb-6"/>
                            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">No se encontraron artículos</h3>
                            <p className="text-gray-500 dark:text-gray-300 mb-6">Intenta ajustar tus filtros o búsqueda</p>
                            <motion.button
                              onClick={clearFilters}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="px-6 py-3 bg-[#E05A2A] text-white rounded-xl font-semibold hover:bg-[#FF6B35] transition-colors"
                            >
                              Limpiar filtros
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
      </div>
    </div>
  );
};

export default BlogPage;