// src/hooks/useCommunitySocket.ts
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:4000';

export const useCommunitySocket = (userId?: string, userName?: string) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Array<{ userId: string; userName: string }>>([]);

  useEffect(() => {
    if (!userId || !userName) return;

    // Crear conexión Socket.IO
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Socket.IO conectado');
      setIsConnected(true);
      
      // Unirse a la comunidad global
      socket.emit('join-community', { userId, userName });
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket.IO desconectado');
      setIsConnected(false);
    });

    socket.on('user-joined', (data: { userId: string; userName: string }) => {
      console.log(`👤 ${data.userName} se unió`);
      setOnlineUsers((prev) => [...prev, data]);
    });

    socket.on('user-left', (data: { userId: string; userName: string }) => {
      console.log(`👋 ${data.userName} salió`);
      setOnlineUsers((prev) => prev.filter((u) => u.userId !== data.userId));
    });

    return () => {
      socket.disconnect();
    };
  }, [userId, userName]);

  const emit = (event: string, data: any) => {
    socketRef.current?.emit(event, data);
  };

  const on = (event: string, callback: (...args: any[]) => void) => {
    socketRef.current?.on(event, callback);
  };

  const off = (event: string, callback?: (...args: any[]) => void) => {
    socketRef.current?.off(event, callback);
  };

  return {
    socket: socketRef.current,
    isConnected,
    onlineUsers,
    emit,
    on,
    off,
  };
};
