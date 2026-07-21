'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import { motion } from 'framer-motion';
import { Cake, Gift, Calendar, Plus, Search, Settings, Bell } from 'lucide-react';
import { useBirthdays, useUpdateBirthdaySettings } from '@/hooks/use-api';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function BirthdaysPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [announceTime, setAnnounceTime] = useState('09:00');
  const [message, setMessage] = useState('Happy Birthday {name}! 🎉');

  const { data: birthdaysData, isLoading, isError } = useBirthdays();
  const updateBirthdaySettings = useUpdateBirthdaySettings();

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading birthdays</div>;

  const students = birthdaysData ?? [];

  const todayBirthdays = students.filter((s: any) => s.daysUntilBirthday === 0);
  const upcomingBirthdays = students.filter((s: any) => s.daysUntilBirthday > 0 && s.daysUntilBirthday <= 30).sort((a: any, b: any) => a.daysUntilBirthday - b.daysUntilBirthday);
  const allBirthdays = students.filter((s: any) => 
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || s.matricNumber.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a: any, b: any) => a.daysUntilBirthday - b.daysUntilBirthday);

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const formatDate = (dob: string) => { const d = new Date(dob); return `${months[d.getMonth()]} ${d.getDate()}`; };

  const handleSaveSettings = () => {
    updateBirthdaySettings.mutate({
      enabled,
      announceAt: announceTime,
      message,
    });
    setShowSettings(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-foreground">Birthdays</h1><p className="text-muted-foreground mt-1">Never miss a classmate&apos;s birthday</p></div>
        <Button variant="outline" onClick={() => setShowSettings(true)}><Settings className="h-4 w-4 mr-2" />Settings</Button>
      </div>

      <PrepiumPromo variant="card" placement="birthdays-page" />

      <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Today</p><p className="text-3xl font-bold text-pink-500">{todayBirthdays.length}</p></div><div className="p-3 rounded-xl bg-pink-500/10"><Cake className="h-6 w-6 text-pink-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.1 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">This Month</p><p className="text-3xl font-bold text-foreground">{students.filter((s: any) => s.daysUntilBirthday <= 30).length}</p></div><div className="p-3 rounded-xl bg-purple-500/10"><Gift className="h-6 w-6 text-purple-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.2 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Auto-Announce</p><p className="text-3xl font-bold text-foreground">{enabled ? 'ON' : 'OFF'}</p></div><div className="p-3 rounded-xl bg-green-500/10"><Bell className="h-6 w-6 text-green-500" /></div></div></CardContent></Card></motion.div>
      </motion.div>

      {todayBirthdays.length > 0 && (
        <Card className="border-pink-500/20 bg-pink-500/5">
          <CardHeader><CardTitle className="flex items-center gap-2"><Cake className="h-5 w-5 text-pink-500" />Today&apos;s Birthdays 🎂</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {todayBirthdays.map((s: any) => (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg bg-background">
                <Avatar className="h-12 w-12 border-2 border-pink-500"><AvatarFallback className="bg-pink-500/10 text-pink-500">{getInitials(s.fullName)}</AvatarFallback></Avatar>
                <div className="flex-1"><p className="font-medium">{s.fullName}</p><p className="text-sm text-muted-foreground">Turning {s.ageTurning} • {s.matricNumber}</p></div>
                <Badge variant="secondary" className="bg-pink-500/10 text-pink-500">Today!</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Upcoming Birthdays</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {upcomingBirthdays.map((s: any, index: number) => (
            <motion.div
              key={s.id}
              whileInView={{ opacity: 1, y: 0 }}
              initial={{ opacity: 0, y: 20 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ scale: 1.01 }}
              className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
            >
              <Avatar className="h-10 w-10"><AvatarFallback>{getInitials(s.fullName)}</AvatarFallback></Avatar>
              <div className="flex-1"><p className="font-medium">{s.fullName}</p><p className="text-sm text-muted-foreground">{formatDate(s.dateOfBirth)} • Turning {s.ageTurning}</p></div>
              <Badge variant={s.daysUntilBirthday <= 7 ? 'default' as const : 'secondary' as const}>{s.daysUntilBirthday === 1 ? 'Tomorrow' : `${s.daysUntilBirthday} days`}</Badge>
            </motion.div>
          ))}
          {upcomingBirthdays.length === 0 && <div className="text-center py-8 text-muted-foreground">No upcoming birthdays in the next 30 days</div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Birthdays</CardTitle>
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search students..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Matric No.</TableHead><TableHead>Birthday</TableHead><TableHead>Turning</TableHead><TableHead>Days Until</TableHead></TableRow></TableHeader>
              <TableBody>
                {allBirthdays.map((s: any) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.fullName}</TableCell>
                    <TableCell className="font-mono">{s.matricNumber}</TableCell>
                    <TableCell>{formatDate(s.dateOfBirth)}</TableCell>
                    <TableCell>{s.ageTurning}</TableCell>
                    <TableCell><Badge variant={s.daysUntilBirthday === 0 ? 'default' as const : s.daysUntilBirthday <= 7 ? 'secondary' as const : 'outline' as const}>{s.daysUntilBirthday === 0 ? 'Today!' : s.daysUntilBirthday === 1 ? 'Tomorrow' : `${s.daysUntilBirthday} days`}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Birthday Settings</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between p-3 rounded-lg border"><div><p className="font-medium">Auto-announce Birthdays</p><p className="text-sm text-muted-foreground">Automatically post birthday wishes</p></div><Switch checked={enabled} onCheckedChange={setEnabled} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Announcement Time</label><Input type="time" value={announceTime} onChange={e => setAnnounceTime(e.target.value)} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Birthday Message</label><Input value={message} onChange={e => setMessage(e.target.value)} placeholder="Happy Birthday {name}!" /><p className="text-xs text-muted-foreground">Use {'{name}'} as a placeholder for the student&apos;s name</p></div>
            <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setShowSettings(false)}>Cancel</Button><Button onClick={handleSaveSettings} disabled={updateBirthdaySettings.isPending}>Save Settings</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
