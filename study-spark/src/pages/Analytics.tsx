import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { apiGet } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { 
  TrendingUp, 
  Clock, 
  Target, 
  Award,
  BookOpen,
  Calendar,
  BarChart3,
  Activity,
  Flame,
  TrendingDown
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import Navigation from '@/components/Navigation';

interface AnalyticsData {
  totalHours: number;
  weeklyHours: number;
  monthlyHours: number;
  coursesCompleted: number;
  coursesInProgress: number;
  currentStreak: number;
  longestStreak: number;
  averageScore: number;
  weeklyActivity: Array<{ day: string; hours: number }>;
  monthlyTrends: Array<{ date: string; hours: number; sessions: number }>;
  courseBreakdown: Array<{ name: string; hours: number; completed: number; progress: number }>;
  completionRates: Array<{ category: string; completed: number; total: number; percentage: number }>;
  dailyHeatmap: Array<{ date: string; count: number; level: number }>;
  scoreHistory: Array<{ date: string; score: number; quiz: string }>;
}

// GitHub-style heatmap component
const HeatmapCalendar = ({ data }: { data: Array<{ date: string; count: number; level: number }> }) => {
  const getColorIntensity = (level: number) => {
    const colors = [
      'bg-muted/30',
      'bg-primary/20',
      'bg-primary/40', 
      'bg-primary/60',
      'bg-primary/80',
      'bg-primary'
    ];
    return colors[Math.min(level, colors.length - 1)];
  };

  // Generate last 12 weeks of calendar
  const weeks = [];
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 84); // 12 weeks back

  for (let week = 0; week < 12; week++) {
    const weekDays = [];
    for (let day = 0; day < 7; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + (week * 7) + day);
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayData = data.find(d => d.date === dateStr);
      
      weekDays.push({
        date: dateStr,
        count: dayData?.count || 0,
        level: dayData?.level || 0,
        day: currentDate.getDay()
      });
    }
    weeks.push(weekDays);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Daily Learning Activity</h4>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Less</span>
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4, 5].map(level => (
              <div key={level} className={`w-3 h-3 rounded-sm ${getColorIntensity(level)}`} />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>
      
      <div className="grid grid-cols-12 gap-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-rows-7 gap-1">
            {week.map((day, dayIndex) => (
              <div
                key={day.date}
                className={`w-3 h-3 rounded-sm ${getColorIntensity(day.level)} hover:ring-2 hover:ring-primary/50 cursor-pointer transition-all`}
                title={`${day.date}: ${day.count} hours studied`}
              />
            ))}
          </div>
        ))}
      </div>
      
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>12 weeks ago</span>
        <span>Today</span>
      </div>
    </div>
  );
};

