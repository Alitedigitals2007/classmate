'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { PrepiumPromo } from '@/components/classmate/prepium-promo';
import { useResources, useCreateResource } from '@/hooks/use-api';
import { motion } from 'framer-motion';
import {
  Plus, Search, Download, FileText, MoreVertical, Eye, Trash2,
  File, Image, FileCheck, Upload, HardDrive, ExternalLink, Filter, Loader2,
} from 'lucide-react';

const categories = [
  { value: 'LECTURE_NOTES', label: 'Lecture Notes', icon: FileText, color: 'text-blue-500' },
  { value: 'PAST_QUESTIONS', label: 'Past Questions', icon: FileCheck, color: 'text-green-500' },
  { value: 'SOLUTIONS', label: 'Solutions', color: 'text-purple-500' },
  { value: 'HANDOUTS', label: 'Handouts', color: 'text-orange-500' },
  { value: 'PRACTICALS', label: 'Practicals', color: 'text-pink-500' },
];

export default function ResourcesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [driveConnected, setDriveConnected] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const { data: resources, isLoading } = useResources(categoryFilter !== 'all' ? categoryFilter : undefined);
  const createResource = useCreateResource();

  const resourceList = resources || [];

  const filteredResources = resourceList.filter((r: any) => {
    const matchSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const getCategoryConfig = (category: string) => {
    return categories.find(c => c.value === category) || categories[0];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-foreground">Resources</h1><p className="text-muted-foreground mt-1">Manage and share class materials</p></div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setDriveConnected(!driveConnected)}>
            <HardDrive className="h-4 w-4 mr-2" />{driveConnected ? 'Drive Connected' : 'Connect Drive'}
          </Button>
          <Button onClick={() => setShowUploadDialog(true)}><Plus className="h-4 w-4 mr-2" />Upload Resource</Button>
        </div>
      </div>

      <PrepiumPromo variant="card" placement="resources-page" />

      {driveConnected && (
        <Card className="border-green-500/20 bg-green-500/5">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10"><HardDrive className="h-5 w-5 text-green-500" /></div>
            <div className="flex-1"><p className="font-medium text-sm">Google Drive Connected</p><p className="text-xs text-muted-foreground">Resources will sync automatically with your Drive folder</p></div>
            <Button variant="outline" size="sm">Sync Now</Button>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
      <div className="flex flex-wrap gap-2">
        <Button variant={categoryFilter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setCategoryFilter('all')}>All ({resourceList.length})</Button>
        {categories.map(cat => { const count = resourceList.filter((r: any) => r.category === cat.value).length; return <Button key={cat.value} variant={categoryFilter === cat.value ? 'default' : 'outline'} size="sm" onClick={() => setCategoryFilter(cat.value)}>{cat.label} ({count})</Button>; })}
      </div>

      <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Total Files</p><p className="text-3xl font-bold">{resourceList.length}</p></div><div className="p-3 rounded-xl bg-blue-500/10"><File className="h-6 w-6 text-blue-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.1 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Total Size</p><p className="text-3xl font-bold">{formatFileSize(resourceList.reduce((s: number, r: any) => s + r.fileSize, 0))}</p></div><div className="p-3 rounded-xl bg-green-500/10"><HardDrive className="h-6 w-6 text-green-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.2 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Categories</p><p className="text-3xl font-bold">{categories.length}</p></div><div className="p-3 rounded-xl bg-purple-500/10"><Filter className="h-6 w-6 text-purple-500" /></div></div></CardContent></Card></motion.div>
        <motion.div whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.3, delay: 0.3 }}><Card className="hover:shadow-md transition-shadow"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Downloads</p><p className="text-3xl font-bold">0</p></div><div className="p-3 rounded-xl bg-orange-500/10"><Download className="h-6 w-6 text-orange-500" /></div></div></CardContent></Card></motion.div>
      </motion.div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Resource Library</CardTitle>
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search resources..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          {filteredResources.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-muted-foreground mb-4">No resources found</p>
              <Button onClick={() => setShowUploadDialog(true)}><Upload className="h-4 w-4 mr-2" />Upload Resource</Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Size</TableHead><TableHead>Uploaded By</TableHead><TableHead>Date</TableHead><TableHead className="w-12">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filteredResources.map(resource => {
                    const cat = getCategoryConfig(resource.category);
                    return (
                      <TableRow key={resource.id}>
                        <TableCell><div className="flex items-center gap-3"><div className="p-2 rounded-lg bg-muted"><File className="h-4 w-4 text-primary" /></div><div><p className="font-medium">{resource.title}</p><p className="text-xs text-muted-foreground">{resource.mimeType}</p></div></div></TableCell>
                        <TableCell><Badge variant="secondary">{cat.label}</Badge></TableCell>
                        <TableCell className="text-sm">{formatFileSize(resource.fileSize)}</TableCell>
                        <TableCell className="text-sm">{resource.uploaderId}</TableCell>
                        <TableCell className="text-sm">{resource.createdAt}</TableCell>
                        <TableCell><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem><Eye className="h-4 w-4 mr-2" />View</DropdownMenuItem><DropdownMenuItem><ExternalLink className="h-4 w-4 mr-2" />Open in Drive</DropdownMenuItem><DropdownMenuItem><Download className="h-4 w-4 mr-2" />Download</DropdownMenuItem><DropdownMenuItem className="text-destructive"><Trash2 className="h-4 w-4 mr-2" />Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      </>
      )}

      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Upload Resource</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-2">Drag & drop file here or click to browse</p>
              <p className="text-xs text-muted-foreground">PDF, DOCX, PPTX, images up to 50MB</p>
              <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setUploadFile(e.target.files?.[0] || null)} />
            </div>
            <div className="space-y-2"><label className="text-sm font-medium">Title</label><Input placeholder="Resource title" value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Category</label><Select value={uploadCategory} onValueChange={setUploadCategory}><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger><SelectContent>{categories.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent></Select></div>
            <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setShowUploadDialog(false)}>Cancel</Button><Button disabled={createResource.isPending} onClick={() => { createResource.mutate({ title: uploadTitle, category: uploadCategory }); setShowUploadDialog(false); setUploadTitle(''); setUploadCategory(''); setUploadFile(null); }}>{createResource.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}Upload</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}