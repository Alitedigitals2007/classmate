'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft, Building2, CreditCard, RefreshCw, Shield, Users, Activity,
  Mail, Phone, Calendar, CheckCircle, AlertCircle, Pause, Play,
  DollarSign, FileText, Pencil, Trash2,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

interface WorkspaceDetail {
  id: string;
  name: string;
  slug: string;
  school: string;
  faculty: string;
  department: string;
  level: string;
  className: string;
  academicSession: string;
  semester: string;
  studentLimit: number;
  status: string;
  activeStudents: number;
  totalPayments: number;
  totalCourses: number;
  totalAssignments: number;
  totalAnnouncements: number;
  totalEvents: number;
  owner: { id: string; name: string; email: string; phone?: string; status: string; lastLoginAt?: string };
  assistant?: { id: string; name: string; email: string } | null;
  subscription?: {
    status: string;
    activationFee?: number;
    renewalFee?: number;
    activatedAt?: string;
    expiresAt?: string;
    autoRenew?: boolean;
  } | null;
}

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  paystackReference?: string;
  invoiceNumber?: string;
  description?: string;
  paidAt?: string;
  createdAt: string;
}

interface Student {
  id: string;
  matricNumber: string;
  fullName: string;
  email: string;
  level: string;
  department: string;
  createdAt: string;
}

interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  newValue?: unknown;
  createdAt: string;
}

