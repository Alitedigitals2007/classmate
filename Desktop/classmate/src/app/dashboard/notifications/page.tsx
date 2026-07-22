'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { motion } from 'framer-motion';
import {
  Bell, CheckCheck, Trash2, Mail, Smartphone, MessageSquare,
  CreditCard, Calendar, GraduationCap, Award, AlertCircle, Settings,
} from 'lucide-react';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, useDeleteNotification } from '@/hooks/use-api';

const notificationIcons: Record<string, any> = {
  NEW_ANNOUNCEMENT: { icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  ASSIGNMENT_DEADLINE: { icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  GRADES_PUBLISHED: { icon: Award, color: 'text-green-500', bg: 'bg-green-500/10' },
  PAYMENT_SUCCESS: { icon: CreditCard, color: 'text-green-500', bg: 'bg-green-500/10' },
  NEW_RESOURCE: { icon: GraduationCap, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  BIRTHDAY: { icon: AlertCircle, color: 'text-pink-500', bg: 'bg-pink-500/10' },
  SUBSCRIPTION_DUE: { icon: CreditCard, color: 'text-red-500', bg: 'bg-red-500/10' },
  NEW_ASSIGNMENT: { icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ATTENDANCE_PUBLISHED: { icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-500/10' },
};

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  const diff = Date.now() - date.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return date.toLocaleDateString();
};

export default function NotificationsPage() {
  const { data: notifications, isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotif = useDeleteNotification();
  const [activeTab, setActiveTab] = useState('all');
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [inAppEnabled, setInAppEnabled] = useState(true);

  const safeNotifications = notifications || [];
  const filtered = activeTab === 'unread' ? safeNotifications.filter(n => !n.isRead) : safeNotifications;
  const unreadCount = safeNotifications.filter(n => !n.isRead).length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div><h1 className="text-3xl font-bold text-foreground">Notifications</h1><p className="text-muted-foreground mt-1">Stay updated with class activities</p></div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[1,2,3].map(i => <Card key={i}><CardContent className="p-6"><div className="h-16 bg-muted animate-pulse rounded" /></CardContent></Card>)}
        </div>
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-foreground">Notifications</h1><p className="text-muted-foreground mt-1">Stay updated with class activities</p></div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()} disabled={unreadCount === 0 || markAllRead.isPending}><CheckCheck className="h-4 w-4 mr-2" />Mark all read</Button>
        </div>
      </div>

      <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Total</p><p className="text-3xl font-bold">{safeNotifications.length}</p></div><div className="p-3 rounded-xl bg-blue-500/10"><Bell className="h-6 w-6 text-blue-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.1 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Unread</p><p className="text-3xl font-bold text-red-500">{unreadCount}</p></div><div className="p-3 rounded-xl bg-red-500/10"><AlertCircle className="h-6 w-6 text-red-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.2 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Channels</p><p className="text-3xl font-bold">{[emailEnabled, pushEnabled, inAppEnabled].filter(Boolean).length}/3</p></div><div className="p-3 rounded-xl bg-green-500/10"><Settings className="h-6 w-6 text-green-500" /></div></div></CardContent></Card></motion.div>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList><TabsTrigger value="all">All ({safeNotifications.length})</TabsTrigger><TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger></TabsList>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <ScrollArea className="h-[500px]">
                <div className="divide-y">
                  {filtered.map((n, index) => {
                    const cfg = notificationIcons[n.type] || notificationIcons.NEW_ANNOUNCEMENT;
                    return (
                      <motion.div
                        key={n.id}
                        whileInView={{ opacity: 1, x: 0 }}
                        initial={{ opacity: 0, x: -10 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.25, delay: index * 0.03 }}
                        className={`flex items-start gap-3 p-4 ${!n.isRead ? 'bg-primary/5' : ''}`}
                      >
                        <div className={`p-2 rounded-lg ${cfg.bg}`}><cfg.icon className={`h-5 w-5 ${cfg.color}`} /></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2"><p className="font-medium">{n.title}</p>{!n.isRead && <span className="h-2 w-2 rounded-full bg-primary" />}</div>
                          <p className="text-sm text-muted-foreground">{n.message}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-xs text-muted-foreground">{formatTime(n.createdAt)}</p>
                            {(n.channels || []).map((ch: string) => <Badge key={ch} variant="outline" className="text-xs">{ch === 'IN_APP' ? 'In-App' : ch === 'EMAIL' ? 'Email' : 'Push'}</Badge>)}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {!n.isRead && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => markRead.mutate(n.id)} disabled={markRead.isPending}><CheckCheck className="h-4 w-4" /></Button>}
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => deleteNotif.mutate(n.id)} disabled={deleteNotif.isPending}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </motion.div>
                    );
                  })}
                  {filtered.length === 0 && <div className="flex flex-col items-center justify-center py-12"><Bell className="h-12 w-12 text-muted-foreground mb-4 opacity-50" /><p className="text-muted-foreground">No notifications</p></div>}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="unread" className="space-y-4">
          <Card><CardContent className="p-0"><ScrollArea className="h-[500px]"><div className="divide-y">{filtered.map(n => { const cfg = notificationIcons[n.type] || notificationIcons.NEW_ANNOUNCEMENT; return (<div key={n.id} className="flex items-start gap-3 p-4 bg-primary/5"><div className={`p-2 rounded-lg ${cfg.bg}`}><cfg.icon className={`h-5 w-5 ${cfg.color}`} /></div><div className="flex-1 min-w-0"><div className="flex items-center gap-2"><p className="font-medium">{n.title}</p><span className="h-2 w-2 rounded-full bg-primary" /></div><p className="text-sm text-muted-foreground">{n.message}</p><p className="text-xs text-muted-foreground mt-1">{formatTime(n.createdAt)}</p></div><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => markRead.mutate(n.id)} disabled={markRead.isPending}><CheckCheck className="h-4 w-4" /></Button></div>); })}{filtered.length === 0 && <div className="flex flex-col items-center justify-center py-12"><CheckCheck className="h-12 w-12 text-green-500 mb-4 opacity-50" /><p className="text-muted-foreground">All caught up!</p></div>}</div></ScrollArea></CardContent></Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader><CardTitle>Notification Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg border"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-muted"><Mail className="h-5 w-5" /></div><div><p className="font-medium">Email Notifications</p><p className="text-sm text-muted-foreground">Receive notifications via email</p></div></div><Switch checked={emailEnabled} onCheckedChange={setEmailEnabled} /></div>
          <div className="flex items-center justify-between p-3 rounded-lg border"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-muted"><Smartphone className="h-5 w-5" /></div><div><p className="font-medium">Push Notifications</p><p className="text-sm text-muted-foreground">Receive push notifications on your device</p></div></div><Switch checked={pushEnabled} onCheckedChange={setPushEnabled} /></div>
          <div className="flex items-center justify-between p-3 rounded-lg border"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-muted"><Bell className="h-5 w-5" /></div><div><p className="font-medium">In-App Notifications</p><p className="text-sm text-muted-foreground">Show notifications in the app</p></div></div><Switch checked={inAppEnabled} onCheckedChange={setInAppEnabled} /></div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
