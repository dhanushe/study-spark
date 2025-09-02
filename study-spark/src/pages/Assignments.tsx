import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { apiGet } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { 
  Search, 
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  CheckCircle,
  BookOpen,
  FileText,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Upload,
  Download,
  Star,
  MessageSquare,
  Users,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import Navigation from '@/components/Navigation';

interface Assignment {
  id: string;
  courseId: string;
  courseName: string;
  title: string;
  dueDate: string;
  status: 'not-started' | 'in-progress' | 'submitted' | 'graded' | 'overdue';
  points: number;
  maxPoints: number;
  description: string;
  requirements: string[];
  submissionHistory: SubmissionEntry[];
  feedback?: string;
  rubricScores?: RubricScore[];
  resources: Resource[];
  priority: 'low' | 'medium' | 'high';
  estimatedHours: number;
  submittedAt?: string;
  gradedAt?: string;
}

interface SubmissionEntry {
  id: string;
  submittedAt: string;
  fileName: string;
  fileSize: string;
  status: 'pending' | 'reviewed' | 'graded';
}

interface RubricScore {
  criteria: string;
  score: number;
  maxScore: number;
  feedback: string;
}

interface Resource {
  id: string;
  name: string;
  type: 'pdf' | 'video' | 'link' | 'document';
  url: string;
}

type SortField = 'title' | 'courseName' | 'dueDate' | 'status' | 'points';
type SortDirection = 'asc' | 'desc';

const Assignments = () => {
  const { user, loading } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [selectedAssignments, setSelectedAssignments] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [calendarDate, setCalendarDate] = useState<Date | undefined>(new Date());
  const [draggedOver, setDraggedOver] = useState(false);

  useEffect(() => {
    if (user) {
      loadAssignments();
    }
  }, [user]);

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

  const loadAssignments = async () => {
    try {
      const data = await apiGet('/assignments');
      // Enhanced mock data with all required fields
      const enhancedData = data.map((assignment: Assignment) => ({
        ...assignment,
        maxPoints: assignment.points + Math.floor(Math.random() * 20),
        requirements: [
          'Complete all sections of the assignment',
          'Submit in PDF format',
          'Include proper citations',
          'Minimum 1000 words (if applicable)'
        ],
        submissionHistory: [
          {
            id: '1',
            submittedAt: '2024-01-15T10:30:00Z',
            fileName: 'assignment_draft.pdf',
            fileSize: '2.3 MB',
            status: 'reviewed' as const
          }
        ],
        feedback: assignment.status === 'graded' ? 'Great work! Your analysis was thorough and well-structured. Consider expanding on the conclusion section.' : undefined,
        rubricScores: assignment.status === 'graded' ? [
          { criteria: 'Content Quality', score: 8, maxScore: 10, feedback: 'Well researched and comprehensive' },
          { criteria: 'Organization', score: 9, maxScore: 10, feedback: 'Clear structure and flow' },
          { criteria: 'Grammar & Style', score: 7, maxScore: 10, feedback: 'Minor grammatical errors' }
        ] : undefined,
        resources: [
          { id: '1', name: 'Assignment Guidelines.pdf', type: 'pdf' as const, url: '#' },
          { id: '2', name: 'Reference Materials', type: 'link' as const, url: '#' },
          { id: '3', name: 'Tutorial Video', type: 'video' as const, url: '#' }
        ],
        priority: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as 'high' | 'medium' | 'low',
        estimatedHours: Math.floor(Math.random() * 10) + 2,
        submittedAt: assignment.status === 'submitted' || assignment.status === 'graded' ? '2024-01-15T10:30:00Z' : undefined,
        gradedAt: assignment.status === 'graded' ? '2024-01-18T14:20:00Z' : undefined
      }));
      setAssignments(enhancedData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load assignments. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectAssignment = (assignmentId: string, checked: boolean) => {
    if (checked) {
      setSelectedAssignments([...selectedAssignments, assignmentId]);
    } else {
      setSelectedAssignments(selectedAssignments.filter(id => id !== assignmentId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAssignments(filteredAndSortedAssignments.map(a => a.id));
    } else {
      setSelectedAssignments([]);
    }
  };

  const handleBulkMarkComplete = () => {
    // Simulate bulk action
    toast({
      title: "Success",
      description: `Marked ${selectedAssignments.length} assignments as complete.`,
    });
    setSelectedAssignments([]);
  };

  const handleFileUpload = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      // Simulate file upload
      toast({
        title: "File Uploaded",
        description: `${file.name} has been uploaded successfully.`,
      });
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedOver(false);
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not-started':
        return 'bg-muted text-muted-foreground';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'graded':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'overdue':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'not-started':
        return <Clock className="h-4 w-4" />;
      case 'in-progress':
        return <FileText className="h-4 w-4" />;
      case 'submitted':
        return <Upload className="h-4 w-4" />;
      case 'graded':
        return <CheckCircle className="h-4 w-4" />;
      case 'overdue':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getDueDateColor = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'text-red-600 font-semibold';
    if (diffDays === 0) return 'text-orange-600 font-semibold';
    if (diffDays <= 7) return 'text-yellow-600 font-medium';
    return 'text-muted-foreground';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-muted-foreground';
    }
  };

  const formatDueDate = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    if (diffDays === 0) return 'Due today';
    if (diffDays === 1) return 'Due tomorrow';
    return `Due in ${diffDays} days`;
  };

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         assignment.courseName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || assignment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredAndSortedAssignments = [...filteredAssignments].sort((a, b) => {
    let aValue: any = a[sortField];
    let bValue: any = b[sortField];

    if (sortField === 'dueDate') {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }

    if (sortDirection === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  const statusCounts = {
    total: assignments.length,
    notStarted: assignments.filter(a => a.status === 'not-started').length,
    inProgress: assignments.filter(a => a.status === 'in-progress').length,
    overdue: assignments.filter(a => a.status === 'overdue').length,
    submitted: assignments.filter(a => a.status === 'submitted').length,
    completed: assignments.filter(a => a.status === 'graded').length
  };

  // Get assignments for calendar
  const assignmentDates = assignments.map(a => new Date(a.dueDate));

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-background pb-20 md:pb-0">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Assignment Tracker</h1>
              <p className="text-muted-foreground mt-1">
                Manage your assignments and deadlines
              </p>
            </div>
            <div className="flex items-center gap-4">
              {selectedAssignments.length > 0 && (
                <Button onClick={handleBulkMarkComplete} className="bg-gradient-primary">
                  Mark {selectedAssignments.length} Complete
                </Button>
              )}
              <Navigation />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Assignment Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <Card className="shadow-card border-l-4 border-l-primary">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-primary">{statusCounts.total}</div>
                  <div className="text-sm text-muted-foreground">Total</div>
                </div>
                <BookOpen className="h-8 w-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-l-4 border-l-muted-foreground">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-muted-foreground">{statusCounts.notStarted}</div>
                  <div className="text-sm text-muted-foreground">Not Started</div>
                </div>
                <Clock className="h-8 w-8 text-muted-foreground opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{statusCounts.inProgress}</div>
                  <div className="text-sm text-muted-foreground">In Progress</div>
                </div>
                <FileText className="h-8 w-8 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-l-4 border-l-yellow-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-yellow-600">{statusCounts.submitted}</div>
                  <div className="text-sm text-muted-foreground">Submitted</div>
                </div>
                <Upload className="h-8 w-8 text-yellow-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-l-4 border-l-red-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-red-600">{statusCounts.overdue}</div>
                  <div className="text-sm text-muted-foreground">Overdue</div>
                </div>
                <AlertCircle className="h-8 w-8 text-red-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-l-4 border-l-green-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-green-600">{statusCounts.completed}</div>
                  <div className="text-sm text-muted-foreground">Completed</div>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex gap-4 flex-1">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assignments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-input bg-background rounded-md text-sm"
            >
              <option value="all">All Status</option>
              <option value="not-started">Not Started</option>
              <option value="in-progress">In Progress</option>
              <option value="submitted">Submitted</option>
              <option value="graded">Graded</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              Export
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Assignment List */}
          <div className="lg:col-span-3 space-y-4">
            {/* Table Header */}
            <Card className="shadow-card">
              <CardContent className="p-4">
                <div className="grid grid-cols-12 gap-4 items-center font-medium text-sm text-muted-foreground">
                  <div className="col-span-1">
                    <Checkbox 
                      checked={selectedAssignments.length === filteredAndSortedAssignments.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </div>
                  <div className="col-span-4">
                    <Button 
                      variant="ghost" 
                      className="p-0 h-auto font-medium hover:bg-transparent"
                      onClick={() => handleSort('title')}
                    >
                      Assignment
                      {sortField === 'title' && (
                        sortDirection === 'asc' ? <ArrowUp className="h-4 w-4 ml-1" /> : <ArrowDown className="h-4 w-4 ml-1" />
                      )}
                    </Button>
                  </div>
                  <div className="col-span-2">
                    <Button 
                      variant="ghost" 
                      className="p-0 h-auto font-medium hover:bg-transparent"
                      onClick={() => handleSort('courseName')}
                    >
                      Course
                      {sortField === 'courseName' && (
                        sortDirection === 'asc' ? <ArrowUp className="h-4 w-4 ml-1" /> : <ArrowDown className="h-4 w-4 ml-1" />
                      )}
                    </Button>
                  </div>
                  <div className="col-span-2">
                    <Button 
                      variant="ghost" 
                      className="p-0 h-auto font-medium hover:bg-transparent"
                      onClick={() => handleSort('dueDate')}
                    >
                      Due Date
                      {sortField === 'dueDate' && (
                        sortDirection === 'asc' ? <ArrowUp className="h-4 w-4 ml-1" /> : <ArrowDown className="h-4 w-4 ml-1" />
                      )}
                    </Button>
                  </div>
                  <div className="col-span-1">
                    <Button 
                      variant="ghost" 
                      className="p-0 h-auto font-medium hover:bg-transparent"
                      onClick={() => handleSort('status')}
                    >
                      Status
                      {sortField === 'status' && (
                        sortDirection === 'asc' ? <ArrowUp className="h-4 w-4 ml-1" /> : <ArrowDown className="h-4 w-4 ml-1" />
                      )}
                    </Button>
                  </div>
                  <div className="col-span-1">
                    <Button 
                      variant="ghost" 
                      className="p-0 h-auto font-medium hover:bg-transparent"
                      onClick={() => handleSort('points')}
                    >
                      Points
                      {sortField === 'points' && (
                        sortDirection === 'asc' ? <ArrowUp className="h-4 w-4 ml-1" /> : <ArrowDown className="h-4 w-4 ml-1" />
                      )}
                    </Button>
                  </div>
                  <div className="col-span-1">Actions</div>
                </div>
              </CardContent>
            </Card>

            {/* Assignment Rows */}
            {filteredAndSortedAssignments.map(assignment => (
              <Card key={assignment.id} className="shadow-card hover:shadow-hover transition-all duration-300">
                <CardContent className="p-4">
                  <div className="grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-1">
                      <Checkbox 
                        checked={selectedAssignments.includes(assignment.id)}
                        onCheckedChange={(checked) => handleSelectAssignment(assignment.id, checked as boolean)}
                      />
                    </div>
                    
                    <div className="col-span-4">
                      <div className="space-y-1">
                        <h3 className="font-semibold">{assignment.title}</h3>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getPriorityColor(assignment.priority)}`} />
                          <span className="text-xs text-muted-foreground">
                            {assignment.estimatedHours}h estimated
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-span-2">
                      <div className="flex items-center gap-2 text-sm">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        {assignment.courseName}
                      </div>
                    </div>
                    
                    <div className="col-span-2">
                      <div className={`text-sm ${getDueDateColor(assignment.dueDate)}`}>
                        {formatDueDate(assignment.dueDate)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(assignment.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <div className="col-span-1">
                      <Badge className={getStatusColor(assignment.status)} variant="outline">
                        <div className="flex items-center gap-1">
                          {getStatusIcon(assignment.status)}
                          <span className="hidden sm:inline">
                            {assignment.status.replace('-', ' ')}
                          </span>
                        </div>
                      </Badge>
                    </div>
                    
                    <div className="col-span-1">
                      <div className="text-sm font-medium">
                        {assignment.status === 'graded' ? (
                          <span className={assignment.points >= assignment.maxPoints * 0.8 ? 'text-green-600' : 'text-yellow-600'}>
                            {assignment.points}/{assignment.maxPoints}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">{assignment.maxPoints} pts</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="col-span-1">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setSelectedAssignment(assignment)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              {selectedAssignment?.title}
                              <Badge className={selectedAssignment && getStatusColor(selectedAssignment.status)} variant="outline">
                                {selectedAssignment?.status.replace('-', ' ')}
                              </Badge>
                            </DialogTitle>
                          </DialogHeader>
                          
                          <Tabs defaultValue="details" className="w-full">
                            <TabsList className="grid w-full grid-cols-4">
                              <TabsTrigger value="details">Details</TabsTrigger>
                              <TabsTrigger value="submit">Submit</TabsTrigger>
                              <TabsTrigger value="feedback">Feedback</TabsTrigger>
                              <TabsTrigger value="resources">Resources</TabsTrigger>
                            </TabsList>
                            
                            <TabsContent value="details" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="font-medium">Course:</span> {selectedAssignment?.courseName}
                                </div>
                                <div>
                                  <span className="font-medium">Points:</span> {selectedAssignment?.maxPoints}
                                </div>
                                <div>
                                  <span className="font-medium">Due Date:</span> {selectedAssignment && new Date(selectedAssignment.dueDate).toLocaleDateString()}
                                </div>
                                <div>
                                  <span className="font-medium">Priority:</span> 
                                  <span className={`ml-2 ${selectedAssignment && getPriorityColor(selectedAssignment.priority)}`}>
                                    {selectedAssignment?.priority}
                                  </span>
                                </div>
                                <div>
                                  <span className="font-medium">Estimated Hours:</span> {selectedAssignment?.estimatedHours}h
                                </div>
                                <div>
                                  <span className="font-medium">Progress:</span>
                                  <Progress 
                                    value={selectedAssignment?.status === 'graded' ? 100 : selectedAssignment?.status === 'submitted' ? 75 : selectedAssignment?.status === 'in-progress' ? 50 : 0} 
                                    className="ml-2 w-20 inline-block"
                                  />
                                </div>
                              </div>
                              
                              <div>
                                <h4 className="font-medium mb-2">Description</h4>
                                <p className="text-sm text-muted-foreground bg-muted p-3 rounded">
                                  {selectedAssignment?.description}
                                </p>
                              </div>
                              
                              <div>
                                <h4 className="font-medium mb-2">Requirements</h4>
                                <ul className="text-sm text-muted-foreground space-y-1">
                                  {selectedAssignment?.requirements.map((req, index) => (
                                    <li key={index} className="flex items-start gap-2">
                                      <span className="text-primary">•</span>
                                      {req}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </TabsContent>
                            
                            <TabsContent value="submit" className="space-y-4">
                              <div>
                                <h4 className="font-medium mb-4">File Upload</h4>
                                <div 
                                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                                    draggedOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
                                  }`}
                                  onDragOver={(e) => { e.preventDefault(); setDraggedOver(true); }}
                                  onDragLeave={() => setDraggedOver(false)}
                                  onDrop={handleDrop}
                                >
                                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                  <p className="text-lg font-medium mb-2">Drag and drop your files here</p>
                                  <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
                                  <input 
                                    type="file" 
                                    className="hidden" 
                                    id="file-upload"
                                    onChange={(e) => handleFileUpload(e.target.files)}
                                  />
                                  <label htmlFor="file-upload">
                                    <Button variant="outline" className="cursor-pointer">
                                      Choose Files
                                    </Button>
                                  </label>
                                </div>
                              </div>
                              
                              <div>
                                <h4 className="font-medium mb-2">Submission History</h4>
                                <div className="space-y-2">
                                  {selectedAssignment?.submissionHistory.map(submission => (
                                    <div key={submission.id} className="flex items-center justify-between p-3 bg-muted rounded">
                                      <div className="flex items-center gap-3">
                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                          <div className="font-medium text-sm">{submission.fileName}</div>
                                          <div className="text-xs text-muted-foreground">
                                            {new Date(submission.submittedAt).toLocaleString()} • {submission.fileSize}
                                          </div>
                                        </div>
                                      </div>
                                      <Badge variant="outline" className={
                                        submission.status === 'graded' ? 'border-green-200 text-green-800' :
                                        submission.status === 'reviewed' ? 'border-yellow-200 text-yellow-800' :
                                        'border-blue-200 text-blue-800'
                                      }>
                                        {submission.status}
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              
                              <div>
                                <h4 className="font-medium mb-2">Submission Notes</h4>
                                <Textarea 
                                  placeholder="Add any notes for your instructor..."
                                  className="min-h-[100px]"
                                />
                              </div>
                              
                              <div className="flex gap-2">
                                <Button className="bg-gradient-primary">
                                  Submit Assignment
                                </Button>
                                <Button variant="outline">
                                  Save Draft
                                </Button>
                              </div>
                            </TabsContent>
                            
                            <TabsContent value="feedback" className="space-y-4">
                              {selectedAssignment?.status === 'graded' ? (
                                <>
                                  <div>
                                    <h4 className="font-medium mb-2 flex items-center gap-2">
                                      Overall Grade
                                      <Badge className="bg-green-100 text-green-800 border-green-200">
                                        {selectedAssignment.points}/{selectedAssignment.maxPoints}
                                      </Badge>
                                    </h4>
                                    <p className="text-sm text-muted-foreground bg-muted p-3 rounded">
                                      {selectedAssignment.feedback}
                                    </p>
                                  </div>
                                  
                                  <div>
                                    <h4 className="font-medium mb-4">Rubric Scores</h4>
                                    <div className="space-y-3">
                                      {selectedAssignment.rubricScores?.map((score, index) => (
                                        <div key={index} className="border rounded p-3">
                                          <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium">{score.criteria}</span>
                                            <Badge variant="outline">
                                              {score.score}/{score.maxScore}
                                            </Badge>
                                          </div>
                                          <Progress value={(score.score / score.maxScore) * 100} className="mb-2" />
                                          <p className="text-sm text-muted-foreground">{score.feedback}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <div className="text-center py-8">
                                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                  <h3 className="text-lg font-semibold mb-2">No Feedback Yet</h3>
                                  <p className="text-muted-foreground">
                                    Feedback will appear here once your assignment is graded.
                                  </p>
                                </div>
                              )}
                            </TabsContent>
                            
                            <TabsContent value="resources" className="space-y-4">
                              <div>
                                <h4 className="font-medium mb-4">Course Materials & Resources</h4>
                                <div className="space-y-2">
                                  {selectedAssignment?.resources.map(resource => (
                                    <div key={resource.id} className="flex items-center justify-between p-3 border rounded hover:bg-muted/50 transition-colors">
                                      <div className="flex items-center gap-3">
                                        {resource.type === 'pdf' && <FileText className="h-4 w-4 text-red-500" />}
                                        {resource.type === 'video' && <FileText className="h-4 w-4 text-blue-500" />}
                                        {resource.type === 'link' && <FileText className="h-4 w-4 text-green-500" />}
                                        {resource.type === 'document' && <FileText className="h-4 w-4 text-gray-500" />}
                                        <span className="font-medium">{resource.name}</span>
                                      </div>
                                      <Button variant="outline" size="sm">
                                        <Download className="h-4 w-4 mr-2" />
                                        Access
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              
                              <div>
                                <h4 className="font-medium mb-2">Related Assignments</h4>
                                <div className="text-sm text-muted-foreground">
                                  <p>• Chapter 5 Reading Quiz</p>
                                  <p>• Midterm Project Proposal</p>
                                  <p>• Group Discussion Post #3</p>
                                </div>
                              </div>
                            </TabsContent>
                          </Tabs>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredAndSortedAssignments.length === 0 && (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No assignments found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria or filters.
                </p>
              </div>
            )}
          </div>

          {/* Calendar Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  Assignment Calendar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={calendarDate}
                  onSelect={setCalendarDate}
                  className="rounded-md border"
                  modifiers={{
                    assignment: assignmentDates
                  }}
                  modifiersStyles={{
                    assignment: { backgroundColor: 'hsl(var(--primary))', color: 'white', borderRadius: '50%' }
                  }}
                />
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Upcoming Deadlines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {assignments
                  .filter(a => new Date(a.dueDate) > new Date())
                  .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                  .slice(0, 5)
                  .map(assignment => (
                    <div key={assignment.id} className="text-sm">
                      <div className="font-medium truncate">{assignment.title}</div>
                      <div className={`text-xs ${getDueDateColor(assignment.dueDate)}`}>
                        {formatDueDate(assignment.dueDate)}
                      </div>
                    </div>
                  ))
                }
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assignments;