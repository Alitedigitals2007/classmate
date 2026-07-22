'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { Settings, Shield, Bell, CreditCard, Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SuperAdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    platformName: 'Classmate',
    supportEmail: 'support@classmate.app',
    activationBaseFee: '2000',
    activationPerStudent: '50',
    renewalBaseFee: '2000',
    renewalPerStudent: '30',
    minStudentLimit: '10',
    maxStudentLimit: '500',
    gracePeriodDays: '7',
    enableRegistration: true,
    enablePaystack: true,
    enableGoogleDrive: false,
    enableChat: true,
    enableBirthdays: true,
  });

  const updateField = (field: string, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    toast.success('Settings saved successfully');
    setSaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Platform configuration and preferences</p>
        </div>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4 }}
            whileHover={{ scale: 1.01 }}
          >
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5 text-primary" /> Platform Settings</CardTitle><CardDescription>Basic platform configuration</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Platform Name</Label>
                  <Input value={settings.platformName} onChange={e => updateField('platformName', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Support Email</Label>
                  <Input type="email" value={settings.supportEmail} onChange={e => updateField('supportEmail', e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Grace Period (days)</Label>
                <Input type="number" value={settings.gracePeriodDays} onChange={e => updateField('gracePeriodDays', e.target.value)} className="w-32" />
              </div>
            </CardContent>
          </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="pricing" className="mt-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4 }}
            whileHover={{ scale: 1.01 }}
          >
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5 text-primary" /> Pricing Configuration</CardTitle><CardDescription>Subscription fee structure</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Activation Base Fee (₦)</Label>
                  <Input type="number" value={settings.activationBaseFee} onChange={e => updateField('activationBaseFee', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Per Student Activation (₦)</Label>
                  <Input type="number" value={settings.activationPerStudent} onChange={e => updateField('activationPerStudent', e.target.value)} />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Renewal Base Fee (₦)</Label>
                  <Input type="number" value={settings.renewalBaseFee} onChange={e => updateField('renewalBaseFee', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Per Student Renewal (₦)</Label>
                  <Input type="number" value={settings.renewalPerStudent} onChange={e => updateField('renewalPerStudent', e.target.value)} />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Min Student Limit</Label>
                  <Input type="number" value={settings.minStudentLimit} onChange={e => updateField('minStudentLimit', e.target.value)} className="w-32" />
                </div>
                <div className="space-y-2">
                  <Label>Max Student Limit</Label>
                  <Input type="number" value={settings.maxStudentLimit} onChange={e => updateField('maxStudentLimit', e.target.value)} className="w-32" />
                </div>
              </div>
            </CardContent>
          </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="features" className="mt-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4 }}
            whileHover={{ scale: 1.01 }}
          >
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary" /> Feature Toggles</CardTitle><CardDescription>Enable or disable platform features</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div><p className="font-medium">User Registration</p><p className="text-sm text-muted-foreground">Allow new users to register</p></div>
                <Switch checked={settings.enableRegistration} onCheckedChange={v => updateField('enableRegistration', v)} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="font-medium">Paystack Payments</p><p className="text-sm text-muted-foreground">Enable payment processing</p></div>
                <Switch checked={settings.enablePaystack} onCheckedChange={v => updateField('enablePaystack', v)} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="font-medium">Google Drive</p><p className="text-sm text-muted-foreground">Enable Google Drive integration</p></div>
                <Switch checked={settings.enableGoogleDrive} onCheckedChange={v => updateField('enableGoogleDrive', v)} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="font-medium">Chat System</p><p className="text-sm text-muted-foreground">Enable class chat</p></div>
                <Switch checked={settings.enableChat} onCheckedChange={v => updateField('enableChat', v)} />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="font-medium">Birthday Announcements</p><p className="text-sm text-muted-foreground">Auto-announce birthday celebrations</p></div>
                <Switch checked={settings.enableBirthdays} onCheckedChange={v => updateField('enableBirthdays', v)} />
              </div>
            </CardContent>
          </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button className="rounded-xl shadow-lg" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save Settings
        </Button>
      </div>
    </motion.div>
  );
}
