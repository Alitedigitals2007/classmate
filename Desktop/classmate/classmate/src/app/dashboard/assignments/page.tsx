'use client';

import { useState } from 'react';
import { useAssignments, useCreateAssignment, useStudents } from '@/hooks/use-api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Download,
  MoreVertical,
  Edit,
  Trash2,
  ClipboardCheck,
  FileText,
  Clock,
  Calendar,
  Eye,
  Upload,
  CheckCircle,
  XCircle,
  Loader2,
} from 'lucide-react';

export default function AssignmentsPage() {
  const { data: assignments, isLoading } = useAssignments();
  const { data: studentsData, isLoading: studentsLoading } = useStudents();
  const createAssignment = useCreateAssignment();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('assignments');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [type, setType] = useState('ASSIGNMENT');
  const [instructions, setInstructions] = useState('');
  const [deadline, setDeadline] = useState('');
  const [maxFileSize, setMaxFileSize] = useState(10);
  const [acceptedFileTypes, setAcceptedFileTypes] = useState('');
  const [allowLateSubmission, setAllowLateSubmission] = useState(false);

  const studentsList = (studentsData as any)?.students || [];
  const totalStudents = studentsList.length;

  const filteredAssignments = (assignments || []).filter(
    (a) =>
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.course?.code || a.courseId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED': return <Badge variant="success">Published</Badge>;
      case 'DRAFT': return <Badge variant="secondary">Draft</Badge>;
      case 'CLOSED': return <Badge variant="outline">Closed</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info'> = {
      ASSIGNMENT: 'default',
      QUIZ: 'info',
      PROJECT: 'warning',
      PRACTICAL: 'success',
    };
    return <Badge variant={colors[type] || 'default'}>{type}</Badge>;
  };

  const totalSubmissions = (assignments || []).reduce(
    (sum, a) => sum + (a._count?.submissions || 0),
    0
  );

  const pendingSubmissions = totalStudents > 0
    ? (totalStudents * (assignments?.length || 0)) - totalSubmissions
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAssignment.mutate({
      title,
      courseId,
      type,
      instructions,
      deadline,
      maxFileSize,
      acceptedFileTypes: acceptedFileTypes.split(',').map((s) => s.trim()),
      allowLateSubmission,
    });
    setTitle('');
    setCourseId('');
    setType('ASSIGNMENT');
    setInstructions('');
    setDeadline('');
    setMaxFileSize(10);
    setAcceptedFileTypes('');
    setAllowLateSubmission(false);
    setShowCreateDialog(false);
  };

  if (isLoading || studentsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Assignments</h1>
          <p className="text-muted-foreground mt-1">Create and manage assignments</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Assignment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 p-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input placeholder="Assignment title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Course</label>
                <Select value={courseId} onValueChange={setCourseId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="csc301">CSC 301 - Data Structures</SelectItem>
                    <SelectItem value="csc302">CSC 302 - Database Systems</SelectItem>
                    <SelectItem value="csc303">CSC 303 - Operating Systems</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Type</label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ASSIGNMENT">Assignment</SelectItem>
                    <SelectItem value="QUIZ">Quiz</SelectItem>
                    <SelectItem value="PROJECT">Project</SelectItem>
                    <SelectItem value="PRACTICAL">Practical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Instructions</label>
                <Textarea placeholder="Assignment instructions..." value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={4} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Deadline</label>
                  <Input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Max File Size (MB)</label>
                  <Input type="number" value={maxFileSize} onChange={(e) => setMaxFileSize(Number(e.target.value))} min="1" max="100" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Accepted File Types</label>
                <Input placeholder=".pdf, .docx, .zip, .png, .jpg" value={acceptedFileTypes} onChange={(e) => setAcceptedFileTypes(e.target.value)} />
                <p className="text-xs text-muted-foreground">Comma separated</p>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="lateSubmission" checked={allowLateSubmission} onChange={(e) => setAllowLateSubmission(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                <label htmlFor="lateSubmission" className="text-sm">Allow late submissions (with penalty)</label>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" type="button" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
                <Button type="submit" disabled={createAssignment.isPending}>Create Assignment</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Prepium Promo */}
      <PrepiumPromo variant="card" placement="assignments-page" />

      {/* Stats */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3 }}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Assignments</p>
                  <p className="text-3xl font-bold text-foreground">{assignments?.length || 0}</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/10">
                  <ClipboardCheck className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.1 }}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Published</p>
                  <p className="text-3xl font-bold text-foreground">{(assignments || []).filter(a => a.status === 'PUBLISHED').length}</p>
                </div>
                <div className="p-3 rounded-xl bg-green-500/10">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Submissions</p>
                  <p className="text-3xl font-bold text-foreground">{pendingSubmissions}</p>
                </div>
                <div className="p-3 rounded-xl bg-orange-500/10">
                  <Clock className="h-6 w-6 text-orange-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.3 }}>
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Submissions</p>
                  <p className="text-3xl font-bold text-foreground">{totalSubmissions}</p>
                </div>
                <div className="p-3 rounded-xl bg-purple-500/10">
                  <FileText className="h-6 w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>All Assignments</CardTitle>
              <div className="relative max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search assignments..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm text-muted-foreground">
                      <th className="pb-3 font-medium">Title</th>
                      <th className="pb-3 font-medium">Course</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Submissions</th>
                      <th className="pb-3 font-medium">Deadline</th>
                      <th className="pb-3 font-medium w-12">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssignments.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8">
                          <PrepiumPromo variant="empty-state" placement="assignments-empty" />
                        </td>
                      </tr>
                    ) : (
                      filteredAssignments.map((assignment) => (
                        <tr key={assignment.id} className="border-b last:border-0">
                          <td className="py-4 font-medium">{assignment.title}</td>
                          <td className="py-4">{assignment.course?.code || assignment.courseId}</td>
                          <td className="py-4">{getTypeBadge((assignment as any).type || 'ASSIGNMENT')}</td>
                          <td className="py-4">{getStatusBadge(assignment.status)}</td>
                          <td className="py-4">{assignment._count?.submissions || 0}/{totalStudents || 0}</td>
                          <td className="py-4">
                            <div className="flex items-center gap-1 text-sm">
                              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                              {new Date(assignment.deadline).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' })}
                            </div>
                          </td>
                          <td className="py-4">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  <Eye className="h-4 w-4 mr-2" />
                                  View Submissions
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Download className="h-4 w-4 mr-2" />
                                  Download All
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="submissions">
          <Card>
            <CardHeader>
              <CardTitle>Recent Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm text-muted-foreground">
                      <th className="pb-3 font-medium">Student</th>
                      <th className="pb-3 font-medium">Matric No.</th>
                      <th className="pb-3 font-medium">Assignment</th>
                      <th className="pb-3 font-medium">Submitted</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">File</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentsList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-muted-foreground">
                          No students found
                        </td>
                      </tr>
                    ) : (
                      studentsList.map((student: any) => (
                        <tr key={student.id} className="border-b last:border-0">
                          <td className="py-4 font-medium">{student.fullName}</td>
                          <td className="py-4 font-mono text-sm">{student.matricNumber}</td>
                          <td className="py-4">—</td>
                          <td className="py-4 text-sm">{new Date(student.createdAt).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                          <td className="py-4">
                            <Badge variant={student.isActive ? 'success' : 'secondary'}>
                              {student.isActive ? <CheckCircle className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
                              {student.isActive ? 'ACTIVE' : 'INACTIVE'}
                            </Badge>
                          </td>
                          <td className="py-4">
                            <Button variant="ghost" size="icon">
                              <FileText className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}