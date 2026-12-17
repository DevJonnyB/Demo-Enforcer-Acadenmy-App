import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChatBubbleLeftRightIcon,
  FireIcon,
  ClockIcon,
  EyeIcon,
  HeartIcon,
  ShareIcon,
  PlusIcon,
  CalendarIcon,
  MapPinIcon,
  VideoCameraIcon,
  UserIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { mongo } from '../lib/mongo';
import toast from 'react-hot-toast';

const CommunityPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('forums');
  const [showOnlineUsers, setShowOnlineUsers] = useState(true);
  const [showComposer, setShowComposer] = useState(false);
  const [forumFilter, setForumFilter] = useState('todos');
  const [newPost, setNewPost] = useState({
    course: '',
    content: '',
    attachments: [] as File[]
  });
  const [newComment, setNewComment] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [posts, setPosts] = useState([
    {
      id: 1,
      title: '¿Cuál es la mejor práctica para evacuación en plataformas offshore?',
      author: 'Carlos Mendoza',
      avatar: '👨 💼',
      time: '2 horas',
      course: 'RIGPASS',
      content: 'He estado revisando los protocolos de evacuación y me gustaría conocer experiencias reales...',
      replies: 12,
      views: 89,
      likes: 15,
      isHot: true,
      comments: [
        {
          id: 1,
          author: 'Ana García',
          avatar: '👩 🔬',
          content: 'En mi experiencia, lo más importante es la práctica regular...',
          time: '1 hora',
          likes: 5,
          user_id: 'user-2'
        }
      ]
    },
    {
      id: 2,
      title: 'Experiencia real: Detección de H2S en campo',
      author: 'Ana García',
      avatar: '👩 🔬',
      time: '4 horas',
      course: 'H2S Safety',
      content: 'Quiero compartir una experiencia que tuve la semana pasada...',
      replies: 8,
      views: 156,
      likes: 23,
      isHot: false,
      comments: []
    }
  ]);

  const communityMembers = [
    { 
      id: 1, 
      name: 'Carlos Mendoza', 
      status: 'online', 
      avatar: '👨 💼', 
      courses: ['RIGPASS', 'H2S Safety'], 
      lastSeen: 'Ahora',
      completedCourses: 3,
      currentCourse: 'RIGPASS'
    },
    { 
      id: 2, 
      name: 'Ana García', 
      status: 'online', 
      avatar: '👩 🔬', 
      courses: ['H2S Safety', 'Geología Petrolera'], 
      lastSeen: 'Ahora',
      completedCourses: 2,
      currentCourse: 'H2S Safety'
    },
    { 
      id: 3, 
      name: 'Luis Hernández', 
      status: 'away', 
      avatar: '👨 🔧', 
      courses: ['Perforación', 'Registros Geofísicos'], 
      lastSeen: 'hace 15 min',
      completedCourses: 4,
      currentCourse: 'Perforación'
    },
    { 
      id: 4, 
      name: 'María López', 
      status: 'offline', 
      avatar: '👩 💼', 
      courses: ['Geología', 'Petrofísica'], 
      lastSeen: 'hace 2 horas',
      completedCourses: 5,
      currentCourse: 'Geología'
    },
    { 
      id: 5, 
      name: 'Roberto Silva', 
      status: 'online', 
      avatar: '👨 🏭', 
      courses: ['Refinería', 'Seguridad Industrial'], 
      lastSeen: 'Ahora',
      completedCourses: 2,
      currentCourse: 'Refinería'
    }
  ];

  // Load events from Mongo or mock data
  useEffect(() => {
    loadEvents();
    loadChatMessages();
    
    // Subscribe to real-time chat updates
    if (user) {
      const chatSubscription = mongo
        .channel('chat-messages')
        .on('postgres_changes', 
          { event: 'INSERT', schema: 'public', table: 'chat_messages' }, 
          (payload) => {
            setChatMessages(prev => [...prev, payload.new]);
          }
        )
        .subscribe();

      return () => {
        chatSubscription.unsubscribe();
      };
    }
  }, [user]);

  const loadEvents = async () => {
    // Mock events data - replace with Mongo query
    const mockEvents = [
      {
        id: 1,
        title: 'Webinar: Nuevas Tecnologías en Perforación',
        type: 'Online',
        date: '2024-02-15',
        time: '10:00 AM',
        location: 'Zoom',
        summary: 'Descubre las últimas innovaciones en tecnología de perforación offshore',
        cupo: 500,
        disponible: 45,
        instructor: 'Dr. Rafael Rodríguez',
        duration: '2 horas',
        price: 'Gratuito'
      },
      {
        id: 2,
        title: 'Taller Práctico: Seguridad H2S',
        type: 'Presencial',
        date: '2024-02-20',
        time: '9:00 AM',
        location: 'Villahermosa, Tabasco',
        summary: 'Taller hands-on sobre detección y manejo de H2S en campo',
        cupo: 30,
        disponible: 8,
        instructor: 'Ing. Milton Pedraza',
        duration: '8 horas',
        price: '$1,200 MXN'
      },
      {
        id: 3,
        title: 'Conferencia: Futuro de la Industria Petrolera',
        type: 'Híbrido',
        date: '2024-02-25',
        time: '2:00 PM',
        location: 'Ciudad de México / Online',
        summary: 'Panel de expertos sobre las tendencias y desafíos del sector',
        cupo: 200,
        disponible: 120,
        instructor: 'Panel de Expertos',
        duration: '4 horas',
        price: '$800 MXN'
      }
    ];
    setEvents(mockEvents);
  };

  const loadChatMessages = async () => {
    // Mock chat messages - replace with Mongo query
    const mockMessages = [
      {
        id: 1,
        author: 'Carlos Mendoza',
        avatar: '👨 💼',
        content: '¿Alguien ha tomado el curso de Control de Pozos? ¿Qué tal está?',
        time: '2 min',
        user_id: 'user-1'
      },
      {
        id: 2,
        author: 'Ana García',
        avatar: '👩 🔬',
        content: '¡Excelente! Lo recomiendo mucho. Las simulaciones 3D son increíbles 🚀',
        time: '1 min',
        user_id: 'user-2'
      }
    ];
    setChatMessages(mockMessages);
  };

  const handleCreatePost = async () => {
    if (!newPost.course || !newPost.content.trim() || !user) {
      toast.error('Completa todos los campos requeridos');
      return;
    }

    try {
      const post = {
        id: posts.length + 1,
        title: newPost.content.substring(0, 50) + '...',
        author: user.user_metadata?.full_name || 'Usuario',
        avatar: '👤',
        time: 'ahora',
        course: newPost.course,
        content: newPost.content,
        replies: 0,
        views: 1,
        likes: 0,
        isHot: false,
        comments: []
      };

      setPosts([post, ...posts]);
      setNewPost({ course: '', content: '', attachments: [] });
      setShowComposer(false);
      toast.success('Discusión creada exitosamente');
    } catch (error) {
      console.error('Error al crear la discusión', error);
      toast.error('Error al crear la discusión');
    }
  };

  const handleAddComment = async (postId: number) => {
    if (!newComment.trim() || !user) return;

    try {
      const comment = {
        id: Date.now(),
        author: user.user_metadata?.full_name || 'Usuario',
        avatar: '👤',
        content: newComment,
        time: 'ahora',
        likes: 0,
        user_id: user.id
      };

      setPosts(posts.map(post => 
        post.id === postId 
          ? { ...post, comments: [...post.comments, comment], replies: post.replies + 1 }
          : post
      ));
      
      setNewComment('');
      toast.success('Comentario agregado');
    } catch (error) {
      console.error('Error al agregar comentario', error);
      toast.error('Error al agregar comentario');
    }
  };

  const handleSendChatMessage = async () => {
    if (!chatMessage.trim() || !user) return;

    try {
      const message = {
        id: Date.now(),
        author: user.user_metadata?.full_name || 'Usuario',
        avatar: '👤',
        content: chatMessage,
        time: 'ahora',
        user_id: user.id
      };

      setChatMessages([...chatMessages, message]);
      setChatMessage('');
    } catch (error) {
      console.error('Error al enviar mensaje en el chat', error);
      toast.error('Error al enviar mensaje');
    }
  };

  const handleRegisterEvent = async (eventId: number) => {
    if (!user) {
      toast.error('Debes iniciar sesión para registrarte');
      return;
    }

    try {
      // Mock registration - replace with Mongo
      const event = events.find(e => e.id === eventId);
      if (event && event.disponible > 0) {
        setEvents(events.map(e => 
          e.id === eventId 
            ? { ...e, disponible: e.disponible - 1 }
            : e
        ));
        toast.success(`¡Registrado exitosamente en "${event.title}"!`);
      } else {
        toast.error('No hay cupos disponibles');
      }
    } catch (error) {
      console.error('Error al registrarse en el evento', error);
      toast.error('Error al registrarse en el evento');
    }
  };

  const handleLikePost = (postId: number) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, likes: post.likes + 1 }
        : post
    ));
  };

  const filteredPosts = forumFilter === 'todos' 
    ? posts 
    : posts.filter(post => post.course.toLowerCase().includes(forumFilter.toLowerCase()));

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-900 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl lg:text-4xl font-bold text-dark-900 dark:text-white mb-4">
            Comunidad Enforcer Academy
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Conecta, aprende y comparte con profesionales de la industria petrolera
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Online Users */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-dark-900 dark:text-white flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Comunidad ({communityMembers.length})</span>
                </h3>
                <button
                  onClick={() => setShowOnlineUsers(!showOnlineUsers)}
                  className="text-xs text-primary-orange hover:text-primary-orange/80 transition-colors"
                >
                  {showOnlineUsers ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
              
              {showOnlineUsers && (
                <div className="space-y-3">
                  {communityMembers.map((member) => (
                    <motion.div
                      key={member.id}
                      className="flex items-center space-x-3 p-3 rounded-lg hover:bg-light-100 dark:hover:bg-dark-700 cursor-pointer transition-all"
                    >
                      <div className="relative">
                        <div className="text-2xl">{member.avatar}</div>
                        <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                          member.status === 'online' ? 'bg-green-500' : 
                          member.status === 'away' ? 'bg-yellow-500' : 'bg-gray-500'
                        }`}></div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium text-dark-900 dark:text-white truncate">
                            {member.name}
                          </p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            member.status === 'online' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' :
                            member.status === 'away' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100' :
                            'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100'
                          }`}>
                            {member.status}
                          </span>
                        </div>
                        <p className="text-xs text-primary-orange truncate">
                          Curso actual: {member.currentCourse}
                        </p>
                        <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                          <span>{member.completedCourses} cursos completados</span>
                          <span>{member.lastSeen}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Community Stats */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg"
            >
              <h3 className="text-lg font-bold text-dark-900 dark:text-white mb-4">
                Estadísticas de la Comunidad
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">En línea:</span>
                  <span className="font-bold text-green-500">
                    {communityMembers.filter(m => m.status === 'online').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Ausentes:</span>
                  <span className="font-bold text-yellow-500">
                    {communityMembers.filter(m => m.status === 'away').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 dark:text-gray-400">Desconectados:</span>
                  <span className="font-bold text-gray-500">
                    {communityMembers.filter(m => m.status === 'offline').length}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-light-300 dark:border-dark-700">
                  <span className="text-gray-600 dark:text-gray-400">Total miembros:</span>
                  <span className="font-bold text-primary-orange">{communityMembers.length}</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-white dark:bg-dark-800 rounded-lg p-1 shadow-lg mb-8">
              {[
                { id: 'forums', label: 'Foros', icon: '💬' },
                { id: 'chat', label: 'Chat en Vivo', icon: '🗨️' },
                { id: 'eventos', label: 'Eventos', icon: '📅' }
              ].map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-md font-medium transition-all flex-1 justify-center ${
                    activeTab === tab.id
                      ? 'bg-primary-orange text-white shadow-md'
                      : 'text-dark-900 dark:text-white hover:bg-light-100 dark:hover:bg-dark-700'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </motion.button>
              ))}
            </div>

            {/* Tab Content */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Forums Tab */}
              {activeTab === 'forums' && (
                <div className="space-y-6">
                  {/* Filters */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="flex space-x-2">
                      {['todos', 'mis cursos', 'recientes', 'más comentados'].map((filter) => (
                        <button
                          key={filter}
                          onClick={() => setForumFilter(filter)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            forumFilter === filter
                              ? 'bg-primary-orange text-white'
                              : 'bg-light-100 dark:bg-dark-900 text-dark-900 dark:text-white hover:bg-primary-orange/10'
                          }`}
                        >
                          {filter.charAt(0).toUpperCase() + filter.slice(1)}
                        </button>
                      ))}
                    </div>
                    
                    {user && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowComposer(true)}
                        className="px-6 py-2 bg-gradient-to-r from-primary-orange to-primary-amber text-white rounded-lg font-semibold hover:shadow-lg transition-all flex items-center space-x-2"
                      >
                        <PlusIcon className="w-5 h-5" />
                        <span>Nueva Discusión</span>
                      </motion.button>
                    )}
                  </div>

                  {/* Post Composer Modal */}
                  <AnimatePresence>
                    {showComposer && user && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                        onClick={() => setShowComposer(false)}
                      >
                        <motion.div
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.9, opacity: 0 }}
                          className="bg-white dark:bg-dark-800 rounded-xl p-6 max-w-2xl w-full"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-4">
                            Crear Nueva Discusión
                          </h3>
                          
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                                Curso *
                              </label>
                              <select
                                value={newPost.course}
                                onChange={(e) => setNewPost({...newPost, course: e.target.value})}
                                className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg"
                                required
                              >
                                <option value="">Selecciona un curso</option>
                                <option value="RIGPASS">RIGPASS</option>
                                <option value="H2S Safety">H2S Safety</option>
                                <option value="Geología Petrolera">Geología Petrolera</option>
                                <option value="Perforación">Perforación</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                                Contenido
                              </label>
                              <textarea
                                value={newPost.content}
                                onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                                rows={6}
                                className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg resize-none"
                                placeholder="Comparte tu pregunta, experiencia o conocimiento..."
                              />
                            </div>

                            <div className="flex justify-end space-x-3">
                              <button
                                onClick={() => setShowComposer(false)}
                                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-dark-900 dark:hover:text-white"
                              >
                                Cancelar
                              </button>
                              <button
                                onClick={handleCreatePost}
                                disabled={!newPost.course || !newPost.content.trim()}
                                className="px-6 py-2 bg-primary-orange text-white rounded-lg font-semibold hover:bg-primary-orange/90 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                Publicar
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Posts Feed */}
                  <div className="space-y-4">
                    {filteredPosts.map((post, index) => (
                      <motion.div
                        key={post.id}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all"
                      >
                        <div className="flex items-start space-x-4">
                          <div className="text-3xl">{post.avatar}</div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="font-semibold text-dark-900 dark:text-white">
                                {post.author}
                              </span>
                              <span className="px-2 py-1 bg-primary-orange/10 text-primary-orange rounded text-xs font-medium">
                                {post.course}
                              </span>
                              <span className="text-gray-500 text-sm">hace {post.time}</span>
                              {post.isHot && (
                                <FireIcon className="w-4 h-4 text-red-500" />
                              )}
                            </div>
                            
                            <h4 className="font-bold text-dark-900 dark:text-white mb-2 hover:text-primary-orange cursor-pointer">
                              {post.title}
                            </h4>
                            
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                              {post.content}
                            </p>

                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center space-x-6 text-sm text-gray-500">
                                <button
                                  onClick={() => handleLikePost(post.id)}
                                  className="flex items-center space-x-1 hover:text-red-500 transition-colors"
                                >
                                  <HeartIcon className="w-4 h-4" />
                                  <span>{post.likes}</span>
                                </button>
                                <div className="flex items-center space-x-1">
                                  <ChatBubbleLeftRightIcon className="w-4 h-4" />
                                  <span>{post.replies}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <EyeIcon className="w-4 h-4" />
                                  <span>{post.views}</span>
                                </div>
                              </div>
                              
                              <button className="text-gray-400 hover:text-primary-orange transition-colors">
                                <ShareIcon className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Comments */}
                            <div className="border-t border-light-300 dark:border-dark-700 pt-4">
                              {post.comments.map((comment) => (
                                <div key={comment.id} className="flex items-start space-x-3 mb-3">
                                  <div className="text-xl">{comment.avatar}</div>
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <span className="font-medium text-dark-900 dark:text-white text-sm">
                                        {comment.author}
                                      </span>
                                      <span className="text-gray-500 text-xs">hace {comment.time}</span>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                      {comment.content}
                                    </p>
                                    <button className="text-xs text-gray-500 hover:text-red-500 mt-1">
                                      ❤️ {comment.likes}
                                    </button>
                                  </div>
                                </div>
                              ))}

                              {/* Add Comment */}
                              {user && (
                                <div className="flex items-center space-x-3 mt-4">
                                  <div className="text-xl">👤</div>
                                  <div className="flex-1 flex space-x-2">
                                    <input
                                      type="text"
                                      value={newComment}
                                      onChange={(e) => setNewComment(e.target.value)}
                                      placeholder="Agregar un comentario..."
                                      className="flex-1 px-3 py-2 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg text-sm"
                                      onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                          handleAddComment(post.id);
                                        }
                                      }}
                                    />
                                    <button
                                      onClick={() => handleAddComment(post.id)}
                                      disabled={!newComment.trim()}
                                      className="px-3 py-2 bg-primary-orange text-white rounded-lg hover:bg-primary-orange/90 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <PaperAirplaneIcon className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Events Tab */}
              {activeTab === 'eventos' && (
                <div className="space-y-6">
                  {/* Event Filters */}
                  <div className="flex flex-wrap gap-2 justify-center">
                    {['Todos', 'Online', 'Presencial', 'Híbrido', 'Esta semana', 'Este mes'].map((filter) => (
                      <button
                        key={filter}
                        className="px-4 py-2 bg-light-100 dark:bg-dark-900 text-dark-900 dark:text-white rounded-lg hover:bg-primary-orange/10 transition-all"
                      >
                        {filter}
                      </button>
                    ))}
                  </div>

                  {/* Events List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map((event, index) => (
                      <motion.div
                        key={event.id}
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white dark:bg-dark-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            event.type === 'Online' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' :
                            event.type === 'Presencial' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' :
                            'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100'
                          }`}>
                            {event.type === 'Online' && <VideoCameraIcon className="w-3 h-3 inline mr-1" />}
                            {event.type === 'Presencial' && <MapPinIcon className="w-3 h-3 inline mr-1" />}
                            {event.type}
                          </span>
                          <span className="text-sm text-gray-500">
                            {event.disponible} cupos disponibles
                          </span>
                        </div>

                        <h3 className="font-bold text-dark-900 dark:text-white mb-2">
                          {event.title}
                        </h3>

                        <div className="space-y-2 mb-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center space-x-2">
                            <CalendarIcon className="w-4 h-4" />
                            <span>{new Date(event.date).toLocaleDateString('es-MX')} - {event.time}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPinIcon className="w-4 h-4" />
                            <span>{event.location}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <ClockIcon className="w-4 h-4" />
                            <span>{event.duration}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <UserIcon className="w-4 h-4" />
                            <span>{event.instructor}</span>
                          </div>
                        </div>

                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                          {event.summary}
                        </p>

                        <div className="flex items-center justify-between mb-4">
                          <span className="font-bold text-primary-orange">
                            {event.price}
                          </span>
                          <span className="text-sm text-gray-500">
                            {event.cupo - event.disponible}/{event.cupo} inscritos
                          </span>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleRegisterEvent(event.id)}
                          disabled={event.disponible === 0 || !user}
                          className="w-full py-3 bg-primary-orange text-white rounded-lg font-semibold hover:bg-primary-orange/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          {!user ? 'Inicia sesión para registrarte' :
                           event.disponible === 0 ? 'Sin cupos disponibles' : 
                           'Registrarse'}
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Tab */}
              {activeTab === 'chat' && (
                <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg overflow-hidden">
                  <div className="p-6 border-b border-light-300 dark:border-dark-700">
                    <h3 className="text-xl font-bold text-dark-900 dark:text-white flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <span>Chat General - {communityMembers.filter(u => u.status === 'online').length} en línea</span>
                    </h3>
                  </div>
                  
                  <div className="h-96 p-6 overflow-y-auto bg-light-50 dark:bg-dark-900">
                    <div className="space-y-4">
                      {chatMessages.map((message) => (
                        <div key={message.id} className="flex items-start space-x-3">
                          <div className="text-2xl">{message.avatar}</div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-semibold text-dark-900 dark:text-white">
                                {message.author}
                              </span>
                              <span className="text-xs text-gray-500">hace {message.time}</span>
                            </div>
                            <div className="bg-white dark:bg-dark-800 p-3 rounded-lg shadow-sm">
                              <p className="text-dark-900 dark:text-white">
                                {message.content}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {user ? (
                    <div className="p-4 border-t border-light-300 dark:border-dark-700">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={chatMessage}
                          onChange={(e) => setChatMessage(e.target.value)}
                          placeholder="Escribe tu mensaje..."
                          className="flex-1 px-4 py-2 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleSendChatMessage();
                            }
                          }}
                        />
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleSendChatMessage}
                          disabled={!chatMessage.trim()}
                          className="px-6 py-2 bg-primary-orange text-white rounded-lg hover:bg-primary-orange/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          Enviar
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 border-t border-light-300 dark:border-dark-700 text-center">
                      <p className="text-gray-500 mb-4">Inicia sesión para participar en el chat</p>
                      <button
                        onClick={() => window.location.href = '/auth/login'}
                        className="px-6 py-2 bg-primary-orange text-white rounded-lg hover:bg-primary-orange/90 transition-colors"
                      >
                        Iniciar Sesión
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityPage;