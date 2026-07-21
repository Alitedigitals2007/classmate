'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Download,
  Upload,
  MoreVertical,
  Edit,
  Trash2,
  FileText,
  BarChart,
  Award,
  Eye,
  Calculator,
  GraduationCap,
} from 'lucide-react';

import { useCourses, useGrades, useCreateGrade } from '@/hooks/use-api';

export default function GradesPage() {
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const [selectedCourse, setSelectedCourse] = useState('');
  const { data: grades, isLoading: gradesLoading } = useGrades(selectedCourse || undefined);
  const createGrade = useCreateGrade();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('manage');
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [scoreInputs, setScoreInputs] = useState<Record<string, string>>({});

  const safeCourses = courses || [];
  const safeGrades = grades || [];

  const calculateGrade = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 70) return { letter: 'A', point: 5, remark: 'Excellent' };
    if (percentage >= 60) return { letter: 'B', point: 4, remark: 'Very Good' };
    if (percentage >= 50) return { letter: 'C', point: 3, remark: 'Good' };
    if (percentage >= 45) return { letter: 'D', point: 2, remark: 'Fair' };
    if (percentage >= 40) return { letter: 'E', point: 1, remark: 'Pass' };
    return { letter: 'F', point: 0, remark: 'Fail' };
  };

  const handleScoreChange = (studentId: string, value: string) => {
    setScoreInputs(prev => ({ ...prev, [studentId]: value }));
  };

  const handleScoreBlur = (studentId: string, maxScore: number) => {
    const val = scoreInputs[studentId];
    if (val !== undefined && val !== '') {
      createGrade.mutate({ studentId, courseId: selectedCourse, score: Math.min(parseFloat(val), maxScore) });
    }
  };

  const maxScore = 100;

  if (coursesLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div><h1 className="text-3xl font-bold text-foreground">Grade Management</h1><p className="text-muted-foreground mt-1">Manage student grades and assessments</p></div>
        </div>
        <Card><CardContent className="p-6"><div className="h-16 bg-muted animate-pulse rounded" /></CardContent></Card>
        <Card><CardContent className="p-6"><div className="h-64 bg-muted animate-pulse rounded" /></CardContent></Card>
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
          <h1 className="text-3xl font-bold text-foreground">Grade Management</h1>
          <p className="text-muted-foreground mt-1">Manage student grades and assessments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowImportDialog(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Import Grades
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Prepium Promo */}
      <PrepiumPromo variant="card" placement="grades-page" />

      {/* Course Selection */}
      <Card>
        <CardContent className="p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Course</label>
              <Select value={selectedCourse} onValueChange={(val) => { setSelectedCourse(val); setScoreInputs({}); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {safeCourses.map((course: any) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.code} - {course.title} ({course.unit || course.units} units)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Max Score</label>
              <Badge variant="outline" className="w-full justify-center">
                {maxScore} marks
              </Badge>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Badge variant="outline" className="w-full justify-center">
                {selectedCourse ? 'Ready to grade' : 'Select a course'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="manage">Manage Grades</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="manage">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>
                Grades ({maxScore} marks)
              </CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <FileText className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowImportDialog(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Import Excel
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {gradesLoading ? (
                <div className="h-32 bg-muted animate-pulse rounded" />
              ) : !selectedCourse ? (
                <p className="text-center py-8 text-muted-foreground">Please select a course to view grades</p>
              ) : safeGrades.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No grades found for this course</p>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Matric No.</TableHead>
                          <TableHead>Student Name</TableHead>
                          <TableHead className="text-center">Score / Max</TableHead>
                          <TableHead className="text-center">Percentage</TableHead>
                          <TableHead className="text-center">Grade</TableHead>
                          <TableHead className="text-center">Remark</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {safeGrades.map((student: any) => {
                          const score = scoreInputs[student.id] !== undefined ? parseFloat(scoreInputs[student.id]) : (student.score ?? 0);
                          const percentage = maxScore > 0 ? ((score / maxScore) * 100).toFixed(1) : '0.0';
                          const grade = calculateGrade(score, maxScore);
                          return (
                            <TableRow key={student.id}>
                              <TableCell className="font-mono text-sm">{student.matric || student.id}</TableCell>
                              <TableCell className="font-medium">{student.name}</TableCell>
                              <TableCell className="text-center">
                                <input
                                  type="number"
                                  min="0"
                                  max={maxScore}
                                  value={scoreInputs[student.id] ?? score}
                                  onChange={(e) => handleScoreChange(student.id, e.target.value)}
                                  onBlur={() => handleScoreBlur(student.id, maxScore)}
                                  className="w-24 text-center border rounded p-1 text-sm"
                                />
                              </TableCell>
                              <TableCell className="text-center font-medium">{percentage}%</TableCell>
                              <TableCell className="text-center">
                                <Badge variant="outline">{grade.letter}</Badge>
                              </TableCell>
                              <TableCell className="text-center text-sm text-muted-foreground">{grade.remark}</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline">Save as Draft</Button>
                    <Button>Publish Grades</Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Grade Overview - {safeCourses.find((c: any) => c.id === selectedCourse)?.title || 'Selected Course'}</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedCourse ? (
                <p className="text-center py-8 text-muted-foreground">Please select a course</p>
              ) : safeGrades.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No grades data available</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Matric No.</TableHead>
                        <TableHead>Student Name</TableHead>
                        <TableHead className="text-center">Score</TableHead>
                        <TableHead className="text-center">%</TableHead>
                        <TableHead className="text-center">Grade</TableHead>
                        <TableHead className="text-center">GPA</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {safeGrades.map((student: any) => {
                        const score = student.score ?? 0;
                        const percentage = maxScore > 0 ? ((score / maxScore) * 100).toFixed(1) : '0.0';
                        const grade = calculateGrade(score, maxScore);
                        const course = safeCourses.find((c: any) => c.id === selectedCourse);
                        const gpa = course ? grade.point * (course.unit || 0) : 0;
                        return (
                          <TableRow key={student.id}>
                            <TableCell className="font-mono text-sm">{student.matric || student.id}</TableCell>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell className="text-center font-mono">{score}/{maxScore}</TableCell>
                            <TableCell className="text-center font-medium text-primary">{percentage}%</TableCell>
                            <TableCell className="text-center">
                              <Badge variant="outline">{grade.letter}</Badge>
                            </TableCell>
                            <TableCell className="text-center">{gpa.toFixed(2)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3 }}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <Award className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <p className="text-3xl font-bold text-foreground">
                    {safeGrades.filter((s: any) => {
                      const pct = ((s.score ?? 0) / maxScore) * 100;
                      return pct >= 50;
                    }).length}
                  </p>
                  <p className="text-muted-foreground">Students Passed</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.1 }}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <BarChart className="h-12 w-12 mx-auto text-red-500 mb-4" />
                  <p className="text-3xl font-bold text-foreground">
                    {safeGrades.filter((s: any) => {
                      const pct = ((s.score ?? 0) / maxScore) * 100;
                      return pct < 40;
                    }).length}
                  </p>
                  <p className="text-muted-foreground">Students at Risk</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.2 }}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <GraduationCap className="h-12 w-12 mx-auto text-blue-500 mb-4" />
                  <p className="text-3xl font-bold text-foreground">
                    {safeGrades.length > 0
                      ? (safeGrades.reduce((sum: number, s: any) => sum + (calculateGrade(s.score ?? 0, maxScore).point * ((safeCourses.find((c: any) => c.id === selectedCourse)?.unit || 0))), 0) / safeGrades.length).toFixed(2)
                      : '0.00'}
                  </p>
                  <p className="text-muted-foreground">Class Average GPA</p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          <Card>
            <CardHeader>
              <CardTitle>Grade Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {['A', 'B', 'C', 'D', 'E', 'F'].map((gradeLetter) => {
                  const count = safeGrades.filter((s: any) =>
                    calculateGrade(s.score ?? 0, maxScore).letter === gradeLetter
                  ).length;
                  const percentage = safeGrades.length > 0 ? (count / safeGrades.length * 100).toFixed(0) : 0;
                  return (
                    <div key={gradeLetter} className="flex items-center gap-4">
                      <Badge variant="outline" className="w-10 text-center">{gradeLetter}</Badge>
                      <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${percentage}%` }} />
                      </div>
                      <span className="w-16 text-right text-sm">{count} ({percentage}%)</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Import Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Import Grades</DialogTitle>
          </DialogHeader>
          <div className="p-4 space-y-4">
            <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-2">Drag & drop Excel/CSV file</p>
              <p className="text-xs text-muted-foreground">Columns: Matric Number, Score</p>
              <input type="file" accept=".xlsx,.xls,.csv" className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>
            <div className="p-3 bg-muted/50 rounded-lg text-sm">
              <p className="font-medium mb-2">Template Format:</p>
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left border-b">
                    <th className="pb-1">Matric Number</th>
                    <th className="pb-1">Score</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td className="font-mono">CSC24001</td><td>25</td></tr>
                  <tr><td className="font-mono">CSC24002</td><td>28</td></tr>
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowImportDialog(false)}>Cancel</Button>
              <Button>Import & Preview</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
