import { useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { profileService } from '@/lib/profileService';
import { signOut } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes
const ACTIVITY_UPDATE_INTERVAL = 5 * 60 * 1000; // 5 minutes

export const useSessionManager = () => {
  const { user } = useAuth();

  // Update session activity
  const updateActivity = useCallback(async () => {
    if (user) {
      await profileService.updateSessionActivity(user.id);
    }
  }, [user]);

  // Auto-logout after inactivity
  const handleInactivity = useCallback(async () => {
    toast({
      title: "Session Expired",
      description: "You've been logged out due to inactivity.",
      variant: "destructive"
    });
    await signOut();
  }, []);

  useEffect(() => {
    if (!user) return;

    let inactivityTimer: NodeJS.Timeout;
    let activityUpdateTimer: NodeJS.Timeout;

    // Reset inactivity timer
    const resetInactivityTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(handleInactivity, INACTIVITY_TIMEOUT);
    };

    // Update session activity periodically
    const startActivityUpdates = () => {
      activityUpdateTimer = setInterval(updateActivity, ACTIVITY_UPDATE_INTERVAL);
    };

    // Activity event listeners
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    const handleActivity = () => {
      resetInactivityTimer();
    };

    // Add event listeners
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    // Initialize timers
    resetInactivityTimer();
    startActivityUpdates();
    updateActivity(); // Initial activity update

    // Cleanup function
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
      clearTimeout(inactivityTimer);
      clearInterval(activityUpdateTimer);
    };
  }, [user, handleInactivity, updateActivity]);

  return { updateActivity };
};