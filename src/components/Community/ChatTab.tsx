// src/components/Community/ChatTab.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { PaperAirplaneIcon, UserIcon } from '@heroicons/react/24/outline';
import { CommunityMessage } from '../../services/communityService';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface ChatTabProps {
  messages: CommunityMessage[];
  loading: boolean;
  onSendMessage: (content: string) => void;
  onlineUsers: Array<{ userId: string; userName: string }>;
  user: any;
}

export const ChatTab: React.FC<ChatTabProps> = ({
  messages,
  loading,
  onSendMessage,
  onlineUsers,
  user,
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    onSendMessage(inputMessage.trim());
    setInputMessage('');
  };

  return (
    <motion.div
      key="chat"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="grid grid-cols-1 lg:grid-cols-4 gap-6"
    >
      {/* Chat Messages */}
      <div className="lg:col-span-3 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <h3 className="text-white font-semibold">Chat Global</h3>
          <p className="text-sm text-gray-400">
            {onlineUsers.length} {onlineUsers.length === 1 ? 'persona conectada' : 'personas conectadas'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 h-[500px]">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-700 border-t-[#E05A2A]" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              No hay mensajes aún. ¡Sé el primero en escribir!
            </div>
          ) : (
            messages.map((message) => {
              const isOwnMessage = message.author_id === user?.id;

              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${isOwnMessage ? 'flex-row-reverse' : ''}`}
                >
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#E05A2A] to-[#FFD700] flex items-center justify-center text-white font-bold text-sm">
                      {message.author_name[0].toUpperCase()}
                    </div>
                  </div>

                  <div className={`flex-1 max-w-md ${isOwnMessage ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div className={`flex items-center gap-2 mb-1 ${isOwnMessage ? 'flex-row-reverse' : ''}`}>
                      <span className="text-sm font-medium text-white">{message.author_name}</span>
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(message.created_at), { addSuffix: true, locale: es })}
                      </span>
                    </div>

                    <div
                      className={`px-4 py-2 rounded-lg ${
                        isOwnMessage
                          ? 'bg-gradient-to-r from-[#E05A2A] to-[#FFD700] text-white'
                          : 'bg-gray-700 text-gray-200'
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-gray-700">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#E05A2A] focus:ring-1 focus:ring-[#E05A2A] outline-none"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="px-6 py-3 bg-gradient-to-r from-[#E05A2A] to-[#FFD700] text-white rounded-lg hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PaperAirplaneIcon className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>

      {/* Online Users */}
      <div className="lg:col-span-1 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <UserIcon className="w-5 h-5" />
          En línea ({onlineUsers.length})
        </h3>

        <div className="space-y-3">
          {onlineUsers.map((user) => (
            <div key={user.userId} className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#E05A2A] to-[#FFD700] flex items-center justify-center text-white font-bold text-sm">
                  {user.userName[0].toUpperCase()}
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-800 rounded-full" />
              </div>
              <span className="text-white text-sm">{user.userName}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
