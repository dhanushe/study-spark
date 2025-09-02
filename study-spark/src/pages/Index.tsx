import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, Users, TrendingUp, Award } from 'lucide-react';
import heroBanner from '@/assets/hero-banner.jpg';

const Index = () => {
  const { user, loading } = useAuth();

  // Redirect to dashboard if already authenticated
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={heroBanner} 
            alt="StudySpark learning platform"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        <div className="relative container mx-auto px-4 py-16 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <h1 className="text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                StudySpark
              </h1>
              <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
                Transform your learning journey with intelligent progress tracking, 
                assignment management, and personalized analytics designed for modern students.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                asChild 
                size="lg" 
                className="bg-gradient-primary hover:opacity-90 text-lg px-8 py-6"
              >
                <Link to="/auth">Get Started Free</Link>
              </Button>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                Watch Demo
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Everything you need to excel</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            StudySpark provides all the tools you need to track your progress, 
            manage assignments, and achieve your learning goals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="shadow-card hover:shadow-hover transition-all duration-300">
            <CardHeader>
              <div className="p-3 rounded-full bg-gradient-primary w-fit">
                <BookOpen className="h-6 w-6 text-primary-foreground" />
              </div>
              <CardTitle>Course Tracking</CardTitle>
              <CardDescription>
                Monitor your progress across all courses with beautiful visual indicators
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-all duration-300">
            <CardHeader>
              <div className="p-3 rounded-full bg-gradient-success w-fit">
                <Users className="h-6 w-6 text-success-foreground" />
              </div>
              <CardTitle>Assignment Management</CardTitle>
              <CardDescription>
                Never miss a deadline with smart assignment tracking and reminders
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-all duration-300">
            <CardHeader>
              <div className="p-3 rounded-full bg-gradient-warning w-fit">
                <TrendingUp className="h-6 w-6 text-warning-foreground" />
              </div>
              <CardTitle>Progress Analytics</CardTitle>
              <CardDescription>
                Visualize your learning journey with detailed charts and insights
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-all duration-300">
            <CardHeader>
              <div className="p-3 rounded-full bg-gradient-achievement w-fit">
                <Award className="h-6 w-6 text-warning-foreground" />
              </div>
              <CardTitle>Achievements</CardTitle>
              <CardDescription>
                Earn badges and celebrate milestones as you progress through your studies
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-3xl font-bold">Ready to spark your learning?</h2>
          <p className="text-muted-foreground">
            Join thousands of students who are already using StudySpark to achieve their academic goals.
          </p>
          <Button 
            asChild 
            size="lg" 
            className="bg-gradient-primary hover:opacity-90 text-lg px-8 py-6"
          >
            <Link to="/auth">Start Learning Today</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
