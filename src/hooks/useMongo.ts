import { useState, useEffect } from 'react';
import { mongo, dbHelpers } from '../lib/mongo';
import type { User, Course, Enrollment, Forum, UserProfile } from '../lib/mongo';

// Hook for managing user authentication with Mongo
export const useMongoAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    mongo.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = mongo.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          setUser(null);
          setUserProfile(null);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const userData = await dbHelpers.getUserById(userId);
      setUser(userData);
      setUserProfile(userData.user_profiles?.[0] || null);
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, nombre: string, rol: 'estudiante' | 'instructor' = 'estudiante') => {
    const data = await dbHelpers.signUp(email, password, { nombre, rol });
    return data;
  };

  const signIn = async (email: string, password: string) => {
    const data = await dbHelpers.signIn(email, password);
    return data;
  };

  const signOut = async () => {
    await dbHelpers.signOut();
    setUser(null);
    setUserProfile(null);
  };

  return {
    user,
    userProfile,
    loading,
    signUp,
    signIn,
    signOut
  };
};

// Hook for managing courses
export const useCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await dbHelpers.getCoursesWithInstructor();
      setCourses(data || []);
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  return {
    courses,
    loading,
    refetch: loadCourses
  };
};

// Hook for managing user enrollments
export const useEnrollments = (userId?: string) => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadEnrollments();
    }
  }, [userId]);

  const loadEnrollments = async () => {
    if (!userId) return;

    try {
      const data = await dbHelpers.getUserEnrollments(userId);
      setEnrollments(data || []);
    } catch (error) {
      console.error('Error loading enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  const enrollInCourse = async (courseId: string) => {
    if (!userId) throw new Error('User not authenticated');

    try {
      const enrollment = await dbHelpers.createEnrollment(userId, courseId);
      setEnrollments(prev => [...prev, enrollment]);
      return enrollment;
    } catch (error) {
      console.error('Error enrolling in course:', error);
      throw error;
    }
  };

  const updateProgress = async (courseId: string, progress: number) => {
    if (!userId) throw new Error('User not authenticated');

    try {
      const updatedEnrollment = await dbHelpers.updateProgress(userId, courseId, progress);
      setEnrollments(prev => 
        prev.map(e => 
          e.course_id === courseId ? { ...e, progreso: progress } : e
        )
      );
      return updatedEnrollment;
    } catch (error) {
      console.error('Error updating progress:', error);
      throw error;
    }
  };

  return {
    enrollments,
    loading,
    enrollInCourse,
    updateProgress,
    refetch: loadEnrollments
  };
};

// Hook for managing course forums
export const useForums = (courseId?: string) => {
  const [forums, setForums] = useState<Forum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (courseId) {
      loadForums();
    }
  }, [courseId]);

  const loadForums = async () => {
    if (!courseId) return;

    try {
      const data = await dbHelpers.getCourseForums(courseId);
      setForums(data || []);
    } catch (error) {
      console.error('Error loading forums:', error);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (userId: string, mensaje: string) => {
    if (!courseId) throw new Error('Course ID required');

    try {
      const post = await dbHelpers.createForumPost(courseId, userId, mensaje);
      setForums(prev => [post, ...prev]);
      return post;
    } catch (error) {
      console.error('Error creating forum post:', error);
      throw error;
    }
  };

  return {
    forums,
    loading,
    createPost,
    refetch: loadForums
  };
};

// Hook for real-time subscriptions
export const useRealtimeSubscription = (table: string, callback: (payload: any) => void) => {
  useEffect(() => {
    const subscription = mongo
      .channel(`public:${table}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table }, 
        callback
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [table, callback]);
};