'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, ExternalLink, Clock, Keyboard } from 'lucide-react';
import { toast } from 'sonner';

interface ExcalidrawFile {
  id: string;
  title: string;
  description: string | null;
  data: any;
  thumbnail: string | null;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function Home() {
  const [files, setFiles] = useState<ExcalidrawFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newFileTitle, setNewFileTitle] = useState('');
  const [newFileDescription, setNewFileDescription] = useState('');

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await fetch('/api/excalidraw');
      if (response.ok) {
        const data = await response.json();
        setFiles(data);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      toast.error('Gagal memuat file');
    } finally {
      setLoading(false);
    }
  };

  const createNewFile = async () => {
    if (!newFileTitle.trim()) {
      toast.error('Judul file harus diisi');
      return;
    }

    try {
      const response = await fetch('/api/excalidraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newFileTitle,
          description: newFileDescription,
          data: { 
            elements: [], 
            appState: {
              collaborators: [],
              currentItemStrokeColor: "#000000",
              currentItemBackgroundColor: "transparent",
              currentItemFillStyle: "solid",
              currentItemStrokeWidth: 1,
              currentItemStrokeStyle: "solid",
              currentItemRoughness: 0,
              currentItemOpacity: 100,
              viewBackgroundColor: "#ffffff",
              gridSize: null,
              zoom: { value: 1 },
              scrollX: 0,
              scrollY: 0,
            }, 
            files: {},
            appStateVersion: 1
          },
          isPublic: false
        }),
      });

      if (response.ok) {
        const newFile = await response.json();
        setFiles([newFile, ...files]);
        setNewFileTitle('');
        setNewFileDescription('');
        setCreateDialogOpen(false);
        toast.success('File berhasil dibuat');
        
        // Redirect to editor
        window.location.href = `/editor/${newFile.id}`;
      } else {
        toast.error('Gagal membuat file');
      }
    } catch (error) {
      console.error('Error creating file:', error);
      toast.error('Gagal membuat file');
    }
  };

  const deleteFile = async (id: string) => {
    try {
      const response = await fetch(`/api/excalidraw/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setFiles(files.filter(file => file.id !== id));
        toast.success('File berhasil dihapus');
      } else {
        toast.error('Gagal menghapus file');
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      toast.error('Gagal menghapus file');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Excalidraw Self-Hosted</h1>
          <p className="text-muted-foreground mt-2">Buat dan kelola diagram Excalidraw Anda</p>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Keyboard className="w-4 h-4" />
              Ctrl+S untuk simpan
            </span>
            <span className="flex items-center gap-1">
              <Keyboard className="w-4 h-4" />
              Ctrl+E untuk export
            </span>
            <span className="flex items-center gap-1">
              💾 Auto-save 3 detik
            </span>
          </div>
        </div>
        
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              File Baru
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>File Excalidraw Baru</DialogTitle>
              <DialogDescription>
                Buat file diagram Excalidraw baru
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Judul</Label>
                <Input
                  id="title"
                  value={newFileTitle}
                  onChange={(e) => setNewFileTitle(e.target.value)}
                  placeholder="Masukkan judul file"
                />
              </div>
              <div>
                <Label htmlFor="description">Deskripsi (opsional)</Label>
                <Textarea
                  id="description"
                  value={newFileDescription}
                  onChange={(e) => setNewFileDescription(e.target.value)}
                  placeholder="Masukkan deskripsi file"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Batal
                </Button>
                <Button onClick={createNewFile}>
                  Buat File
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p>Memuat file...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
            <Edit className="w-12 h-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Belum ada file</h3>
          <p className="text-muted-foreground mb-4">Buat file Excalidraw pertama Anda</p>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Buat File Baru
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {files.map((file) => (
            <Card key={file.id} className="group hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate">{file.title}</CardTitle>
                    {file.description && (
                      <CardDescription className="mt-1 line-clamp-2">
                        {file.description}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex gap-1 ml-2">
                    {file.isPublic && (
                      <Badge variant="secondary" className="text-xs">
                        Publik
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {file.thumbnail && (
                  <div className="mb-4 rounded-lg overflow-hidden bg-muted">
                    <img 
                      src={file.thumbnail} 
                      alt={file.title}
                      className="w-full h-32 object-cover"
                    />
                  </div>
                )}
                
                <div className="flex items-center text-sm text-muted-foreground mb-4">
                  <Clock className="w-4 h-4 mr-1" />
                  {formatDate(file.updatedAt)}
                </div>

                <div className="flex gap-2">
                  <Button 
                    asChild 
                    size="sm" 
                    className="flex-1"
                  >
                    <a href={`/editor/${file.id}`}>
                      <ExternalLink className="w-4 h-4 mr-1" />
                      Buka
                    </a>
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus File</AlertDialogTitle>
                        <AlertDialogDescription>
                          Apakah Anda yakin ingin menghapus file "{file.title}"? Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => deleteFile(file.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}