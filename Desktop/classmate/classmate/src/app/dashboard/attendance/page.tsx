'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import { motion } from 'framer-motion';
import {
  Calendar, QrCode, KeyRound, Check, X, Clock, Download,
  Plus, Search, Users, CheckCircle, XCircle, AlertCircle,
  MoreVertical, TrendingUp,
} from 'lucide-react';
import { useCourses, useAttendance, useCreateAttendance, useStudents } from '@/hooks/use-api';
import type { AttendanceStatus } from '@/types';

export default function AttendancePage() {
  const [activeTab, setActiveTab] = useState('record');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [attendanceMethod, setAttendanceMethod] = useState<'MANUAL' | 'QR_CODE' | 'PIN'>('MANUAL');
  const [showRecordDialog, setShowRecordDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [generatedPin, setGeneratedPin] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({});

  const { data: courses, isLoading: coursesLoading, isError: coursesError } = useCourses();
  const { data: studentsData, isLoading: studentsLoading, isError: studentsError } = useStudents();
  const { data: attendanceRecords, isLoading: recordsLoading, isError: recordsError } = useAttendance();
  const createAttendance = useCreateAttendance();

  const students = (studentsData as any)?.students ?? [];

  const groupedHistory = useMemo(() => {
    if (!attendanceRecords) return [];
    const groups: Record<string, { courseId: string; courseCode: string; date: string; method: string; present: number; absent: number; late: number; excused: number; total: number }> = {};
    for (const rec of attendanceRecords) {
      const key = `${rec.courseId}-${rec.date}`;
      if (!groups[key]) {
        groups[key] = {
          courseId: rec.courseId,
          courseCode: rec.course?.code || rec.courseId,
          date: rec.date,
          method: rec.method,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          total: 0,
        };
      }
      groups[key].total++;
      if (rec.status === 'PRESENT') groups[key].present++;
      else if (rec.status === 'ABSENT') groups[key].absent++;
      else if (rec.status === 'LATE') groups[key].late++;
      else if (rec.status === 'EXCUSED') groups[key].excused++;
    }
    return Object.values(groups);
  }, [attendanceRecords]);

  if (coursesLoading || studentsLoading || recordsLoading) return <div>Loading...</div>;
  if (coursesError || studentsError || recordsError) return <div>Error loading data</div>;

  const statusConfig = {
    PRESENT: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10', label: 'Present', variant: 'success' as const },
    ABSENT: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10', label: 'Absent', variant: 'destructive' as const },
    LATE: { icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10', label: 'Late', variant: 'secondary' as const },
    EXCUSED: { icon: AlertCircle, color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Excused', variant: 'secondary' as const },
  };

  const updateStatus = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
  };

  const generatePin = () => {
    const pin = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedPin(pin);
  };

  const generateQrCode = () => {
    setQrCode(`attendance-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  };

  const handleSaveAttendance = () => {
    if (!selectedCourse) return;
    const records = Object.entries(attendanceMap).map(([studentId, status]) => ({
      studentId,
      courseId: selectedCourse,
      status,
      method: attendanceMethod,
    }));
    createAttendance.mutate({ records });
  };

  const studentIds = students.map((s: any) => s.id);
  const presentCount = studentIds.filter((id: string) => attendanceMap[id] === 'PRESENT').length;
  const lateCount = studentIds.filter((id: string) => attendanceMap[id] === 'LATE').length;
  const absentCount = studentIds.filter((id: string) => attendanceMap[id] === 'ABSENT').length;

  const todayRate = students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0;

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
          <h1 className="text-3xl font-bold text-foreground">Attendance</h1>
          <p className="text-muted-foreground mt-1">Track and manage class attendance</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" />Export</Button>
          <Button onClick={() => setShowRecordDialog(true)}><Plus className="h-4 w-4 mr-2" />Record Attendance</Button>
        </div>
      </div>

      <PrepiumPromo variant="card" placement="attendance-page" />

      {/* Stats */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Today&apos;s Rate</p><p className="text-3xl font-bold text-green-500">{todayRate}%</p></div><div className="p-3 rounded-xl bg-green-500/10"><TrendingUp className="h-6 w-6 text-green-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.1 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Present</p><p className="text-3xl font-bold text-foreground">{presentCount}</p></div><div className="p-3 rounded-xl bg-blue-500/10"><CheckCircle className="h-6 w-6 text-blue-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.2 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Absent</p><p className="text-3xl font-bold text-foreground">{absentCount}</p></div><div className="p-3 rounded-xl bg-red-500/10"><XCircle className="h-6 w-6 text-red-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.3 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Late</p><p className="text-3xl font-bold text-foreground">{lateCount}</p></div><div className="p-3 rounded-xl bg-yellow-500/10"><Clock className="h-6 w-6 text-yellow-500" /></div></div></CardContent></Card></motion.div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList><TabsTrigger value="record">Record</TabsTrigger><TabsTrigger value="history">History</TabsTrigger></TabsList>

        {/* Record Tab */}
        <TabsContent value="record" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Mark Attendance</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3 mb-4">
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger className="w-[250px]"><SelectValue placeholder="Select course" /></SelectTrigger>
                  <SelectContent>{courses?.map(c => <SelectItem key={c.id} value={c.id}>{c.code} - {c.title}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={attendanceMethod} onValueChange={(v) => setAttendanceMethod(v as any)}>
                  <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MANUAL">Manual</SelectItem>
                    <SelectItem value="QR_CODE">QR Code</SelectItem>
                    <SelectItem value="PIN">PIN</SelectItem>
                  </SelectContent>
                </Select>
                {attendanceMethod === 'QR_CODE' && <Button onClick={generateQrCode}><QrCode className="h-4 w-4 mr-2" />Generate QR</Button>}
                {attendanceMethod === 'PIN' && <Button onClick={generatePin}><KeyRound className="h-4 w-4 mr-2" />Generate PIN</Button>}
              </div>

              {attendanceMethod === 'QR_CODE' && qrCode && (
                <div className="flex flex-col items-center justify-center p-6 mb-4 border-2 border-dashed rounded-lg">
                  <div className="h-48 w-48 bg-muted rounded-lg flex items-center justify-center mb-4">
                    <QrCode className="h-32 w-32 text-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">Code: {qrCode}</p>
                </div>
              )}
              {attendanceMethod === 'PIN' && generatedPin && (
                <div className="flex flex-col items-center justify-center p-6 mb-4 border-2 border-dashed rounded-lg">
                  <p className="text-4xl font-bold tracking-widest text-primary mb-2">{generatedPin}</p>
                  <p className="text-sm text-muted-foreground">Share this PIN with students</p>
                </div>
              )}

              <div className="relative max-w-xs mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search students..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Matric No.</TableHead><TableHead className="text-center">Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {students.filter((s: any) => s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || s.matricNumber.toLowerCase().includes(searchTerm.toLowerCase())).map((student: any) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.fullName}</TableCell>
                        <TableCell className="font-mono">{student.matricNumber}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            {(Object.keys(statusConfig) as AttendanceStatus[]).map(status => {
                              const cfg = statusConfig[status];
                              return (
                                <Button key={status} variant={attendanceMap[student.id] === status ? 'default' : 'ghost'} size="sm" className="h-8 w-8 p-0" onClick={() => updateStatus(student.id, status)} title={cfg.label}>
                                  <cfg.icon className="h-4 w-4" />
                                </Button>
                              );
                            })}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-end mt-4"><Button onClick={handleSaveAttendance} disabled={createAttendance.isPending}>Save Attendance</Button></div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Attendance History</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Date</TableHead><TableHead>Method</TableHead><TableHead>Present</TableHead><TableHead>Absent</TableHead><TableHead>Late</TableHead><TableHead>Rate</TableHead><TableHead className="w-12">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {groupedHistory.map((record, idx) => {
                      const rate = record.total > 0 ? Math.round((record.present / record.total) * 100) : 0;
                      return (
                        <TableRow key={`${record.courseId}-${record.date}-${idx}`}>
                          <TableCell className="font-medium">{record.courseCode}</TableCell>
                          <TableCell>{record.date}</TableCell>
                          <TableCell><Badge variant="secondary">{record.method}</Badge></TableCell>
                          <TableCell className="text-green-500">{record.present}</TableCell>
                          <TableCell className="text-red-500">{record.absent}</TableCell>
                          <TableCell className="text-yellow-500">{record.late}</TableCell>
                          <TableCell><Badge variant={rate >= 75 ? 'success' as const : 'destructive' as const}>{rate}%</Badge></TableCell>
                          <TableCell><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem>View Details</DropdownMenuItem><DropdownMenuItem>Export</DropdownMenuItem><DropdownMenuItem>Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu></TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
