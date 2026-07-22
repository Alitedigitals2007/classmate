'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Loader2, ClipboardCheck } from 'lucide-react';
import { useCreateAssignment, useCourses } from '@/hooks/use-api';
import { toast } from 'sonner';

export default function CreateAssignmentPage() {
  const router = useRouter();
  const createAssignment = useCreateAssignment();
  const { data: courses } = useCourses();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', courseId: '', dueDate: '',
    maxScore: '100', lateSubmission: 'false', allowedFileTypes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.courseId || !form.dueDate) {
      toast.error('Title, course, and due date are required');
      return;
    }
    setIsLoading(true);
    try {
      await createAssignment.mutateAsync({
        ...form,
        maxScore: parseInt(form.maxScore) || 100,
        lateSubmission: form.lateSubmission === 'true',
      });
      toast.success('Assignment created successfully');
      router.push('/dashboard/assignments');
    } catch (err: any) {
      toast.error(err.message || 'Failed to create assignment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/assignments">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Create Assignment</h1>
          <p className="text-muted-foreground text-sm">Create a new assignment for your class</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <ClipboardCheck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Assignment Details</CardTitle>
              <CardDescription>Set up the assignment parameters</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Assignment Title *</Label>
              <Input id="title" placeholder="e.g., Week 5 Assignment" value={form.title} onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))} required />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="courseId">Course *</Label>
                <Select value={form.courseId} onValueChange={v => setForm(prev => ({ ...prev, courseId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                  <SelectContent>
                    {(courses || []).map((course: any) => (
                      <SelectItem key={course.id} value={course.id}>{course.code} - {course.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input id="dueDate" type="datetime-local" value={form.dueDate} onChange={e => setForm(prev => ({ ...prev, dueDate: e.target.value }))} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" placeholder="Assignment description and instructions..." value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} rows={4} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxScore">Maximum Score</Label>
                <Input id="maxScore" type="number" min="1" value={form.maxScore} onChange={e => setForm(prev => ({ ...prev, maxScore: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lateSubmission">Late Submission</Label>
                <Select value={form.lateSubmission} onValueChange={v => setForm(prev => ({ ...prev, lateSubmission: v }))}>
                  <SelectTrigger><SelectValue placeholder="Allow late?" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="false">Not Allowed</SelectItem>
                    <SelectItem value="true">Allowed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" type="button" asChild>
                <Link href="/dashboard/assignments">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Create Assignment
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
