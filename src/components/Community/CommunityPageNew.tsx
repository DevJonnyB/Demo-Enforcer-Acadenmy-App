// src/components/Community/CommunityPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { 
  ChatBubbleLeftRightIcon,
  FireIcon,
  ClockIcon,
  EyeIcon,
  HeartIcon,
  PlusIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../../contexts/AuthContext';
import { communityService, CommunityPost, CommunityComment, CommunityMessage } from '../../services/communityService';
import { useCommunitySocket } from '../../hooks/useCommunitySocket';

import { ForumsTab } from './ForumsTab';
import { ChatTab } from './ChatTab';
import { EventsTab } from './EventsTab';

const CommunityPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState<'forums' | 'chat' | 'events'>('forums');
  const [forumFilter, setForumFilter] = useState<'all' | 'hot' | 'popular'>('all');
  const [showComposer, setShowComposer] = useState(false);

  // Socket.IO para tiempo real
  const { isConnected, onlineUsers, emit, on, off } = useCommunitySocket(
    user?.id,
    user?.user_metadata?.full_name || user?.email,
  );

  // ============ QUERIES ============

  // Posts del foro
  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['community-posts', forumFilter],
    queryFn: () => communityService.getPosts({ filter: forumFilter, limit: 20 }),
    enabled: activeTab === 'forums',
  });

  // Mensajes del chat
  const { data: messagesData, isLoading: messagesLoading } = useQuery({
    queryKey: ['community-messages'],
    queryFn: () => communityService.getMessages(50),
    enabled: activeTab === 'chat',
  });

  // Estadísticas
  const { data: statsData } = useQuery({
    queryKey: ['community-stats'],
    queryFn: () => communityService.getStats(),
  });

  // ============ MUTATIONS ============

  const createPostMutation = useMutation({
    mutationFn: communityService.createPost,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      toast.success('Post creado exitosamente');
      setShowComposer(false);
      
      // Emitir evento Socket.IO
      emit('new-post', response.data);
    },
    onError: () => {
      toast.error('Error al crear el post');
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: communityService.sendMessage,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['community-messages'] });
      
      // Emitir evento Socket.IO
      emit('chat-message', response.data);
    },
    onError: () => {
      toast.error('Error al enviar mensaje');
    },
  });

  const toggleReactionMutation = useMutation({
    mutationFn: communityService.toggleReaction,
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      
      // Emitir evento Socket.IO
      emit('reaction-toggle', {
        targetType: variables.target_type,
        targetId: variables.target_id,
        liked: response.data.liked,
      });
    },
  });

  // ============ SOCKET.IO LISTENERS ============

  useEffect(() => {
    if (!isConnected) return;

    // Nuevo post en tiempo real
    const handleNewPost = (post: CommunityPost) => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      toast.success(`Nuevo post: ${post.title}`, { icon: '📝' });
    };

    // Nuevo mensaje en chat
    const handleNewMessage = (message: CommunityMessage) => {
      queryClient.setQueryData(['community-messages'], (old: any) => {
        if (!old) return { data: [message], error: null };
        return { ...old, data: [...old.data, message] };
      });
    };

    // Comentario agregado
    const handleCommentAdded = (data: { postId: string; comment: CommunityComment }) => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
    };

    // Reacción actualizada
    const handleReactionUpdated = (data: { targetId: string; liked: boolean }) => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
    };

    on('post-created', handleNewPost);
    on('new-chat-message', handleNewMessage);
    on('comment-added', handleCommentAdded);
    on('reaction-updated', handleReactionUpdated);

    return () => {
      off('post-created', handleNewPost);
      off('new-chat-message', handleNewMessage);
      off('comment-added', handleCommentAdded);
      off('reaction-updated', handleReactionUpdated);
    };
  }, [isConnected, on, off, queryClient]);

  // ============ HANDLERS ============

  const handleCreatePost = useCallback(
    (data: { title: string; content: string; course_id?: string; course_name?: string; tags?: string[] }) => {
      if (!user) {
        toast.error('Debes iniciar sesión para crear un post');
        return;
      }

      createPostMutation.mutate({
        author_id: user.id,
        author_name: user.user_metadata?.full_name || user.email,
        author_avatar: user.user_metadata?.avatar_url,
        ...data,
      });
    },
    [user, createPostMutation],
  );

  const handleSendMessage = useCallback(
    (content: string) => {
      if (!user || !content.trim()) return;

      sendMessageMutation.mutate({
        author_id: user.id,
        author_name: user.user_metadata?.full_name || user.email,
        author_avatar: user.user_metadata?.avatar_url,
        content: content.trim(),
      });
    },
    [user, sendMessageMutation],
  );

  const handleToggleReaction = useCallback(
    (targetType: 'post' | 'comment', targetId: string) => {
      if (!user) {
        toast.error('Debes iniciar sesión para reaccionar');
        return;
      }

      toggleReactionMutation.mutate({
        user_id: user.id,
        target_type: targetType,
        target_id: targetId,
      });
    },
    [user, toggleReactionMutation],
  );

  // ============ RENDER ============

  const posts = postsData?.data || [];
  const messages = messagesData?.data || [];
  const stats = statsData?.data || { total_posts: 0, total_comments: 0, total_messages: 0 };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            <span className="bg-gradient-to-r from-[#E05A2A] to-[#FFD700] bg-clip-text text-transparent">
              Comunidad Enforcer Academy
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg"
          >
            Conecta, aprende y comparte con profesionales de la industria petrolera
          </motion.p>

          {/* Connection Status */}
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-400">
              {isConnected ? `Conectado • ${onlineUsers.length} usuarios en línea` : 'Desconectado'}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
          >
            <div className="flex items-center gap-4">
              <ChatBubbleLeftRightIcon className="w-8 h-8 text-[#E05A2A]" />
              <div>
                <p className="text-2xl font-bold text-white">{stats.total_posts}</p>
                <p className="text-sm text-gray-400">Posts</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
          >
            <div className="flex items-center gap-4">
              <PaperAirplaneIcon className="w-8 h-8 text-[#FFD700]" />
              <div>
                <p className="text-2xl font-bold text-white">{stats.total_messages}</p>
                <p className="text-sm text-gray-400">Mensajes</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700"
          >
            <div className="flex items-center gap-4">
              <HeartIcon className="w-8 h-8 text-pink-500" />
              <div>
                <p className="text-2xl font-bold text-white">{stats.total_interactions}</p>
                <p className="text-sm text-gray-400">Interacciones</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-700">
          {[
            { id: 'forums', label: 'Foros', icon: ChatBubbleLeftRightIcon },
            { id: 'chat', label: 'Chat en Vivo', icon: PaperAirplaneIcon },
            { id: 'events', label: 'Eventos', icon: ClockIcon },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors relative ${
                activeTab === tab.id
                  ? 'text-[#E05A2A]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E05A2A]"
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'forums' && (
            <ForumsTab
              posts={posts}
              loading={postsLoading}
              filter={forumFilter}
              onFilterChange={setForumFilter}
              onCreatePost={handleCreatePost}
              onToggleReaction={handleToggleReaction}
              showComposer={showComposer}
              setShowComposer={setShowComposer}
              user={user}
            />
          )}

          {activeTab === 'chat' && (
            <ChatTab
              messages={messages}
              loading={messagesLoading}
              onSendMessage={handleSendMessage}
              onlineUsers={onlineUsers}
              user={user}
            />
          )}

          {activeTab === 'events' && (
            <EventsTab user={user} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CommunityPage;
