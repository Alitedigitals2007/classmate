'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import {
  Building2,
  Users,
  CreditCard,
  TrendingUp,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  GraduationCap,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  FileText,
} from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useSuperAdminStats, useSuperAdminWorkspaces, useSuperAdminPayments } from '@/hooks/use-api';

const formatNumber = (n: number) => n.toLocaleString('en-NG');

export default function SuperAdminDashboard() {
  const { data: statsData, isLoading: statsLoading } = useSuperAdminStats();
  const { data: workspacesData, isLoading: wsLoading } = useSuperAdminWorkspaces({ page: 1 });
  const { data: paymentsData, isLoading: payLoading } = useSuperAdminPayments({ page: 1 });

  if (statsLoading || wsLoading || payLoading) return <div>Loading...</div>;

  const graceCount = statsData?.workspacesByStatus?.find((w: { status: string; count: number }) => w.status === 'grace')?.count ?? 0;
  const expiredCount = statsData?.workspacesByStatus?.find((w: { status: string; count: number }) => w.status === 'expired')?.count ?? 0;

  const stats: { name: string; value: string; icon: any; color: string; bg: string; change?: string; changeType?: 'up' | 'down' }[] = [
    { name: 'Total Workspaces', value: formatNumber(statsData?.totalWorkspaces ?? 0), icon: Building2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { name: 'Active Workspaces', value: formatNumber(statsData?.activeWorkspaces ?? 0), icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
    { name: 'Total Students', value: formatNumber(statsData?.totalStudents ?? 0), icon: Users, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { name: 'Monthly Revenue', value: formatCurrency(statsData?.monthlyRevenue ?? 0), icon: DollarSign, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Super Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Platform overview and workspace management
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl shadow-lg" asChild>
            <Link href="/superadmin/workspaces">View All Workspaces</Link>
          </Button>
          <Button className="rounded-xl shadow-lg" asChild>
            <Link href="/superadmin/broadcasts">Send Broadcast</Link>
          </Button>
        </div>
      </div>

      {/* Prepium Banner */}
      <PrepiumPromo variant="banner" placement="superadmin-dashboard" />

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4, delay: idx * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.name}</p>
                    <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                    {'change' in stat && (
                      <div className="flex items-center gap-1 mt-2">
                        <span className={`text-sm font-medium ${stat.changeType === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                          {stat.changeType === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                          {stat.change}
                        </span>
                        <span className="text-xs text-muted-foreground">vs last month</span>
                      </div>
                    )}
                  </div>
                  <div className={stat.bg + ' p-3 rounded-xl'}>
                    <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Recent Workspaces */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4 }}
            whileHover={{ scale: 1.01 }}
          >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Recent Workspaces
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/superadmin/workspaces">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Workspace</TableHead>
                      <TableHead>School</TableHead>
                      <TableHead className="text-center">Students</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Expiry</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(workspacesData?.workspaces ?? []).map((workspace: any) => (
                      <TableRow key={workspace.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{workspace.name}</p>
                            <p className="text-xs text-muted-foreground">{workspace.id}</p>
                          </div>
                        </TableCell>
                        <TableCell>{workspace.school}</TableCell>
                        <TableCell className="text-center font-medium">{workspace.activeStudents}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              workspace.status === 'active' ? 'success' :
                              workspace.status === 'grace' ? 'warning' :
                              'destructive'
                            }
                          >
                            {workspace.status.charAt(0).toUpperCase() + workspace.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>{workspace.subscription?.expiresAt ? new Date(workspace.subscription.expiresAt).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</TableCell>
                        <TableCell className="text-right font-medium text-primary">{formatCurrency(0)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          </motion.div>

          {/* Recent Payments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4 }}
            whileHover={{ scale: 1.01 }}
          >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Recent Payments
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/superadmin/payments">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Workspace</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(paymentsData?.payments ?? []).map((payment: any) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-mono text-sm">{payment.paystackReference || payment.id}</TableCell>
                        <TableCell>{payment.workspaceId}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(payment.amount)}</TableCell>
                        <TableCell>{payment.method ?? 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant={payment.status === 'success' ? 'success' : 'destructive'}>
                            {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(payment.paidAt || payment.createdAt).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
          </motion.div>
        </div>

        {/* Right Column - Quick Actions */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4 }}
            whileHover={{ scale: 1.01 }}
          >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start gap-3 rounded-xl shadow-lg" asChild>
                <Link href="/superadmin/workspaces/create">
                  <Building2 className="h-4 w-4" />
                  Create Workspace
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3 rounded-xl shadow-lg" asChild>
                <Link href="/superadmin/broadcasts/create">
                  <MessageSquare className="h-4 w-4" />
                  Send Broadcast
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3 rounded-xl shadow-lg" asChild>
                <Link href="/superadmin/payments">
                  <CreditCard className="h-4 w-4" />
                  Review Payments
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3 rounded-xl shadow-lg" asChild>
                <Link href="/superadmin/analytics">
                  <TrendingUp className="h-4 w-4" />
                  View Analytics
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-3 rounded-xl shadow-lg" asChild>
                <Link href="/superadmin/reports">
                  <FileText className="h-4 w-4" />
                  Generate Reports
                </Link>
              </Button>
            </CardContent>
          </Card>
          </motion.div>

          {/* Platform Health */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4 }}
            whileHover={{ scale: 1.01 }}
          >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Platform Health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="font-medium">All systems operational</span>
                </div>
                <Badge variant="success">Healthy</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 border border-yellow-100">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-yellow-500" />
                  <span className="font-medium">{graceCount} workspace{graceCount !== 1 ? 's' : ''} in grace period</span>
                </div>
                <Badge variant="warning">Monitor</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-100">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <span className="font-medium">{expiredCount} workspace{expiredCount !== 1 ? 's' : ''} expired</span>
                </div>
                <Badge variant="destructive">Action Needed</Badge>
              </div>
              <div className="pt-2 border-t">
                <p className="text-sm text-muted-foreground">Last updated: Just now</p>
              </div>
            </CardContent>
          </Card>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}