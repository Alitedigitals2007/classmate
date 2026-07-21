'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useSuperAdminWorkspaces, useWorkspaceAction } from '@/hooks/use-api';
import { formatDate, getStatusVariant } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Search, Building2, MoreHorizontal, CheckCircle, XCircle, Clock, RefreshCw, Eye } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { toast } from 'sonner';
import type { Workspace } from '@/types';

export default function WorkspacesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null);
  const [actionDialog, setActionDialog] = useState<'activate' | 'suspend' | 'extend' | null>(null);
  const [extendDays, setExtendDays] = useState(30);
  const [transferEmail, setTransferEmail] = useState('');

  const { data, isLoading } = useSuperAdminWorkspaces({ search, status: statusFilter, page });
  const workspaceAction = useWorkspaceAction();
  const workspaces = (data as any)?.workspaces || [];
  const pagination = (data as any)?.pagination;

  const handleAction = async (action: string, extraData?: any) => {
    if (!selectedWorkspace) return;
    try {
      await workspaceAction.mutateAsync({
        workspaceId: selectedWorkspace.id,
        action,
        data: extraData,
      });
      toast.success(`Workspace ${action}ed successfully`);
      setActionDialog(null);
      setSelectedWorkspace(null);
    } catch (err: any) {
      toast.error(err.message);
    }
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
          <h1 className="text-3xl font-bold text-foreground">Workspaces</h1>
          <p className="text-muted-foreground mt-1">Manage all class workspaces on the platform</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.4 }}
        whileHover={{ scale: 1.01 }}
      >
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search workspaces..."
                className="pl-10"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value=" ">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="EXPIRED">Expired</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
                <SelectItem value="PENDING_PAYMENT">Pending Payment</SelectItem>
                <SelectItem value="GRACE_PERIOD">Grace Period</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workspace</TableHead>
                <TableHead>School</TableHead>
                <TableHead className="text-center">Students</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : workspaces.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No workspaces found</TableCell></TableRow>
              ) : workspaces.map((w: Workspace & { _count?: { students: number } }) => (
                <TableRow key={w.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{w.name}</p>
                      <p className="text-xs text-muted-foreground">{w.slug}</p>
                    </div>
                  </TableCell>
                  <TableCell>{w.school}</TableCell>
                  <TableCell className="text-center">{w._count?.students || 0}/{w.studentLimit}</TableCell>
                  <TableCell><Badge variant={getStatusVariant(w.status)}>{w.status}</Badge></TableCell>
                  <TableCell>{w.subscription?.expiresAt ? formatDate(w.subscription.expiresAt) : '-'}</TableCell>
                  <TableCell className="text-right font-medium text-primary">-</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/superadmin/workspaces/${w.id}`}>
                            <Eye className="h-4 w-4 mr-2" /> View Detail
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => { setSelectedWorkspace(w); setActionDialog('activate'); }}>
                          <CheckCircle className="h-4 w-4 mr-2 text-green-500" /> Activate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setSelectedWorkspace(w); setActionDialog('extend'); }}>
                          <RefreshCw className="h-4 w-4 mr-2 text-blue-500" /> Extend
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setSelectedWorkspace(w); setActionDialog('suspend'); }} className="text-destructive">
                          <XCircle className="h-4 w-4 mr-2" /> Suspend
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">Page {pagination.page} of {pagination.pages}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="rounded-xl shadow-lg" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                <Button variant="outline" size="sm" className="rounded-xl shadow-lg" disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      </motion.div>

      {/* Action Dialogs */}
      <Dialog open={!!actionDialog} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="capitalize">{actionDialog} Workspace</DialogTitle>
          </DialogHeader>
          {actionDialog === 'extend' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Extend subscription for {selectedWorkspace?.name}</p>
              <div className="flex items-center gap-2">
                <Input type="number" value={extendDays} onChange={e => setExtendDays(Number(e.target.value))} min={1} />
                <span className="text-sm">days</span>
              </div>
              <Button className="rounded-xl shadow-lg" onClick={() => handleAction('extend', { days: extendDays })}>Extend</Button>
            </div>
          )}
          {actionDialog === 'activate' && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Activate workspace: {selectedWorkspace?.name}</p>
              <Button className="rounded-xl shadow-lg" onClick={() => handleAction('activate')}>Confirm Activation</Button>
            </div>
          )}
          {actionDialog === 'suspend' && (
            <div className="space-y-4">
              <p className="text-sm text-destructive">Warning: This will suspend {selectedWorkspace?.name}</p>
              <Button variant="destructive" className="rounded-xl shadow-lg" onClick={() => handleAction('suspend')}>Confirm Suspension</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
