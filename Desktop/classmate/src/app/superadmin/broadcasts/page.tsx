'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useSuperAdminBroadcasts, useSendBroadcast } from '@/hooks/use-api';
import { formatDateTime } from '@/lib/utils';
import { motion } from 'framer-motion';
import { MessageSquare, Plus, Send } from 'lucide-react';
import { toast } from 'sonner';
import type { AdminBroadcast } from '@/types';

export default function BroadcastsPage() {
  const { data: broadcasts, isLoading } = useSuperAdminBroadcasts();
  const sendBroadcast = useSendBroadcast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'INFO', targetType: 'all', targetIds: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.message) {
      toast.error('Title and message are required');
      return;
    }
    try {
      await sendBroadcast.mutateAsync({
        ...form,
        targetIds: form.targetIds ? form.targetIds.split(',').map(s => s.trim()) : [],
      });
      toast.success('Broadcast sent successfully');
      setOpen(false);
      setForm({ title: '', message: '', type: 'INFO', targetType: 'all', targetIds: '' });
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const broadcastList = (broadcasts || []) as AdminBroadcast[];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Broadcasts</h1>
          <p className="text-muted-foreground mt-1">Send and manage platform-wide announcements</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-lg"><Plus className="h-4 w-4 mr-2" /> New Broadcast</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Send Broadcast</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Broadcast title" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <Textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} placeholder="Your message..." rows={5} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Type</label>
                  <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INFO">Info</SelectItem>
                      <SelectItem value="WARNING">Warning</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                      <SelectItem value="PROMO">Promo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Target</label>
                  <Select value={form.targetType} onValueChange={v => setForm(p => ({ ...p, targetType: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="workspaces">Specific Workspaces</SelectItem>
                      <SelectItem value="users">Specific Users</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {form.targetType !== 'all' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">{form.targetType === 'workspaces' ? 'Workspace IDs' : 'User IDs'} (comma-separated)</label>
                  <Input value={form.targetIds} onChange={e => setForm(p => ({ ...p, targetIds: e.target.value }))} placeholder="id1, id2, id3" />
                </div>
              )}
              <Button type="submit" className="w-full rounded-xl shadow-lg" disabled={sendBroadcast.isPending}>
                <Send className="h-4 w-4 mr-2" /> Send Broadcast
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.4 }}
        whileHover={{ scale: 1.01 }}
      >
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5 text-primary" /> Broadcast History</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Sent By</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : broadcastList.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No broadcasts sent yet</TableCell></TableRow>
              ) : broadcastList.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{b.title}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-xs">{b.message}</p>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant={b.type === 'URGENT' ? 'destructive' : b.type === 'WARNING' ? 'warning' : 'default'}>{b.type}</Badge></TableCell>
                  <TableCell className="text-sm capitalize">{b.targetType}</TableCell>
                  <TableCell>{b.sender?.name || 'System'}</TableCell>
                  <TableCell>{formatDateTime(b.sentAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      </motion.div>
    </motion.div>
  );
}
