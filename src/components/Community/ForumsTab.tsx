// src/components/Community/ForumsTab.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FireIcon,
  ClockIcon,
  EyeIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { CommunityPost } from '../../services/communityService';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface ForumsTabProps {
  posts: CommunityPost[];
  loading: boolean;
  filter: 'all' | 'hot' | 'popular';
  onFilterChange: (filter: 'all' | 'hot' | 'popular') => void;
  onCreatePost: (data: { title: string; content: string; tags?: string[] }) => void;
  onToggleReaction: (targetType: 'post' | 'comment', targetId: string) => void;
  showComposer: boolean;
  setShowComposer: (show: boolean) => void;
  user: any;
}

export const ForumsTab: React.FC<ForumsTabProps> = ({
  posts,
  loading,
  filter,
  onFilterChange,
  onCreatePost,
  onToggleReaction,
  showComposer,
  setShowComposer,
  user,
}) => {
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    onCreatePost({
      title: newPostTitle.trim(),
      content: newPostContent.trim(),
      tags: [],
    });

    setNewPostTitle('');
    setNewPostContent('');
  };

  return (
    <motion.div
      key="forums"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Filters */}
      <div className="flex gap-4 items-center justify-between">
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'Todos', icon: ClockIcon },
            { id: 'hot', label: 'Populares', icon: FireIcon },
            { id: 'popular', label: 'Más vistos', icon: EyeIcon },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => onFilterChange(f.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === f.id
                  ? 'bg-[#E05A2A] text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <f.icon className="w-4 h-4" />
              {f.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowComposer(!showComposer)}
          className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-[#E05A2A] to-[#FFD700] text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
        >
          <PlusIcon className="w-5 h-5" />
          Nuevo Post
        </button>
      </div>

      {/* New Post Composer */}
      {showComposer && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-gray-800 rounded-xl p-6 border border-gray-700"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={newPostTitle}
              onChange={(e) => setNewPostTitle(e.target.value)}
              placeholder="Título del post"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#E05A2A] focus:ring-1 focus:ring-[#E05A2A] outline-none"
            />
            <textarea
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              placeholder="¿Qué quieres compartir con la comunidad?"
              rows={5}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#E05A2A] focus:ring-1 focus:ring-[#E05A2A] outline-none resize-none"
            />
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!newPostTitle.trim() || !newPostContent.trim()}
                className="px-6 py-2 bg-gradient-to-r from-[#E05A2A] to-[#FFD700] text-white rounded-lg hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Publicar
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Posts List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-700 border-t-[#E05A2A]" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 bg-gray-800/50 rounded-xl border border-gray-700">
            <ChatBubbleLeftIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No hay posts aún. ¡Sé el primero en publicar!</p>
          </div>
        ) : (
          posts.map((post) => (
            <motion.div
              key={post.id}
              whileHover={{ scale: 1.01 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-[#E05A2A] transition-colors"
            >
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#E05A2A] to-[#FFD700] flex items-center justify-center text-white font-bold">
                    {post.author_name[0].toUpperCase()}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-white font-semibold">{post.author_name}</h3>
                    {post.course_name && (
                      <span className="px-3 py-1 bg-[#E05A2A]/20 text-[#E05A2A] text-xs rounded-full">
                        {post.course_name}
                      </span>
                    )}
                    {post.is_hot && (
                      <span className="flex items-center gap-1 text-orange-500 text-xs">
                        <FireIcon className="w-4 h-4" />
                        Hot
                      </span>
                    )}
                    <span className="text-gray-500 text-sm ml-auto">
                      {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: es })}
                    </span>
                  </div>

                  <h4 className="text-xl font-bold text-white mb-2">{post.title}</h4>
                  <p className="text-gray-400 mb-4 line-clamp-3">{post.content}</p>

                  <div className="flex items-center gap-6 text-sm">
                    <button
                      onClick={() => onToggleReaction('post', post.id)}
                      className="flex items-center gap-2 text-gray-400 hover:text-pink-500 transition-colors"
                    >
                      {post.likes_count > 0 ? (
                        <HeartSolidIcon className="w-5 h-5 text-pink-500" />
                      ) : (
                        <HeartIcon className="w-5 h-5" />
                      )}
                      <span>{post.likes_count}</span>
                    </button>

                    <div className="flex items-center gap-2 text-gray-400">
                      <ChatBubbleLeftIcon className="w-5 h-5" />
                      <span>{post.comments_count}</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-400">
                      <EyeIcon className="w-5 h-5" />
                      <span>{post.views}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};
