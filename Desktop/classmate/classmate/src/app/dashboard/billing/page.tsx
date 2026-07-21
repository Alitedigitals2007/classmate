'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import { motion } from 'framer-motion';
import {
  CreditCard, Download, Check, Clock, AlertCircle, Plus,
  Calendar, TrendingUp, Wallet, Receipt, RefreshCw,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useBillingInfo, useBillingAction } from '@/hooks/use-api';

export default function BillingPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [upgradeLimit, setUpgradeLimit] = useState(0);

  const { data: billing, isLoading, isError, refetch } = useBillingInfo();
  const billingAction = useBillingAction();

  useEffect(() => {
    if (billing?.studentLimit && upgradeLimit === 0) {
      setUpgradeLimit(billing.studentLimit + 10);
    }
  }, [billing?.studentLimit, upgradeLimit]);

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading billing data</div>;

  const payments = billing?.paymentHistory ?? [];

  const statusConfig: Record<string, { icon: any; color: string; bg: string; variant: 'success' | 'destructive' | 'secondary' | 'outline'; label: string }> = {
    SUCCESS: { icon: Check, color: 'text-green-500', bg: 'bg-green-500/10', variant: 'success', label: 'Success' },
    PENDING: { icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-500/10', variant: 'secondary', label: 'Pending' },
    FAILED: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10', variant: 'destructive', label: 'Failed' },
    REFUNDED: { icon: RefreshCw, color: 'text-blue-500', bg: 'bg-blue-500/10', variant: 'secondary', label: 'Refunded' },
  };

  const subStatusLabels: Record<string, { label: string; variant: 'success' | 'destructive' | 'secondary' | 'outline'; color: string; bg: string; icon: any }> = {
    ACTIVE: { label: 'Active', variant: 'success', color: 'text-green-500', bg: 'bg-green-500/10', icon: Check },
    EXPIRED: { label: 'Expired', variant: 'destructive', color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertCircle },
    CANCELLED: { label: 'Cancelled', variant: 'secondary', color: 'text-gray-500', bg: 'bg-gray-500/10', icon: AlertCircle },
    GRACE_PERIOD: { label: 'Grace Period', variant: 'secondary', color: 'text-yellow-500', bg: 'bg-yellow-500/10', icon: Clock },
    PENDING_RENEWAL: { label: 'Pending Renewal', variant: 'secondary', color: 'text-yellow-500', bg: 'bg-yellow-500/10', icon: Clock },
  };

  const subStatusKey = billing?.subscriptionStatus || 'ACTIVE';
  const subStatus = subStatusLabels[subStatusKey] || subStatusLabels.ACTIVE;

  const plans = [
    { name: 'Starter', price: 2000, perStudent: 50, maxStudents: 10, features: ['Up to 10 students', 'Basic features', 'Email support'] },
    { name: 'Professional', price: 2000, perStudent: 50, maxStudents: 100, features: ['Up to 100 students', 'All features', 'Priority support', 'Google Drive sync'] },
    { name: 'Enterprise', price: 2000, perStudent: 50, maxStudents: 500, features: ['Up to 500 students', 'All features', 'Dedicated support', 'Custom branding', 'API access'] },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-foreground">Billing</h1><p className="text-muted-foreground mt-1">Manage your subscription and payments</p></div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" />Download Invoice</Button>
          <Button onClick={() => setShowUpgradeDialog(true)}><Plus className="h-4 w-4 mr-2" />Upgrade</Button>
        </div>
      </div>

      <PrepiumPromo variant="card" placement="billing-page" />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="payments">Payment History</TabsTrigger><TabsTrigger value="plans">Plans</TabsTrigger></TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Current Plan</p><p className="text-2xl font-bold text-foreground">{billing?.currentPlan || 'N/A'}</p></div><div className="p-3 rounded-xl bg-blue-500/10"><CreditCard className="h-6 w-6 text-blue-500" /></div></div></CardContent></Card></motion.div>
            <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.1 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Status</p><p className={`text-2xl font-bold ${subStatus.color}`}>{subStatus.label}</p></div><div className={`p-3 rounded-xl ${subStatus.bg || 'bg-green-500/10'}`}><subStatus.icon className={`h-6 w-6 ${subStatus.color}`} /></div></div></CardContent></Card></motion.div>
            <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.2 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Expires In</p><p className="text-2xl font-bold text-foreground">{billing?.daysRemaining != null ? `${billing.daysRemaining} days` : 'N/A'}</p></div><div className="p-3 rounded-xl bg-yellow-500/10"><Calendar className="h-6 w-6 text-yellow-500" /></div></div></CardContent></Card></motion.div>
            <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.3 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Students</p><p className="text-2xl font-bold text-foreground">{billing?.activeStudents ?? 0} / {billing?.studentLimit ?? 0}</p></div><div className="p-3 rounded-xl bg-purple-500/10"><TrendingUp className="h-6 w-6 text-purple-500" /></div></div></CardContent></Card></motion.div>
          </div>

          <Card>
            <CardHeader><CardTitle>Current Subscription</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center justify-between mb-4"><div><p className="font-medium text-lg">{billing?.currentPlan || 'N/A'} Plan</p><p className="text-sm text-muted-foreground">{billing?.autoRenew ? 'Auto-renew enabled' : 'Manual renewal'}</p></div><Badge variant={subStatus.variant}>{subStatus.label}</Badge></div>
                <Separator className="mb-4" />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Activation Fee</span><span className="font-medium">{formatCurrency(billing?.paymentHistory?.[0]?.amount ?? billing?.renewalCost ?? 0)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Annual Renewal</span><span className="font-medium">{formatCurrency(billing?.renewalCost ?? 0)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Student Limit</span><span className="font-medium">{billing?.studentLimit ?? 0} students</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Auto-Renew</span><Badge variant="secondary">{billing?.autoRenew ? 'On' : 'Off'}</Badge></div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setShowPaymentDialog(true)} disabled={billingAction.isPending}><CreditCard className="h-4 w-4 mr-2" />Renew Now</Button>
                <Button variant="outline" onClick={() => setShowUpgradeDialog(true)}><TrendingUp className="h-4 w-4 mr-2" />Upgrade Plan</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Payment History</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Description</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="w-12">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {payments.map(payment => { const cfg = statusConfig[payment.status as keyof typeof statusConfig] || statusConfig.PENDING; return (
                      <TableRow key={payment.id}>
                        <TableCell className="font-mono text-xs">{payment.invoiceNumber || payment.paystackReference?.slice(0, 8) || '-'}</TableCell>
                        <TableCell className="font-medium">{payment.description || 'Payment'}</TableCell>
                        <TableCell>{formatCurrency(payment.amount)}</TableCell>
                        <TableCell><Badge variant="outline">{payment.method || 'N/A'}</Badge></TableCell>
                        <TableCell><Badge variant={cfg.variant}><cfg.icon className="h-3 w-3 mr-1" />{cfg.label}</Badge></TableCell>
                        <TableCell className="text-sm">{payment.createdAt}</TableCell>
                        <TableCell><Button variant="ghost" size="icon" className="h-8 w-8"><Download className="h-4 w-4" /></Button></TableCell>
                      </TableRow>
                    ); })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans" className="space-y-4">
          <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="grid gap-6 md:grid-cols-3">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                whileInView={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 20 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
              <Card className={plan.name === (billing?.currentPlan || '') ? 'border-primary hover:shadow-md transition-shadow' : 'hover:shadow-md transition-shadow'}>
                <CardHeader><CardTitle className="flex items-center justify-between">{plan.name}{plan.name === (billing?.currentPlan || '') && <Badge>Current</Badge>}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div><p className="text-3xl font-bold">{formatCurrency(2000)}</p><p className="text-sm text-muted-foreground">base + {formatCurrency(50)}/student</p></div>
                  <Separator />
                  <ul className="space-y-2">{plan.features.map((f, i) => <li key={i} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-green-500" />{f}</li>)}</ul>
                  <Button variant={plan.name === (billing?.currentPlan || '') ? 'outline' : 'default'} className="w-full" disabled={plan.name === (billing?.currentPlan || '')} onClick={() => setShowUpgradeDialog(true)}>{plan.name === (billing?.currentPlan || '') ? 'Current Plan' : 'Upgrade'}</Button>
                </CardContent>
              </Card>
              </motion.div>
            ))}
          </motion.div>
        </TabsContent>
      </Tabs>

      <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Upgrade Plan</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-3 gap-3">
              {plans.map(plan => (
                <button
                  key={plan.name}
                  type="button"
                  className="p-4 rounded-lg border-2 border-muted text-left hover:border-primary transition-colors"
                  onClick={() => setUpgradeLimit(plan.maxStudents)}
                >
                  <p className="font-bold">{plan.name}</p>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(2000)}</p>
                  <p className="text-xs text-muted-foreground">+ {formatCurrency(50)}/student</p>
                </button>
              ))}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">New Student Limit ({(upgradeLimit || billing?.studentLimit || 0)})</label>
              <input
                type="number"
                className="w-full px-3 py-2 border rounded-lg"
                min={(billing?.studentLimit ?? 0) + 1}
                max={500}
                value={upgradeLimit || billing?.studentLimit || 0}
                onChange={(e) => setUpgradeLimit(parseInt(e.target.value || '0'))}
              />
            </div>
            <div className="p-4 rounded-lg bg-muted space-y-2 text-sm">
              <div className="flex justify-between"><span>Current Students</span><span className="font-medium">{billing?.activeStudents ?? 0}</span></div>
              <div className="flex justify-between"><span>Current Limit</span><span className="font-medium">{billing?.studentLimit ?? 0}</span></div>
              <div className="flex justify-between"><span>Additional</span><span className="font-medium">{Math.max(0, (upgradeLimit || 0) - (billing?.studentLimit ?? 0))}</span></div>
              <Separator />
              <div className="flex justify-between font-medium"><span>Total Due</span><span>{formatCurrency((billing?.upgradeCost ?? 0) + 2000)}</span></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowUpgradeDialog(false)}>Cancel</Button>
              <Button
                disabled={billingAction.isPending || !upgradeLimit || upgradeLimit <= (billing?.studentLimit ?? 0)}
                onClick={() => {
                  billingAction.mutate(
                    { action: 'upgrade', studentLimit: upgradeLimit, paymentMethod },
                    {
                      onSuccess: (data) => {
                        if (data?.paymentUrl) {
                          window.location.href = data.paymentUrl;
                        } else {
                          setShowUpgradeDialog(false);
                          refetch?.();
                        }
                      },
                    }
                  );
                }}
              >
                {billingAction.isPending ? 'Redirecting…' : 'Proceed to Payment'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Renew Subscription</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 rounded-lg bg-primary/5 text-center">
              <p className="text-sm text-muted-foreground">Amount Due</p>
              <p className="text-3xl font-bold text-primary mt-1">{formatCurrency(billing?.renewalCost ?? 0)}</p>
              <p className="text-xs text-muted-foreground mt-1">Annual renewal fee</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {['CARD', 'BANK_TRANSFER', 'USSD', 'MOBILE_MONEY'].map(m => (
                  <button
                    key={m}
                    type="button"
                    className={`p-3 rounded-lg border text-sm font-medium ${paymentMethod === m ? 'border-primary bg-primary/5' : ''}`}
                    onClick={() => setPaymentMethod(m)}
                  >
                    {m.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
            {billingAction.isError && (
              <p className="text-sm text-destructive">{(billingAction.error as Error)?.message || 'Payment failed to start'}</p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>Cancel</Button>
              <Button
                disabled={billingAction.isPending}
                onClick={() => {
                  billingAction.mutate(
                    { action: 'renew', paymentMethod },
                    {
                      onSuccess: (data) => {
                        if (data?.paymentUrl) {
                          window.location.href = data.paymentUrl;
                        } else {
                          setShowPaymentDialog(false);
                          refetch?.();
                        }
                      },
                    }
                  );
                }}
              >
                {billingAction.isPending ? 'Redirecting…' : `Pay ${formatCurrency(billing?.renewalCost ?? 0)}`}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
