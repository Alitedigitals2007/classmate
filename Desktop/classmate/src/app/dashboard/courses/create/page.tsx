'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader2, BookOpen } from 'lucide-react';
import { useCreateCourse } from '@/hooks/use-api';
import { toast } from 'sonner';

export default function CreateCoursePage() {
  const router = useRouter();
  const createCourse = useCreateCourse();
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    code: '', title: '', lecturer: '', units: '3', description: '',
  });

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.title) {
      toast.error('Course code and title are required');
      return;
    }
    setIsLoading(true);
    try {
      await createCourse.mutateAsync({
        ...form,
        units: parseInt(form.units) || 3,
      });
      toast.success('Course created successfully');
      router.push('/dashboard/courses');
    } catch (err: any) {
      toast.error(err.message || 'Failed to create course');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/courses">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Create Course</h1>
          <p className="text-muted-foreground text-sm">Add a new course to your class</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Course Information</CardTitle>
              <CardDescription>Enter the course details</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Course Code *</Label>
                <Input id="code" placeholder="CSC 301" value={form.code} onChange={e => handleChange('code', e.target.value.toUpperCase())} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="units">Credit Units</Label>
                <Input id="units" type="number" min="1" max="6" value={form.units} onChange={e => handleChange('units', e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Course Title *</Label>
              <Input id="title" placeholder="Data Structures and Algorithms" value={form.title} onChange={e => handleChange('title', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lecturer">Lecturer</Label>
              <Input id="lecturer" placeholder="Dr. Smith" value={form.lecturer} onChange={e => handleChange('lecturer', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" placeholder="Course description..." value={form.description} onChange={e => handleChange('description', e.target.value)} rows={3} />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" type="button" asChild>
                <Link href="/dashboard/courses">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Create Course
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
