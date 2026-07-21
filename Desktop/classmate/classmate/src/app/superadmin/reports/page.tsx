'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import { motion } from 'framer-motion';
import { FileText, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ReportsPage() {
  const [reportType, setReportType] = useState('summary');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [generated, setGenerated] = useState<any>(null);

  const generateReport = async () => {
    try {
      const params = new URLSearchParams({ type: reportType });
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
      const res = await fetch(`/api/superadmin/reports?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to generate report');
      const data = await res.json();
      setGenerated(data);
      toast.success('Report generated successfully');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const exportCSV = () => {
    if (!generated?.data) return;
    const json = Array.isArray(generated.data) ? generated.data : [generated.data];
    const headers = Object.keys(json[0] || {});
    const csv = [
      headers.join(','),
      ...json.map((row: any) => headers.map(h => JSON.stringify(row[h] ?? '')).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${reportType}-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported');
  };

  const renderData = () => {
    if (!generated) return null;

    if (reportType === 'summary') {
      const d = generated.data;
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(d).map(([key, val]) => (
            <div key={key} className="p-4 rounded-lg border">
              <p className="text-sm text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
              <p className="text-2xl font-bold mt-1">
                {key.toLowerCase().includes('revenue') ? formatCurrency(val as number) : String(val)}
              </p>
            </div>
          ))}
        </div>
      );
    }

    const items = Array.isArray(generated.data) ? generated.data : [];
    const headers = items.length > 0 ? Object.keys(items[0]) : [];

    return (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {headers.map(h => (
                <TableHead key={h} className="capitalize">{h.replace(/([A-Z])/g, ' $1')}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item: any, i: number) => (
              <TableRow key={i}>
                {headers.map(h => (
                  <TableCell key={h}>
                    {h.toLowerCase().includes('amount') || h.toLowerCase().includes('revenue')
                      ? formatCurrency(Number(item[h]) || 0)
                      : h.toLowerCase().includes('at') || h.toLowerCase().includes('date')
                      ? (item[h] ? formatDate(item[h]) : '-')
                      : String(item[h] ?? '-')}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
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
          <h1 className="text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1">Generate and export platform reports</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /> Generate Report</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">Summary Report</SelectItem>
                  <SelectItem value="workspaces">Workspaces Report</SelectItem>
                  <SelectItem value="revenue">Revenue Report</SelectItem>
                  <SelectItem value="students">Students Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">From Date</label>
              <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">To Date</label>
              <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2" />
            </div>
          </div>
          <div className="flex gap-2">
            <Button className="rounded-xl shadow-lg" onClick={generateReport}>Generate Report</Button>
            {generated && (
              <Button variant="outline" className="rounded-xl shadow-lg" onClick={exportCSV}>
                <Download className="h-4 w-4 mr-2" /> Export CSV
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {generated && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="capitalize">{reportType} Report</CardTitle>
                <p className="text-xs text-muted-foreground">Generated: {formatDateTime(generated.generatedAt)}</p>
              </div>
            </CardHeader>
            <CardContent>{renderData()}</CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
