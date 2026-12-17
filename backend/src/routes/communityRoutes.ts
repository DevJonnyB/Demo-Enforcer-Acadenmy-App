// back/src/routes/communityRoutes.ts
import { Router } from 'express';
import type { Request, Response } from 'express';
import { nanoid } from 'nanoid';
import { CommunityPost } from '../models/CommunityPost.js';
import { CommunityComment } from '../models/CommunityComment.js';
import { CommunityReaction } from '../models/CommunityReaction.js';
import { CommunityMessage } from '../models/CommunityMessage.js';

export const communityRouter = Router();

// ============ POSTS ============

// GET /api/community/posts - Obtener posts con filtros y paginación
communityRouter.get('/posts', async (req: Request, res: Response) => {
  const { course_id, author_id, filter = 'all', page = 1, limit = 10, search } = req.query;

  const query: any = {};
  if (course_id) query.course_id = course_id;
  if (author_id) query.author_id = author_id;
  if (search) query.$text = { $search: search as string };

  let sortOrder: any = { created_at: -1 }; // Más reciente primero
  if (filter === 'hot') {
    query.is_hot = true;
    sortOrder = { likes_count: -1, created_at: -1 };
  } else if (filter === 'popular') {
    sortOrder = { likes_count: -1, views: -1 };
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [posts, total] = await Promise.all([
    CommunityPost.find(query).sort(sortOrder).skip(skip).limit(Number(limit)).lean(),
    CommunityPost.countDocuments(query),
  ]);

  res.json({
    data: posts,
    error: null,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
});

// GET /api/community/posts/:id - Obtener post individual
communityRouter.get('/posts/:id', async (req: Request, res: Response) => {
  const post = await CommunityPost.findOne({ id: req.params.id }).lean();
  
  if (!post) {
    return res.status(404).json({ data: null, error: { message: 'Post no encontrado' } });
  }

  // Incrementar contador de vistas
  await CommunityPost.updateOne({ id: req.params.id }, { $inc: { views: 1 } });

  res.json({ data: { ...post, views: post.views + 1 }, error: null });
});

// POST /api/community/posts - Crear nuevo post
communityRouter.post('/posts', async (req: Request, res: Response) => {
  const { author_id, author_name, author_avatar, course_id, course_name, title, content, tags, attachments } = req.body;

  if (!author_id || !author_name || !title || !content) {
    return res.status(400).json({ data: null, error: { message: 'Faltan campos requeridos' } });
  }

  const newPost = new CommunityPost({
    id: nanoid(),
    author_id,
    author_name,
    author_avatar,
    course_id,
    course_name,
    title,
    content,
    tags: tags || [],
    attachments: attachments || [],
    views: 0,
    likes_count: 0,
    comments_count: 0,
    is_hot: false,
    is_pinned: false,
  });

  await newPost.save();
  res.status(201).json({ data: newPost, error: null });
});

// PUT /api/community/posts/:id - Actualizar post
communityRouter.put('/posts/:id', async (req: Request, res: Response) => {
  const { title, content, tags, attachments } = req.body;
  
  const updated = await CommunityPost.findOneAndUpdate(
    { id: req.params.id },
    { $set: { title, content, tags, attachments } },
    { new: true },
  );

  if (!updated) {
    return res.status(404).json({ data: null, error: { message: 'Post no encontrado' } });
  }

  res.json({ data: updated, error: null });
});

// DELETE /api/community/posts/:id - Eliminar post
communityRouter.delete('/posts/:id', async (req: Request, res: Response) => {
  const deleted = await CommunityPost.findOneAndDelete({ id: req.params.id });
  
  if (!deleted) {
    return res.status(404).json({ data: null, error: { message: 'Post no encontrado' } });
  }

  // Eliminar comentarios y reacciones asociados
  await Promise.all([
    CommunityComment.deleteMany({ post_id: req.params.id }),
    CommunityReaction.deleteMany({ target_type: 'post', target_id: req.params.id }),
  ]);

  res.json({ data: { success: true }, error: null });
});

// ============ COMMENTS ============

// GET /api/community/posts/:postId/comments - Obtener comentarios de un post
communityRouter.get('/posts/:postId/comments', async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const [comments, total] = await Promise.all([
    CommunityComment.find({ post_id: postId }).sort({ created_at: -1 }).skip(skip).limit(Number(limit)).lean(),
    CommunityComment.countDocuments({ post_id: postId }),
  ]);

  res.json({
    data: comments,
    error: null,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
});

// POST /api/community/posts/:postId/comments - Crear comentario
communityRouter.post('/posts/:postId/comments', async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { author_id, author_name, author_avatar, content, parent_comment_id } = req.body;

  if (!author_id || !author_name || !content) {
    return res.status(400).json({ data: null, error: { message: 'Faltan campos requeridos' } });
  }

  const newComment = new CommunityComment({
    id: nanoid(),
    post_id: postId,
    author_id,
    author_name,
    author_avatar,
    content,
    parent_comment_id,
    likes_count: 0,
  });

  await newComment.save();

  // Incrementar contador de comentarios del post
  await CommunityPost.updateOne({ id: postId }, { $inc: { comments_count: 1 } });

  res.status(201).json({ data: newComment, error: null });
});

// DELETE /api/community/comments/:id - Eliminar comentario
communityRouter.delete('/comments/:id', async (req: Request, res: Response) => {
  const comment = await CommunityComment.findOneAndDelete({ id: req.params.id });
  
  if (!comment) {
    return res.status(404).json({ data: null, error: { message: 'Comentario no encontrado' } });
  }

  // Decrementar contador de comentarios del post
  await CommunityPost.updateOne({ id: comment.post_id }, { $inc: { comments_count: -1 } });

  // Eliminar reacciones asociadas
  await CommunityReaction.deleteMany({ target_type: 'comment', target_id: req.params.id });

  res.json({ data: { success: true }, error: null });
});

// ============ REACTIONS ============

// POST /api/community/reactions - Agregar/quitar reacción
communityRouter.post('/reactions', async (req: Request, res: Response) => {
  const { user_id, target_type, target_id, reaction_type = 'like' } = req.body;

  if (!user_id || !target_type || !target_id) {
    return res.status(400).json({ data: null, error: { message: 'Faltan campos requeridos' } });
  }

  // Verificar si ya existe la reacción
  const existing = await CommunityReaction.findOne({ user_id, target_id });

  if (existing) {
    // Si existe, la eliminamos (toggle)
    await CommunityReaction.deleteOne({ id: existing.id });

    // Decrementar contador
    if (target_type === 'post') {
      await CommunityPost.updateOne({ id: target_id }, { $inc: { likes_count: -1 } });
    } else {
      await CommunityComment.updateOne({ id: target_id }, { $inc: { likes_count: -1 } });
    }

    return res.json({ data: { action: 'removed', liked: false }, error: null });
  }

  // Crear nueva reacción
  const newReaction = new CommunityReaction({
    id: nanoid(),
    user_id,
    target_type,
    target_id,
    reaction_type,
  });

  await newReaction.save();

  // Incrementar contador
  if (target_type === 'post') {
    await CommunityPost.updateOne({ id: target_id }, { $inc: { likes_count: 1 } });
  } else {
    await CommunityComment.updateOne({ id: target_id }, { $inc: { likes_count: 1 } });
  }

  res.status(201).json({ data: { action: 'added', liked: true, reaction: newReaction }, error: null });
});

// GET /api/community/reactions/user/:userId - Obtener reacciones de un usuario
communityRouter.get('/reactions/user/:userId', async (req: Request, res: Response) => {
  const reactions = await CommunityReaction.find({ user_id: req.params.userId }).lean();
  res.json({ data: reactions, error: null });
});

// ============ CHAT MESSAGES ============

// GET /api/community/messages - Obtener mensajes recientes del chat global
communityRouter.get('/messages', async (req: Request, res: Response) => {
  const { limit = 50 } = req.query;

  const messages = await CommunityMessage.find()
    .sort({ created_at: -1 })
    .limit(Number(limit))
    .lean();

  res.json({ data: messages.reverse(), error: null }); // Más antiguo primero para el chat
});

// POST /api/community/messages - Enviar mensaje al chat global
communityRouter.post('/messages', async (req: Request, res: Response) => {
  const { author_id, author_name, author_avatar, content, message_type = 'text', attachment_url } = req.body;

  if (!author_id || !author_name || !content) {
    return res.status(400).json({ data: null, error: { message: 'Faltan campos requeridos' } });
  }

  const newMessage = new CommunityMessage({
    id: nanoid(),
    author_id,
    author_name,
    author_avatar,
    content,
    message_type,
    attachment_url,
  });

  await newMessage.save();
  res.status(201).json({ data: newMessage, error: null });
});

// ============ ESTADÍSTICAS ============

// GET /api/community/stats - Estadísticas generales de la comunidad
communityRouter.get('/stats', async (_req: Request, res: Response) => {
  const [totalPosts, totalComments, totalMessages] = await Promise.all([
    CommunityPost.countDocuments(),
    CommunityComment.countDocuments(),
    CommunityMessage.countDocuments(),
  ]);

  res.json({
    data: {
      total_posts: totalPosts,
      total_comments: totalComments,
      total_messages: totalMessages,
      total_interactions: totalPosts + totalComments + totalMessages,
    },
    error: null,
  });
});