export default function WorkspaceDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;

  const [data, setData] = useState<{
    workspace: WorkspaceDetail;
    payments: Payment[];
    students: Student[];
    recentActivity: ActivityLog[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Dialogs
  const [actionDialog, setActionDialog] = useState<
    | { type: 'suspend'; reason?: string }
    | { type: 'extend'; days: number }
    | { type: 'limits'; studentLimit: number }
    | { type: 'manualPayment'; amount: number; reference: string; description: string }
    | { type: 'resetUsage' }
    | null
  >(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/superadmin/workspaces/${id}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Failed to load workspace');
        return;
      }
      const json = await res.json();
      setData(json);
    } catch (e: any) {
      toast.error(e?.message || 'Failed to load workspace');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const performAction = async (
    action: string,
    data?: Record<string, unknown>
  ) => {
    try {
      const res = await fetch(`/api/superadmin/workspaces/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, data }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Action failed');
        return false;
      }
      toast.success(`Workspace ${action}ed successfully`);
      setActionDialog(null);
      await fetchData();
      return true;
    } catch (e: any) {
      toast.error(e?.message || 'Action failed');
      return false;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Loading workspace...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Workspace not found</p>
        <Button asChild className="mt-4" variant="outline">
          <Link href="/superadmin/workspaces">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Link>
        </Button>
      </div>
    );
  }

  const ws = data.workspace;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/superadmin/workspaces">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold">{ws.name}</h1>
              <Badge variant={ws.status === 'ACTIVE' ? 'success' : ws.status === 'SUSPENDED' ? 'destructive' : 'warning'}>
                {ws.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {ws.school} · {ws.department} · {ws.level}
            </p>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {ws.status === 'SUSPENDED' || ws.status === 'EXPIRED' ? (
            <Button onClick={() => performAction('activate')} variant="default">
              <Play className="h-4 w-4 mr-2" />
              Activate
            </Button>
          ) : (
            <Button
              variant="destructive"
              onClick={() => setActionDialog({ type: 'suspend' })}
            >
              <Pause className="h-4 w-4 mr-2" />
              Suspend
            </Button>
          )}
          <Button variant="outline" onClick={() => setActionDialog({ type: 'extend', days: 30 })}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Extend
          </Button>
          <Button variant="outline" onClick={() => setActionDialog({ type: 'limits', studentLimit: ws.studentLimit })}>
            <Users className="h-4 w-4 mr-2" />
            Limits
          </Button>
          <Button variant="outline" onClick={() => setActionDialog({ type: 'manualPayment', amount: 0, reference: `MAN-${Date.now()}`, description: '' })}>
            <DollarSign className="h-4 w-4 mr-2" />
            Manual Payment
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Active Students</p>
            <p className="text-3xl font-bold mt-1">
              {ws.activeStudents} <span className="text-base font-normal text-muted-foreground">/ {ws.studentLimit}</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Courses</p>
            <p className="text-3xl font-bold mt-1">{ws.totalCourses}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Assignments</p>
            <p className="text-3xl font-bold mt-1">{ws.totalAssignments}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Payments</p>
            <p className="text-3xl font-bold mt-1">{ws.totalPayments}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Students ({data.students.length})</TabsTrigger>
          <TabsTrigger value="payments">Payments ({data.payments.length})</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Workspace Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow label="Name" value={ws.name} />
                <InfoRow label="Slug" value={ws.slug} />
                <InfoRow label="School" value={ws.school} />
                <InfoRow label="Faculty" value={ws.faculty} />
                <InfoRow label="Department" value={ws.department} />
                <InfoRow label="Level" value={ws.level} />
                <InfoRow label="Class" value={ws.className} />
                <InfoRow label="Session" value={`${ws.academicSession} · ${ws.semester}`} />
                <InfoRow label="Student Limit" value={String(ws.studentLimit)} />
                <InfoRow label="Status" value={
                  <Badge variant={ws.status === 'ACTIVE' ? 'success' : 'destructive'}>{ws.status}</Badge>
                } />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Owner</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <InfoRow label="Name" value={ws.owner.name} />
                <InfoRow label="Email" value={
                  <a className="flex items-center gap-2 text-primary underline" href={`mailto:${ws.owner.email}`}>
                    <Mail className="h-3 w-3" />
                    {ws.owner.email}
                  </a>
                } />
                {ws.owner.phone && (
                  <InfoRow label="Phone" value={
                    <span className="flex items-center gap-2">
                      <Phone className="h-3 w-3" />
                      {ws.owner.phone}
                    </span>
                  } />
                )}
                <InfoRow label="User Status" value={
                  <Badge variant={ws.owner.status === 'ACTIVE' ? 'success' : 'destructive'}>
                    {ws.owner.status}
                  </Badge>
                } />
                {ws.owner.lastLoginAt && (
                  <InfoRow label="Last Login" value={
                    <span className="flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      {formatDate(ws.owner.lastLoginAt)}
                    </span>
                  } />
                )}
                {ws.assistant && (
                  <InfoRow label="Assistant" value={`${ws.assistant.name} (${ws.assistant.email})`} />
                )}
              </CardContent>
            </Card>

            {ws.subscription && (
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Subscription
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-3">
                  <InfoRow label="Status" value={
                    <Badge variant={ws.subscription.status === 'ACTIVE' ? 'success' : 'warning'}>
                      {ws.subscription.status}
                    </Badge>
                  } />
                  {ws.subscription.expiresAt && (
                    <InfoRow label="Expires" value={formatDate(ws.subscription.expiresAt)} />
                  )}
                  {ws.subscription.activatedAt && (
                    <InfoRow label="Activated" value={formatDate(ws.subscription.activatedAt)} />
                  )}
                  {typeof ws.subscription.renewalFee === 'number' && (
                    <InfoRow label="Renewal Fee" value={formatCurrency(ws.subscription.renewalFee)} />
                  )}
                  {typeof ws.subscription.autoRenew === 'boolean' && (
                    <InfoRow label="Auto Renew" value={ws.subscription.autoRenew ? 'On' : 'Off'} />
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle>Active Students</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Matric</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Added</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.students.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No students yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.students.map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="font-mono text-xs">{s.matricNumber}</TableCell>
                        <TableCell className="font-medium">{s.fullName}</TableCell>
                        <TableCell>{s.email}</TableCell>
                        <TableCell>{s.level}</TableCell>
                        <TableCell>{s.department}</TableCell>
                        <TableCell>{formatDate(s.createdAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Recent Payments</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.payments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No payments recorded
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.payments.map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="font-mono text-xs">{p.invoiceNumber ?? p.paystackReference ?? '-'}</TableCell>
                        <TableCell>{p.description ?? '-'}</TableCell>
                        <TableCell className="font-medium">{formatCurrency(p.amount)}</TableCell>
                        <TableCell>{p.method ?? '-'}</TableCell>
                        <TableCell>
                          <Badge variant={p.status === 'SUCCESS' ? 'success' : p.status === 'FAILED' ? 'destructive' : 'warning'}>
                            {p.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{p.paidAt ? formatDate(p.paidAt) : formatDate(p.createdAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Recent Audit Log</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.recentActivity.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-8">No recent activity</p>
              ) : (
                data.recentActivity.map(log => (
                  <div key={log.id} className="flex items-center justify-between p-3 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{log.action}</p>
                      <p className="text-xs text-muted-foreground">{log.entityType}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{formatDate(log.createdAt)}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!actionDialog} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="capitalize">{actionDialog?.type.replace(/([A-Z])/g, ' $1').trim()}</DialogTitle>
          </DialogHeader>
          {actionDialog?.type === 'suspend' && (
            <div className="space-y-4">
              <p className="text-sm text-destructive">
                Suspending will prevent the workspace from being accessed.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
                <Button variant="destructive" onClick={() => performAction('suspend')}>Suspend</Button>
              </div>
            </div>
          )}
          {actionDialog?.type === 'extend' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Extend subscription</p>
              <Input
                type="number"
                value={actionDialog.days}
                min={1}
                onChange={e => setActionDialog({ type: 'extend', days: Number(e.target.value) })}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
                <Button onClick={() => performAction('extend', { days: actionDialog.days })}>Extend {actionDialog.days} days</Button>
              </div>
            </div>
          )}
          {actionDialog?.type === 'limits' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Set new student limit (1-500)</p>
              <Input
                type="number"
                value={actionDialog.studentLimit}
                min={1}
                max={500}
                onChange={e => setActionDialog({ type: 'limits', studentLimit: Number(e.target.value) })}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
                <Button onClick={() => performAction('updateLimits', { studentLimit: actionDialog.studentLimit })}>Save</Button>
              </div>
            </div>
          )}
          {actionDialog?.type === 'manualPayment' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Record a manual payment</p>
              <Input
                type="number"
                placeholder="Amount (NGN)"
                value={actionDialog.amount || ''}
                onChange={e => setActionDialog({ ...actionDialog, amount: Number(e.target.value) })}
              />
              <Input
                placeholder="Reference"
                value={actionDialog.reference}
                onChange={e => setActionDialog({ ...actionDialog, reference: e.target.value })}
              />
              <Input
                placeholder="Description"
                value={actionDialog.description}
                onChange={e => setActionDialog({ ...actionDialog, description: e.target.value })}
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
                <Button onClick={() => performAction('manualPayment', {
                  amount: actionDialog.amount,
                  reference: actionDialog.reference,
                  description: actionDialog.description,
                })}>Record {formatCurrency(actionDialog.amount || 0)}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}
