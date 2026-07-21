'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSuperAdminAnalytics } from '@/hooks/use-api';
import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Building2, DollarSign, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const { data, isLoading } = useSuperAdminAnalytics();

  const analytics = data as any;

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading analytics...</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground mt-1">Platform performance and growth metrics</p>
        </div>
        <div className="flex gap-2">
          <Button variant={period === 'monthly' ? 'default' : 'outline'} size="sm" onClick={() => setPeriod('monthly')}>Monthly</Button>
          <Button variant={period === 'yearly' ? 'default' : 'outline'} size="sm" onClick={() => setPeriod('yearly')}>Yearly</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.4, delay: 0 }}
          whileHover={{ scale: 1.02 }}
        >
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Workspaces</p>
                <p className="text-3xl font-bold text-foreground mt-1">{analytics?.totals?.totalWorkspaces || 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/10"><Building2 className="h-6 w-6 text-blue-500" /></div>
            </div>
          </CardContent>
        </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.4, delay: 0.1 }}
          whileHover={{ scale: 1.02 }}
        >
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Workspaces</p>
                <p className="text-3xl font-bold text-foreground mt-1">{analytics?.totals?.activeWorkspaces || 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-green-500/10"><Activity className="h-6 w-6 text-green-500" /></div>
            </div>
          </CardContent>
        </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.4, delay: 0.2 }}
          whileHover={{ scale: 1.02 }}
        >
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-3xl font-bold text-foreground mt-1">{analytics?.totals?.totalStudents || 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-purple-500/10"><Users className="h-6 w-6 text-purple-500" /></div>
            </div>
          </CardContent>
        </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.4, delay: 0.3 }}
          whileHover={{ scale: 1.02 }}
        >
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Students</p>
                <p className="text-3xl font-bold text-foreground mt-1">{analytics?.totals?.activeStudents || 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-orange-500/10"><TrendingUp className="h-6 w-6 text-orange-500" /></div>
            </div>
          </CardContent>
        </Card>
        </motion.div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.4 }}
          whileHover={{ scale: 1.01 }}
        >
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5 text-primary" /> Revenue Trends</CardTitle></CardHeader>
          <CardContent>
            {analytics?.revenueByMonth?.length > 0 ? (
              <div className="space-y-3">
                {analytics.revenueByMonth.map((r: any, i: number) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="text-sm font-medium">{r.month}</span>
                    <span className="text-sm font-bold text-primary">{formatCurrency(r.amount)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No revenue data yet</p>
            )}
          </CardContent>
        </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.4 }}
          whileHover={{ scale: 1.01 }}
        >
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /> Workspace Growth</CardTitle></CardHeader>
          <CardContent>
            {analytics?.workspaceGrowth?.length > 0 ? (
              <div className="space-y-3">
                {analytics.workspaceGrowth.map((w: any, i: number) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="text-sm font-medium">{w.month}</span>
                    <span className="text-sm font-bold">{w.count} new</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No growth data yet</p>
            )}
          </CardContent>
        </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.4 }}
        whileHover={{ scale: 1.01 }}
      >
      <Card>
        <CardHeader><CardTitle>Workspace Status Distribution</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {analytics?.statusDistribution?.map((s: any, idx: number) => (
              <motion.div
                key={s.status}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
              >
              <div className="p-4 rounded-lg border text-center">
                <p className="text-2xl font-bold">{s.count}</p>
                <Badge variant={s.status === 'ACTIVE' ? 'success' : s.status === 'EXPIRED' ? 'destructive' : 'warning'} className="mt-1">
                  {s.status}
                </Badge>
              </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
      </motion.div>
    </motion.div>
  );
}
