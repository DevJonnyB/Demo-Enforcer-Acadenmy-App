import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Users, Filter } from 'lucide-react';
import { coursesData } from '../../../data/coursesData';
import { mongo } from '../../../lib/mongo';

interface Post {
  id: string;
  courseId: number;
  content: string;
  author: string;
  createdAt: string;
  replies: number;
}

export const StudentComunidadTab: React.FC = () => {
  const [forumFilter, setForumFilter] = useState<'todos' | 'mis-cursos'>('todos');
  const [newPost, setNewPost] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<string>('');

  // Mock posts (replace with Mongo query in future)
  const posts = useMemo<Post[]>(() => {
    const base = coursesData.slice(0, 6).map((c, i) => ({
      id: `${c.id}-${i}`,
      courseId: c.id,
      content: `Conversación sobre ${c.title}`,
      author: i % 2 === 0 ? 'Compañero' : 'Instructor',
      createdAt: new Date(Date.now() - i * 3600_000).toISOString(),
      replies: (i + 1) * 2,
    }));
    return base;
  }, []);

  const visiblePosts = useMemo(() => {
    if (forumFilter === 'todos') return posts;
    const myCourseIds = new Set<number>(coursesData.slice(0, 4).map((c) => c.id));
    return posts.filter((p) => myCourseIds.has(p.courseId));
  }, [forumFilter, posts]);

  const handlePublish = async () => {
    if (!newPost.trim()) return;
    // Optional: persist to Mongo (example schema: forum_posts)
    try {
      if (selectedCourse) {
        await mongo.from('forum_posts').insert({
          course_id: selectedCourse,
          content: newPost,
        });
      }
    } catch (_e) {
      // swallow errors in mock mode
    }
    setNewPost('');
  };

  return (
    <div className="space-y-6">
      {/* Composer */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <Users className="w-4 h-4" />
            <span>Publica en la comunidad</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              className="bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 text-gray-700 dark:text-gray-300"
              value={forumFilter}
              onChange={(e) => setForumFilter(e.target.value as any)}
            >
              <option value="todos">Todos</option>
              <option value="mis-cursos">Mis cursos</option>
            </select>
            <select
              className="bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 text-gray-700 dark:text-gray-300"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="">Selecciona curso</option>
              {coursesData.slice(0, 8).map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Comparte una pregunta, duda o experiencia..."
            className="w-full min-h-24 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 p-3 text-sm text-gray-900 dark:text-gray-100"
          />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <button className="px-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-200 inline-flex items-center gap-2">
            <Paperclip className="w-4 h-4" /> Adjuntar
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handlePublish}
            className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4" /> Publicar
          </motion.button>
        </div>
      </div>

      {/* Feed */}
      <div className="space-y-3">
        <AnimatePresence>
          {visiblePosts.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4"
            >
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>Por {p.author}</span>
                <span>{new Date(p.createdAt).toLocaleString('es-MX')}</span>
              </div>
              <p className="mt-2 text-gray-900 dark:text-gray-100 text-sm">{p.content}</p>
              <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                {p.replies} respuestas
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudentComunidadTab;
