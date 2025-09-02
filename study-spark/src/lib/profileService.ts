import { supabase } from '@/integrations/supabase/client';

// Profile types
export interface UserProfile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface LearningPreferences {
  id: string;
  email_notifications: boolean;
  push_notifications: boolean;
  assignment_reminders: boolean;
  course_updates: boolean;
  preferred_study_time: 'morning' | 'afternoon' | 'evening' | 'night';
  study_streak_goals: number;
  daily_study_goal_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface UserSession {
  id: string;
  user_id: string;
  session_token: string;
  last_activity: string;
  expires_at: string;
  created_at: string;
}

// Profile service functions
export const profileService = {
  // Get user profile
  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
    return data;
  },

  // Update user profile
  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error updating profile:', error);
      return null;
    }
    return data;
  },

  // Get learning preferences
  async getLearningPreferences(userId: string): Promise<LearningPreferences | null> {
    const { data, error } = await supabase
      .from('learning_preferences')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching learning preferences:', error);
      return null;
    }
    return data as LearningPreferences;
  },

  // Update learning preferences
  async updateLearningPreferences(userId: string, updates: Partial<LearningPreferences>): Promise<LearningPreferences | null> {
    const { data, error } = await supabase
      .from('learning_preferences')
      .update(updates)
      .eq('id', userId)
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error updating learning preferences:', error);
      return null;
    }
    return data as LearningPreferences;
  },

  // Upload avatar
  async uploadAvatar(userId: string, file: File): Promise<string | null> {
    try {
      // Generate a unique filename with timestamp
      const timestamp = Date.now();
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/avatar-${timestamp}.${fileExt}`;
      
      // Upload file to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Error uploading file:', uploadError);
        return null;
      }

      // Get the public URL for the uploaded file
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const avatarUrl = urlData.publicUrl;
      
      // Update profile with new avatar URL
      await this.updateProfile(userId, { avatar_url: avatarUrl });
      
      return avatarUrl;
    } catch (error) {
      console.error('Error uploading avatar:', error);
      return null;
    }
  },

  // Session management
  async createSession(userId: string): Promise<UserSession | null> {
    const sessionToken = crypto.randomUUID();
    
    const { data, error } = await supabase
      .from('user_sessions')
      .insert({
        user_id: userId,
        session_token: sessionToken,
        last_activity: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating session:', error);
      return null;
    }
    return data;
  },

  async updateSessionActivity(userId: string): Promise<void> {
    await supabase
      .from('user_sessions')
      .update({ last_activity: new Date().toISOString() })
      .eq('user_id', userId);
  },

  async getActiveSessions(userId: string): Promise<UserSession[]> {
    const { data, error } = await supabase
      .from('user_sessions')
      .select('*')
      .eq('user_id', userId)
      .gt('expires_at', new Date().toISOString())
      .order('last_activity', { ascending: false });

    if (error) {
      console.error('Error fetching sessions:', error);
      return [];
    }
    return data || [];
  },

  async deleteSession(sessionId: string): Promise<void> {
    await supabase
      .from('user_sessions')
      .delete()
      .eq('id', sessionId);
  }
};