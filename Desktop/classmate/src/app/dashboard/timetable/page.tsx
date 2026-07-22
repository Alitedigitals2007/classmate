'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import { motion } from 'framer-motion';
import { Plus, Download, Upload, Calendar, Clock, MapPin, Trash2, Edit } from 'lucide-react';
import { useTimetable, useCreateTimetableEntry, useCourses, fetchApi } from '@/hooks/use-api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-cyan-500'];

export default function TimetablePage() {
  const queryClient = useQueryClient();
  const { data: timetable, isLoading: ttLoading } = useTimetable();
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const createEntry = useCreateTimetableEntry();
  const deleteEntry = useMutation({
    mutationFn: (id: string) => fetchApi(`/api/timetable?id=${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timetable'] }),
  });

  const [viewMode, setViewMode] = useState<'week' | 'list'>('week');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [newEntry, setNewEntry] = useState({ courseId: '', dayOfWeek: 0, startTime: '', endTime: '', venue: '' });

  const handleAddEntry = () => {
    if (!newEntry.courseId || !newEntry.startTime || !newEntry.endTime) return;
    createEntry.mutate({
      courseId: newEntry.courseId,
      dayOfWeek: newEntry.dayOfWeek,
      startTime: newEntry.startTime,
      endTime: newEntry.endTime,
      venue: newEntry.venue || undefined,
    });
    setShowAddDialog(false);
    setNewEntry({ courseId: '', dayOfWeek: 0, startTime: '', endTime: '', venue: '' });
  };

  const handleDelete = (id: string) => {
    deleteEntry.mutate(id);
  };

  if (ttLoading || coursesLoading) return <div>Loading...</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-foreground">Timetable</h1><p className="text-muted-foreground mt-1">Manage your weekly class schedule</p></div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowImportDialog(true)}><Upload className="h-4 w-4 mr-2" />Import</Button>
          <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" />Export</Button>
          <Button onClick={() => setShowAddDialog(true)}><Plus className="h-4 w-4 mr-2" />Add Entry</Button>
        </div>
      </div>

      <PrepiumPromo variant="card" placement="timetable-page" />

      <div className="flex gap-2">
        <Button variant={viewMode === 'week' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('week')}>Week View</Button>
        <Button variant={viewMode === 'list' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('list')}>List View</Button>
      </div>

      {viewMode === 'week' ? (
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.4 }}>
        <Card>
          <CardHeader><CardTitle>Weekly Timetable</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <div className="grid grid-cols-6 gap-2 min-w-[800px]">
                {days.map((day, dayIdx) => (
                  <div key={day} className="space-y-2">
                    <div className="text-center font-medium text-sm py-2 bg-muted rounded-lg">{day}</div>
                    {(timetable ?? []).filter(t => t.dayOfWeek === dayIdx).map((entry, idx) => {
                      const colorIdx = (courses ?? []).findIndex(c => c.id === entry.courseId) % colors.length;
                      return (
                        <motion.div
                          key={entry.id}
                          whileInView={{ opacity: 1, y: 0 }}
                          initial={{ opacity: 0, y: 15 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.25, delay: idx * 0.05 }}
                          whileHover={{ scale: 1.03 }}
                          className={`${colors[colorIdx]} text-white p-3 rounded-lg text-xs space-y-1 group relative`}
                        >
                          <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 text-white hover:bg-white/20" onClick={() => handleDelete(entry.id)}><Trash2 className="h-3 w-3" /></Button>
                          <p className="font-bold">{entry.course?.code}</p>
                          <p className="opacity-90 line-clamp-2">{entry.course?.title}</p>
                          <div className="flex items-center gap-1"><Clock className="h-3 w-3" />{entry.startTime} - {entry.endTime}</div>
                          {entry.venue && <div className="flex items-center gap-1"><MapPin className="h-3 w-3" />{entry.venue}</div>}
                        </motion.div>
                      );
                    })}
                    {(timetable ?? []).filter(t => t.dayOfWeek === dayIdx).length === 0 && (
                      <div className="text-center text-xs text-muted-foreground py-4">No classes</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
        </motion.div>
      ) : (
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.4 }}>
        <Card>
          <CardHeader><CardTitle>All Entries</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(timetable ?? []).sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime)).map((entry, index) => (
                <motion.div
                  key={entry.id}
                  whileInView={{ opacity: 1, y: 0 }}
                  initial={{ opacity: 0, y: 15 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: index * 0.03 }}
                  className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors group"
                >
                  <div className="w-24 text-sm font-medium">{days[entry.dayOfWeek]}</div>
                  <div className="flex-1"><p className="font-medium">{entry.course?.code} - {entry.course?.title}</p><p className="text-sm text-muted-foreground">{entry.startTime} - {entry.endTime}{entry.venue && ` • ${entry.venue}`}</p></div>
                  <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100" onClick={() => handleDelete(entry.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
        </motion.div>
      )}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Add Timetable Entry</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Course</label>
              <Select value={newEntry.courseId} onValueChange={v => setNewEntry(prev => ({ ...prev, courseId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                <SelectContent>{(courses ?? []).map(c => <SelectItem key={c.id} value={c.id}>{c.code} - {c.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Day</label>
              <Select value={String(newEntry.dayOfWeek)} onValueChange={v => setNewEntry(prev => ({ ...prev, dayOfWeek: parseInt(v) }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{days.map((d, i) => <SelectItem key={i} value={String(i)}>{d}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium">Start Time</label><Input type="time" value={newEntry.startTime} onChange={e => setNewEntry(prev => ({ ...prev, startTime: e.target.value }))} /></div>
              <div className="space-y-2"><label className="text-sm font-medium">End Time</label><Input type="time" value={newEntry.endTime} onChange={e => setNewEntry(prev => ({ ...prev, endTime: e.target.value }))} /></div>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium">Venue</label><Input placeholder="LT 1, Lab 2, etc." value={newEntry.venue} onChange={e => setNewEntry(prev => ({ ...prev, venue: e.target.value }))} /></div>
            <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button><Button onClick={handleAddEntry}>Add Entry</Button></div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Import Timetable</DialogTitle></DialogHeader>
          <div className="p-4 space-y-4">
            <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-2">Drag & drop Excel/CSV file here</p>
              <p className="text-xs text-muted-foreground">or click to browse</p>
              <input type="file" accept=".xlsx,.xls,.csv" className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>
            <p className="text-sm text-muted-foreground">Template: Course Code, Day, Start Time, End Time, Venue</p>
            <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setShowImportDialog(false)}>Cancel</Button><Button>Import</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}