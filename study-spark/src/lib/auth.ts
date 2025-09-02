import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

// Simple API functions for mock backend interactions
export const apiGet = async (endpoint: string) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Mock data responses
  const mockData: Record<string, any> = {
    '/courses': [
      { 
        id: '1', 
        title: 'React Fundamentals', 
        enrolled: true, 
        instructor: 'Sarah Chen',
        rating: 4.8,
        progress: 7,
        totalLessons: 12,
        thumbnail: '/placeholder-course.jpg',
        category: 'Programming',
        difficulty: 'Beginner',
        estimatedHours: 8
      },
      {
        id: '2',
        title: 'Advanced TypeScript',
        enrolled: true,
        instructor: 'David Rodriguez',
        rating: 4.9,
        progress: 3,
        totalLessons: 15,
        thumbnail: '/placeholder-course.jpg',
        category: 'Programming', 
        difficulty: 'Advanced',
        estimatedHours: 12
      },
      {
        id: '3',
        title: 'UI/UX Design Principles',
        enrolled: false,
        instructor: 'Emma Thompson',
        rating: 4.7,
        progress: 0,
        totalLessons: 10,
        thumbnail: '/placeholder-course.jpg',
        category: 'Design',
        difficulty: 'Intermediate',
        estimatedHours: 6
      }
    ],
    '/assignments': [
      {
        id: '1',
        courseId: '1',
        courseName: 'React Fundamentals',
        title: 'Build a Todo App',
        dueDate: '2025-09-15',
        status: 'in-progress',
        points: 100,
        description: 'Create a fully functional todo application with React hooks and local storage.'
      },
      {
        id: '2', 
        courseId: '1',
        courseName: 'React Fundamentals',
        title: 'Component State Management',
        dueDate: '2025-09-08',
        status: 'overdue',
        points: 80,
        description: 'Implement proper state management in a React component.'
      },
      {
        id: '3',
        courseId: '2',
        courseName: 'Advanced TypeScript',
        title: 'Type System Deep Dive',
        dueDate: '2025-09-20',
        status: 'not-started',
        points: 120,
        description: 'Explore advanced TypeScript features and create complex type definitions.'
      }
    ],
    '/analytics': {
      totalHours: 24,
      coursesCompleted: 2,
      coursesInProgress: 3,
      currentStreak: 7,
      longestStreak: 14,
      averageScore: 87,
      weeklyHours: [2, 4, 3, 5, 2, 4, 3],
      dailyActivity: Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        hours: Math.floor(Math.random() * 4)
      })),
      courseBreakdown: [
        { name: 'Programming', hours: 15, completed: 1 },
        { name: 'Design', hours: 6, completed: 1 },
        { name: 'Business', hours: 3, completed: 0 }
      ]
    }
  };

  return mockData[endpoint] || [];
};

export const apiPost = async (endpoint: string, data: any) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  console.log(`POST ${endpoint}:`, data);
  
  // Return success response
  return { success: true, data };
};

// Authentication functions using Supabase
export const signUp = async (email: string, password: string) => {
  // Sign up without email confirmation requirement
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Skip email confirmation by not providing emailRedirectTo
      data: {
        email_confirm: false
      }
    }
  });
  
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  
  return { error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};