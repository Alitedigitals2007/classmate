'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import {
  User, Settings, Bell, Shield, Palette, Save, Camera, Key,
  Mail, Smartphone, Lock, Eye, EyeOff, Trash2, LogOut,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useMutation } from '@tanstack/react-query';
import { NotificationToggle } from '@/components/classmate/notification-toggle';
import { Loader2 } from 'lucide-react';

async function fetchApiSettings<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);
  const [theme, setTheme] = useState('system');
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', phone: '', bio: '' });

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => fetchApiSettings('/api/settings/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  });

  const updatePasswordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) => fetchApiSettings('/api/settings/password', { method: 'PATCH', body: JSON.stringify(data) }),
  });

  const updateNotifPrefsMutation = useMutation({
    mutationFn: (data: { emailNotifs: boolean; pushNotifs: boolean }) => fetchApiSettings('/api/settings/notifications', { method: 'PATCH', body: JSON.stringify(data) }),
  });

  const getInitials = (name: string) => name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="space-y-6"
    >
      <div><h1 className="text-3xl font-bold text-foreground">Settings</h1><p className="text-muted-foreground mt-1">Manage your account and preferences</p></div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col md:flex-row gap-6">
        <TabsList className="flex-col h-auto md:w-48 bg-transparent">
          <TabsTrigger value="profile" className="justify-start w-full"><User className="mr-2 h-4 w-4" />Profile</TabsTrigger>
          <TabsTrigger value="notifications" className="justify-start w-full"><Bell className="mr-2 h-4 w-4" />Notifications</TabsTrigger>
          <TabsTrigger value="security" className="justify-start w-full"><Shield className="mr-2 h-4 w-4" />Security</TabsTrigger>
          <TabsTrigger value="appearance" className="justify-start w-full"><Palette className="mr-2 h-4 w-4" />Appearance</TabsTrigger>
        </TabsList>

        <div className="flex-1">
          {/* Profile */}
          <TabsContent value="profile" className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Profile Information</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20"><AvatarImage src={user?.image} alt={user?.name || 'User'} /><AvatarFallback className="text-2xl">{getInitials(profile.name)}</AvatarFallback></Avatar>
                  <div><Button variant="outline" size="sm"><Camera className="h-4 w-4 mr-2" />Change Photo</Button><p className="text-xs text-muted-foreground mt-2">JPG, PNG or GIF. Max 2MB.</p></div>
                </div>
                <Separator />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><label className="text-sm font-medium">Full Name</label><Input value={profile.name} onChange={e => setProfile(prev => ({ ...prev, name: e.target.value }))} /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Email</label><Input value={profile.email} disabled className="bg-muted/50" /><p className="text-xs text-muted-foreground">Contact support to change email</p></div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><label className="text-sm font-medium">Phone</label><Input value={profile.phone} onChange={e => setProfile(prev => ({ ...prev, phone: e.target.value }))} placeholder="08012345678" /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Role</label><Input value={user?.role || 'STUDENT'} disabled className="bg-muted/50" /></div>
                </div>
                <div className="space-y-2"><label className="text-sm font-medium">Bio</label><Textarea value={profile.bio} onChange={e => setProfile(prev => ({ ...prev, bio: e.target.value }))} placeholder="Tell us about yourself..." rows={3} /></div>
                <div className="flex justify-end"><Button disabled={updateProfileMutation.isPending} onClick={() => updateProfileMutation.mutate({ name: profile.name, phone: profile.phone, bio: profile.bio })}>{updateProfileMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}Save Changes</Button></div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Notification Preferences</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {[
                  { title: 'New Announcements', desc: 'Get notified when new announcements are posted', def: true },
                  { title: 'Assignment Deadlines', desc: 'Reminders before assignments are due', def: true },
                  { title: 'Grade Updates', desc: 'Alerts when grades are published', def: true },
                  { title: 'Birthday Alerts', desc: 'Notifications for classmate birthdays', def: true },
                ].map((item, i) => (
                  <NotificationToggle key={i} title={item.title} desc={item.desc} defaultEnabled={item.def} />
                ))}
                <Separator />
                <div className="flex items-center justify-between p-3 rounded-lg border"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-muted"><Mail className="h-5 w-5" /></div><div><p className="font-medium">Email Notifications</p><p className="text-sm text-muted-foreground">Receive notifications via email</p></div></div><Switch checked={emailNotifs} onCheckedChange={setEmailNotifs} /></div>
                <div className="flex items-center justify-between p-3 rounded-lg border"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-muted"><Smartphone className="h-5 w-5" /></div><div><p className="font-medium">Push Notifications</p><p className="text-sm text-muted-foreground">Receive push notifications on device</p></div></div><Switch checked={pushNotifs} onCheckedChange={setPushNotifs} /></div>
                <div className="flex justify-end"><Button disabled={updateNotifPrefsMutation.isPending} onClick={() => updateNotifPrefsMutation.mutate({ emailNotifs, pushNotifs })}>{updateNotifPrefsMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}Save Preferences</Button></div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security" className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><label className="text-sm font-medium">Current Password</label><div className="relative"><Input type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={passwordForm.currentPassword} onChange={e => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))} /><Button type="button" variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><label className="text-sm font-medium">New Password</label><Input type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={passwordForm.newPassword} onChange={e => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))} /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Confirm Password</label><Input type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={passwordForm.confirmPassword} onChange={e => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))} /></div>
                </div>
                <div className="flex justify-end"><Button disabled={updatePasswordMutation.isPending} onClick={() => { updatePasswordMutation.mutate({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword }); setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' }); }}>{updatePasswordMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Lock className="h-4 w-4 mr-2" />}Update Password</Button></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Two-Factor Authentication</CardTitle></CardHeader>
              <CardContent><div className="flex items-center justify-between p-3 rounded-lg border"><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-muted"><Key className="h-5 w-5" /></div><div><p className="font-medium">2FA Authentication</p><p className="text-sm text-muted-foreground">Add an extra layer of security</p></div></div><Switch checked={twoFactor} onCheckedChange={setTwoFactor} /></div></CardContent>
            </Card>
            <Card className="border-destructive/20">
              <CardHeader><CardTitle className="text-destructive">Danger Zone</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg border border-destructive/20"><div><p className="font-medium">Delete Account</p><p className="text-sm text-muted-foreground">Permanently delete your account and data</p></div><Button variant="destructive" onClick={() => setShowDeleteDialog(true)}><Trash2 className="h-4 w-4 mr-2" />Delete Account</Button></div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appearance */}
          <TabsContent value="appearance" className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {['light', 'dark', 'system'].map(t => (
                    <button key={t} className={`p-4 rounded-lg border-2 ${theme === t ? 'border-primary' : ''}`} onClick={() => setTheme(t)}>
                      <div className={`h-20 rounded-md mb-2 ${t === 'light' ? 'bg-white border' : t === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-r from-white to-gray-900'}`} />
                      <p className="text-sm font-medium capitalize text-center">{t}</p>
                    </button>
                  ))}
                </div>
                <div className="flex justify-end"><Button><Save className="h-4 w-4 mr-2" />Save Theme</Button></div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Delete Account</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">Are you sure you want to delete your account? This action cannot be undone. All your data will be permanently removed.</p>
            <div className="space-y-2"><label className="text-sm font-medium">Type DELETE to confirm</label><Input placeholder="DELETE" /></div>
            <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setShowDeleteDialog(false)}>Cancel</Button><Button variant="destructive"><Trash2 className="h-4 w-4 mr-2" />Delete Account</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}