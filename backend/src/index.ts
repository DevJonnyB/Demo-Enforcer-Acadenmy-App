import { createServer } from 'http';
import { Server } from 'socket.io';

import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';

const bootstrap = async () => {
  await connectDatabase();

  const app = createApp();
  const server = createServer(app);

  // Configurar Socket.IO
  const io = new Server(server, {
    cors: {
      origin: env.frontendAllowedOrigins,
      credentials: true,
    },
  });

  // Eventos de Socket.IO
  io.on('connection', (socket) => {
    console.log(`✅ Cliente conectado: ${socket.id}`);

    // Usuario se une a la comunidad
    socket.on('join-community', (data: { userId: string; userName: string }) => {
      socket.join('community-global');
      socket.data.userId = data.userId;
      socket.data.userName = data.userName;
      
      // Notificar a otros usuarios
      socket.to('community-global').emit('user-joined', {
        userId: data.userId,
        userName: data.userName,
      });
      
      console.log(`👤 ${data.userName} se unió a la comunidad`);
    });

    // Nuevo mensaje en el chat
    socket.on('chat-message', (message: any) => {
      io.to('community-global').emit('new-chat-message', message);
    });

    // Nuevo post creado
    socket.on('new-post', (post: any) => {
      io.to('community-global').emit('post-created', post);
    });

    // Nuevo comentario
    socket.on('new-comment', (data: { postId: string; comment: any }) => {
      io.to('community-global').emit('comment-added', data);
    });

    // Reacción agregada/removida
    socket.on('reaction-toggle', (data: { targetType: string; targetId: string; liked: boolean }) => {
      io.to('community-global').emit('reaction-updated', data);
    });

    // Usuario está escribiendo
    socket.on('typing', (data: { userName: string }) => {
      socket.to('community-global').emit('user-typing', data);
    });

    // Desconexión
    socket.on('disconnect', () => {
      if (socket.data.userName) {
        socket.to('community-global').emit('user-left', {
          userId: socket.data.userId,
          userName: socket.data.userName,
        });
        console.log(`👋 ${socket.data.userName} salió de la comunidad`);
      }
    });
  });

  server.listen(env.port, () => {
    console.info(`🚀 API ready on port ${env.port}`);
    console.info(`🔌 Socket.IO ready for real-time connections`);
  });
};

bootstrap().catch((error) => {
  console.error('Failed to start backend', error);
  process.exit(1);
});
