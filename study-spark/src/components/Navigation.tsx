import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  BookOpen, 
  FileText, 
  BarChart3, 
  Home,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useSessionManager } from '@/hooks/useSessionManager';
import { signOut } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';

const Navigation = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Initialize session management
  useSessionManager();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
    }
  };

  if (!user) return null;

  const navItems = [
    { href: '/', icon: Home, label: 'Dashboard' },
    { href: '/assignments', icon: FileText, label: 'Assignments' },
    { href: '/analytics', icon: BarChart3, label: 'Analytics' },
    { href: '/profile', icon: UserIcon, label: 'Profile' }
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center space-x-6">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            to={href}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm font-medium",
              location.pathname === href 
                ? "text-primary bg-primary/10" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </Link>
        ))}
        <Button variant="ghost" onClick={handleSignOut} className="flex items-center gap-2">
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </Button>
      </nav>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t md:hidden z-50">
        <div className="flex items-center justify-between py-2 px-2">
          {navItems.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              to={href}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors flex-1",
                location.pathname === href 
                  ? "text-primary bg-primary/10" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
};

export default Navigation;