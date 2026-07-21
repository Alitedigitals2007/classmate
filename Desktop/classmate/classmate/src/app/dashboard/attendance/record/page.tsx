'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, Calendar, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { useCourses, useStudents, useCreateAttendance } from '@/hooks/use-api';
import { toast } from 'sonner';
import type { AttendanceStatus } from '@/types';

const statusConfig: Record<AttendanceStatus, { icon: any; color: string; label: string }> = {
  PRESENT: { icon: CheckCircle, color: 'text-green-500', label: 'Present' },
  ABSENT: { icon: XCircle, color: 'text-red-500', label: 'Absent' },
  LATE: { icon: Clock, color: 'text-yellow-500', label: 'Late' },
  EXCUSED: { icon: AlertCircle, color: 'text-blue-500', label: 'Excused' },
};

export default function RecordAttendancePage() {
  const router = useRouter();
  const { data: courses } = useCourses();
  const { data: studentsData } = useStudents();
  const createAttendance = useCreateAttendance();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({});

  const students = (studentsData as any)?.students ?? (Array.isArray(studentsData) ? studentsData : []);

  const toggleStatus = (studentId: string) => {
    setAttendanceMap(prev => {
      const current = prev[studentId];
      const order: (AttendanceStatus | undefined)[] = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED', undefined];
      const nextIndex = order.indexOf(current) + 1;
      const next = nextIndex < order.length ? order[nextIndex] : undefined;
      if (!next) {
        const { [studentId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [studentId]: next };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) { toast.error('Please select a course'); return; }
    if (Object.keys(attendanceMap).length === 0) { toast.error('Please mark at least one student'); return; }
    setIsLoading(true);
    try {
      await createAttendance.mutateAsync({
        courseId: selectedCourse,
        date,
        records: Object.entries(attendanceMap).map(([studentId, status]) => ({ studentId, status })),
      });
      toast.success('Attendance recorded successfully');
      router.push('/dashboard/attendance');
    } catch (err: any) {
      toast.error(err.message || 'Failed to record attendance');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/attendance">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Record Attendance</h1>
          <p className="text-muted-foreground text-sm">Mark attendance for a course</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Attendance Session</CardTitle>
              <CardDescription>Select course and date, then mark each student</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="course">Course *</Label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                  <SelectContent>
                    {(courses || []).map((course: any) => (
                      <SelectItem key={course.id} value={course.id}>{course.code} - {course.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} className="flex h-12 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" required />
              </div>
            </div>

            {selectedCourse && (
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Matric Number</TableHead>
                      <TableHead>Full Name</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(Array.isArray(students) ? students : []).map((student: any, index: number) => {
                      const status = attendanceMap[student.id];
                      const config = status ? statusConfig[status] : null;
                      return (
                        <TableRow key={student.id} className="cursor-pointer hover:bg-muted/50" onClick={() => toggleStatus(student.id)}>
                          <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                          <TableCell className="font-mono text-sm">{student.matricNumber}</TableCell>
                          <TableCell>{student.fullName}</TableCell>
                          <TableCell className="text-center">
                            {config ? (
                              <Badge variant="outline" className={`${config.color} border-current`}>
                                <config.icon className="h-3 w-3 mr-1" />
                                {config.label}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-sm">Tap to mark</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" type="button" asChild>
                <Link href="/dashboard/attendance">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isLoading || !selectedCourse}>
                {isLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                Save Attendance
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
