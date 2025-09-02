import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Star, Clock, User, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import ProgressRing from '@/components/ui/progress-ring';

interface Course {
  id: string;
  title: string;
  instructor: string;
  rating: number;
  progress: number;
  totalLessons: number;
  thumbnail: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  enrolled: boolean;
}

interface CourseCardProps {
  course: Course;
  viewMode: 'grid' | 'list';
  onContinue?: (courseId: string) => void;
  onEnroll?: (courseId: string) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({
  course,
  viewMode,
  onContinue,
  onEnroll
}) => {
  const progressPercentage = (course.progress / course.totalLessons) * 100;
  
  const difficultyColors = {
    Beginner: 'bg-gradient-success text-success-foreground',
    Intermediate: 'bg-gradient-warning text-warning-foreground', 
    Advanced: 'bg-gradient-primary text-primary-foreground'
  };

  if (viewMode === 'list') {
    return (
      <Card className="shadow-card hover:shadow-hover transition-all duration-300">
        <CardContent className="p-6">
          <div className="grid grid-cols-12 gap-4 items-center">
            <div className="col-span-8">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">{course.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {course.instructor}
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-warning text-warning" />
                      {course.rating}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {course.estimatedHours}h
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{course.category}</Badge>
                    <Badge className={cn("text-xs", difficultyColors[course.difficulty])}>
                      {course.difficulty}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="col-span-2">
              {course.enrolled && (
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-1">Progress</div>
                  <ProgressRing progress={progressPercentage} size="sm">
                    <span className="text-xs font-semibold">{Math.round(progressPercentage)}%</span>
                  </ProgressRing>
                </div>
              )}
            </div>
            
            <div className="col-span-2">
              {course.enrolled ? (
                <Button 
                  onClick={() => onContinue?.(course.id)}
                  className="w-full bg-gradient-primary hover:opacity-90"
                >
                  Continue
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  onClick={() => onEnroll?.(course.id)}
                  className="w-full"
                >
                  Enroll
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="group shadow-card hover:shadow-hover transition-all duration-300 overflow-hidden">
      <CardHeader className="p-0">
        <div className="aspect-video bg-gradient-primary/10 flex items-center justify-center relative overflow-hidden">
          <BookOpen className="h-12 w-12 text-primary/60" />
          {course.enrolled && (
            <div className="absolute top-4 right-4">
              <ProgressRing progress={progressPercentage} size="sm">
                <span className="text-xs font-semibold">{Math.round(progressPercentage)}%</span>
              </ProgressRing>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-4 space-y-3">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors">
            {course.title}
          </h3>
          
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            {course.instructor}
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Star className="h-4 w-4 fill-warning text-warning" />
              {course.rating}
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-4 w-4" />
              {course.estimatedHours}h
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary">{course.category}</Badge>
          <Badge className={cn("text-xs", difficultyColors[course.difficulty])}>
            {course.difficulty}
          </Badge>
        </div>

        {course.enrolled && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{course.progress} of {course.totalLessons} lessons</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0">
        {course.enrolled ? (
          <Button 
            onClick={() => onContinue?.(course.id)}
            className="w-full bg-gradient-primary hover:opacity-90"
          >
            Continue Learning
          </Button>
        ) : (
          <Button 
            variant="outline" 
            onClick={() => onEnroll?.(course.id)}
            className="w-full"
          >
            Enroll Now
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default CourseCard;