const Analytics = () => {
  const { user, loading } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  // All hooks must be called before any early returns
  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user, timeRange]);

  // Redirect if not authenticated
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const loadAnalytics = async () => {
    try {
      // Mock comprehensive analytics data
      const mockData: AnalyticsData = {
        totalHours: 142,
        weeklyHours: 28,
        monthlyHours: 98,
        coursesCompleted: 8,
        coursesInProgress: 3,
        currentStreak: 12,
        longestStreak: 28,
        averageScore: 87.5,
        weeklyActivity: [
          { day: 'Mon', hours: 4.5 },
          { day: 'Tue', hours: 3.2 },
          { day: 'Wed', hours: 5.8 },
          { day: 'Thu', hours: 2.1 },
          { day: 'Fri', hours: 6.3 },
          { day: 'Sat', hours: 3.7 },
          { day: 'Sun', hours: 2.4 }
        ],
        monthlyTrends: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          hours: Math.random() * 8 + 1,
          sessions: Math.floor(Math.random() * 5) + 1
        })),
        courseBreakdown: [
          { name: 'Programming', hours: 65, completed: 4, progress: 75 },
          { name: 'Design', hours: 38, completed: 2, progress: 60 },
          { name: 'Business', hours: 24, completed: 1, progress: 45 },
          { name: 'Marketing', hours: 15, completed: 1, progress: 30 }
        ],
        completionRates: [
          { category: 'Beginner', completed: 5, total: 6, percentage: 83 },
          { category: 'Intermediate', completed: 2, total: 4, percentage: 50 },
          { category: 'Advanced', completed: 1, total: 2, percentage: 50 }
        ],
        dailyHeatmap: Array.from({ length: 84 }, (_, i) => {
          const date = new Date(Date.now() - (83 - i) * 24 * 60 * 60 * 1000);
          const count = Math.random() * 6;
          return {
            date: date.toISOString().split('T')[0],
            count,
            level: Math.floor(count)
          };
        }),
        scoreHistory: Array.from({ length: 15 }, (_, i) => ({
          date: new Date(Date.now() - (14 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          score: Math.random() * 20 + 75,
          quiz: `Quiz ${i + 1}`
        }))
      };
      
      setAnalytics(mockData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load analytics. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-background">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">No Analytics Data</h2>
          <p className="text-muted-foreground">Unable to load analytics data.</p>
        </div>
      </div>
    );
  }

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--success))', 'hsl(var(--warning))', 'hsl(var(--destructive))'];

  const achievements = [
    { name: 'Early Bird', description: 'Completed 10 lessons before 9 AM', earned: true },
    { name: 'Consistent Learner', description: 'Maintained a 7-day streak', earned: true },
    { name: 'Course Completer', description: 'Finished your first course', earned: true },
    { name: 'Speed Learner', description: 'Completed a course in under a week', earned: false },
    { name: 'Night Owl', description: 'Completed 5 lessons after 10 PM', earned: false },
    { name: 'Weekend Warrior', description: 'Studied for 4+ hours on weekend', earned: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-background pb-20 md:pb-0">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Progress Analytics</h1>
              <p className="text-muted-foreground mt-1">
                Comprehensive insights into your learning journey
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">7 days</SelectItem>
                  <SelectItem value="30d">30 days</SelectItem>
                  <SelectItem value="90d">90 days</SelectItem>
                </SelectContent>
              </Select>
              <Navigation />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Learning Dashboard Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Card className="shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-gradient-primary">
                  <Clock className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <div className="text-xl font-bold">{analytics.weeklyHours}h</div>
                  <div className="text-xs text-muted-foreground">This Week</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-gradient-secondary">
                  <Calendar className="h-4 w-4 text-secondary-foreground" />
                </div>
                <div>
                  <div className="text-xl font-bold">{analytics.monthlyHours}h</div>
                  <div className="text-xs text-muted-foreground">This Month</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-gradient-success">
                  <BookOpen className="h-4 w-4 text-success-foreground" />
                </div>
                <div>
                  <div className="text-xl font-bold">{analytics.coursesCompleted}</div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-gradient-warning">
                  <Activity className="h-4 w-4 text-warning-foreground" />
                </div>
                <div>
                  <div className="text-xl font-bold">{analytics.coursesInProgress}</div>
                  <div className="text-xs text-muted-foreground">In Progress</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-gradient-streak">
                  <Flame className="h-4 w-4 text-warning-foreground" />
                </div>
                <div>
                  <div className="text-xl font-bold">{analytics.currentStreak}</div>
                  <div className="text-xs text-muted-foreground">Day Streak</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-gradient-achievement">
                  <TrendingUp className="h-4 w-4 text-warning-foreground" />
                </div>
                <div>
                  <div className="text-xl font-bold">{analytics.averageScore.toFixed(1)}%</div>
                  <div className="text-xs text-muted-foreground">Avg Score</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Study Time Trends - Line Chart */}
              <Card className="shadow-card lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Study Time Over Last 30 Days
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analytics.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value, name) => [
                          name === 'hours' ? `${value} hours` : `${value} sessions`,
                          name === 'hours' ? 'Study Time' : 'Sessions'
                        ]}
                        labelFormatter={(label) => `Date: ${label}`}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="hours" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--primary))' }}
                        name="Study Hours"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="sessions" 
                        stroke="hsl(var(--success))" 
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--success))' }}
                        name="Study Sessions"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Course Category Hours - Bar Chart */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Hours by Course Category
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.courseBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`${value} hours`, 'Study Time']} />
                      <Bar dataKey="hours" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Completion Rate Breakdown - Pie Chart */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Completion Rate by Difficulty
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics.completionRates}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="percentage"
                        label={({ category, percentage }) => `${category}: ${percentage}%`}
                      >
                        {analytics.completionRates.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}%`, 'Completion Rate']} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Activity Heatmap */}
              <Card className="shadow-card lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Daily Learning Activity (Last 12 Weeks)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <HeatmapCalendar data={analytics.dailyHeatmap} />
                </CardContent>
              </Card>

              {/* Weekly Activity */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Weekly Study Pattern</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={analytics.weeklyActivity}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`${value} hours`, 'Study Time']} />
                      <Area 
                        type="monotone" 
                        dataKey="hours" 
                        stroke="hsl(var(--primary))" 
                        fill="hsl(var(--primary))"
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Progress by Course */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Course Progress Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.courseBreakdown.map((course, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{course.name}</span>
                          <span className="text-sm text-muted-foreground">{course.progress}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-gradient-primary h-2 rounded-full transition-all" 
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{course.completed} completed</span>
                          <span>{course.hours}h studied</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Grade Trends */}
              <Card className="shadow-card lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Quiz Score Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={analytics.scoreHistory}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip 
                        formatter={(value) => [`${Math.round(Number(value))}%`, 'Score']}
                        labelFormatter={(label) => `Date: ${label}`}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="hsl(var(--success))" 
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--success))' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Performance Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-success/10">
                    <span className="font-medium">Current Streak</span>
                    <Badge className="bg-gradient-success">{analytics.currentStreak} days</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-primary/10">
                    <span className="font-medium">Longest Streak</span>
                    <Badge className="bg-gradient-primary">{analytics.longestStreak} days</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-warning/10">
                    <span className="font-medium">Average Score</span>
                    <Badge className="bg-gradient-warning">{analytics.averageScore.toFixed(1)}%</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="font-medium">Total Hours</span>
                    <Badge variant="outline">{analytics.totalHours}h</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Completion Statistics */}
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Completion Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.completionRates.map((rate, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{rate.category}</span>
                          <span className="text-sm">{rate.completed}/{rate.total}</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="h-2 rounded-full transition-all"
                            style={{ 
                              width: `${rate.percentage}%`,
                              backgroundColor: COLORS[index % COLORS.length]
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Learning Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {achievements.map((achievement, index) => (
                    <div 
                      key={index}
                      className={`p-4 rounded-lg border ${
                        achievement.earned 
                          ? 'bg-gradient-success/10 border-success/20' 
                          : 'bg-muted/50 border-muted'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          achievement.earned 
                            ? 'bg-gradient-success' 
                            : 'bg-muted'
                        }`}>
                          <Award className={`h-4 w-4 ${
                            achievement.earned 
                              ? 'text-success-foreground' 
                              : 'text-muted-foreground'
                          }`} />
                        </div>
                        <div>
                          <h4 className="font-semibold">{achievement.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {achievement.description}
                          </p>
                        </div>
                      </div>
                      {achievement.earned && (
                        <Badge className="mt-2 bg-gradient-success text-success-foreground">
                          Earned
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Analytics;