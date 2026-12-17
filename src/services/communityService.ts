// src/services/communityService.ts
const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api').replace(/\/$/, '');

export interface CommunityPost {
  id: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  course_id?: string;
  course_name?: string;
  title: string;
  content: string;
  attachments: Array<{
    type: 'image' | 'video' | 'document';
    url: string;
    name: string;
  }>;
  views: number;
  likes_count: number;
  comments_count: number;
  is_hot: boolean;
  is_pinned: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface CommunityComment {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  content: string;
  parent_comment_id?: string;
  likes_count: number;
  created_at: string;
  updated_at: string;
}

export interface CommunityMessage {
  id: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  content: string;
  message_type: 'text' | 'image' | 'file';
  attachment_url?: string;
  created_at: string;
}

export const communityService = {
  // ============ POSTS ============
  async getPosts(params?: {
    course_id?: string;
    author_id?: string;
    filter?: 'all' | 'hot' | 'popular';
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const queryParams = new URLSearchParams();
    if (params?.course_id) queryParams.append('course_id', params.course_id);
    if (params?.author_id) queryParams.append('author_id', params.author_id);
    if (params?.filter) queryParams.append('filter', params.filter);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);

    const response = await fetch(`${API_BASE_URL}/community/posts?${queryParams}`, {
      credentials: 'include',
    });
    return response.json();
  },

  async getPost(id: string) {
    const response = await fetch(`${API_BASE_URL}/community/posts/${id}`, {
      credentials: 'include',
    });
    return response.json();
  },

  async createPost(data: {
    author_id: string;
    author_name: string;
    author_avatar?: string;
    course_id?: string;
    course_name?: string;
    title: string;
    content: string;
    tags?: string[];
    attachments?: any[];
  }) {
    const response = await fetch(`${API_BASE_URL}/community/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async updatePost(id: string, data: { title?: string; content?: string; tags?: string[]; attachments?: any[] }) {
    const response = await fetch(`${API_BASE_URL}/community/posts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async deletePost(id: string) {
    const response = await fetch(`${API_BASE_URL}/community/posts/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return response.json();
  },

  // ============ COMMENTS ============
  async getComments(postId: string, params?: { page?: number; limit?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await fetch(`${API_BASE_URL}/community/posts/${postId}/comments?${queryParams}`, {
      credentials: 'include',
    });
    return response.json();
  },

  async createComment(
    postId: string,
    data: {
      author_id: string;
      author_name: string;
      author_avatar?: string;
      content: string;
      parent_comment_id?: string;
    },
  ) {
    const response = await fetch(`${API_BASE_URL}/community/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async deleteComment(id: string) {
    const response = await fetch(`${API_BASE_URL}/community/comments/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return response.json();
  },

  // ============ REACTIONS ============
  async toggleReaction(data: {
    user_id: string;
    target_type: 'post' | 'comment';
    target_id: string;
    reaction_type?: 'like' | 'love' | 'celebrate' | 'insightful';
  }) {
    const response = await fetch(`${API_BASE_URL}/community/reactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async getUserReactions(userId: string) {
    const response = await fetch(`${API_BASE_URL}/community/reactions/user/${userId}`, {
      credentials: 'include',
    });
    return response.json();
  },

  // ============ MESSAGES ============
  async getMessages(limit = 50) {
    const response = await fetch(`${API_BASE_URL}/community/messages?limit=${limit}`, {
      credentials: 'include',
    });
    return response.json();
  },

  async sendMessage(data: {
    author_id: string;
    author_name: string;
    author_avatar?: string;
    content: string;
    message_type?: 'text' | 'image' | 'file';
    attachment_url?: string;
  }) {
    const response = await fetch(`${API_BASE_URL}/community/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // ============ STATS ============
  async getStats() {
    const response = await fetch(`${API_BASE_URL}/community/stats`, {
      credentials: 'include',
    });
    return response.json();
  },
};
