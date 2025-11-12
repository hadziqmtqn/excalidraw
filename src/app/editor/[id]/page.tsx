'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ArrowLeft, Save, Download, Eye } from 'lucide-react';

// Dynamic import untuk Excalidraw agar tidak error di server-side
const ExcalidrawComponent = dynamic(
  () => import('@excalidraw/excalidraw').then((mod) => mod.Excalidraw),
  { 
    ssr: false,
    loading: () => <div>Loading editor...</div>
  }
);

// Type declaration for window.excalidrawAPI
declare global {
  interface Window {
    excalidrawAPI: any;
  }
}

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

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const fileId = params.id as string;
  
  const [file, setFile] = useState<ExcalidrawFile | null>(null);
  const [excalidrawData, setExcalidrawData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const excalidrawRef = useRef<any>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load file data
  useEffect(() => {
    loadFile();
  }, [fileId]);

  // Load Excalidraw CSS
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/@excalidraw/excalidraw@0.18.0/dist/excalidraw.min.css';
    document.head.appendChild(link);
    
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  const loadFile = async () => {
    try {
      const response = await fetch(`/api/excalidraw/${fileId}`);
      if (response.ok) {
        const fileData = await response.json();
        setFile(fileData);
        
        // Ensure proper data structure for Excalidraw
        const data = fileData.data;
        const formattedData = {
          elements: data.elements || [],
          appState: {
            ...data.appState,
            collaborators: data.appState?.collaborators || [],
            currentItemStrokeColor: data.appState?.currentItemStrokeColor || "#000000",
            currentItemBackgroundColor: data.appState?.currentItemBackgroundColor || "transparent",
            currentItemFillStyle: data.appState?.currentItemFillStyle || "solid",
            currentItemStrokeWidth: data.appState?.currentItemStrokeWidth || 1,
            currentItemStrokeStyle: data.appState?.currentItemStrokeStyle || "solid",
            currentItemRoughness: data.appState?.currentItemRoughness || 0,
            currentItemOpacity: data.appState?.currentItemOpacity || 100,
            viewBackgroundColor: data.appState?.viewBackgroundColor || "#ffffff",
            gridSize: data.appState?.gridSize || null,
            zoom: data.appState?.zoom || { value: 1 },
            scrollX: data.appState?.scrollX || 0,
            scrollY: data.appState?.scrollY || 0,
          },
          files: data.files || {},
          appStateVersion: data.appStateVersion || 1
        };
        
        setExcalidrawData(formattedData);
      } else {
        toast.error('File tidak ditemukan');
        router.push('/');
      }
    } catch (error) {
      console.error('Error loading file:', error);
      toast.error('Gagal memuat file');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  // Save file with debouncing
  const saveFile = useCallback(async (elements: any, appState: any, files: any) => {
    if (!file) return;
    
    setSaving(true);
    try {
      const response = await fetch(`/api/excalidraw/${fileId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: {
            elements,
            appState,
            files
          }
        }),
      });

      if (response.ok) {
        console.log('File saved successfully');
        setLastSaved(new Date());
      } else {
        toast.error('Gagal menyimpan file');
      }
    } catch (error) {
      console.error('Error saving file:', error);
      toast.error('Gagal menyimpan file');
    } finally {
      setSaving(false);
    }
  }, [file, fileId]);

  // Debounced save function
  const debouncedSave = useCallback((elements: any, appState: any, files: any) => {
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Set new timeout
    saveTimeoutRef.current = setTimeout(() => {
      saveFile(elements, appState, files);
    }, 3000); // 3 seconds delay untuk mengurangi frekuensi save
  }, [saveFile]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Export functions
  const exportAsPNG = () => {
    if (typeof window !== 'undefined' && window.excalidrawAPI) {
      try {
        window.excalidrawAPI.exportImage({
          format: "png",
          quality: 1,
        }).then((data: any) => {
          const link = document.createElement("a");
          link.download = `${file?.title || 'excalidraw'}.png`;
          link.href = data;
          link.click();
          toast.success('PNG berhasil diexport');
        }).catch((error: any) => {
          console.error('Export PNG error:', error);
          toast.error('Export PNG gagal');
        });
      } catch (error) {
        console.error('Export API error:', error);
        toast.error('Export PNG gagal - coba lagi');
      }
    } else {
      toast.info('Tunggu hingga editor selesai dimuat');
    }
  };

  const exportAsSVG = () => {
    if (typeof window !== 'undefined' && window.excalidrawAPI) {
      try {
        window.excalidrawAPI.exportImage({
          format: "svg",
          quality: 1,
        }).then((data: any) => {
          const link = document.createElement("a");
          link.download = `${file?.title || 'excalidraw'}.svg`;
          link.href = data;
          link.click();
          toast.success('SVG berhasil diexport');
        }).catch((error: any) => {
          console.error('Export SVG error:', error);
          toast.error('Export SVG gagal');
        });
      } catch (error) {
        console.error('Export API error:', error);
        toast.error('Export SVG gagal - coba lagi');
      }
    } else {
      toast.info('Tunggu hingga editor selesai dimuat');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Memuat file...</p>
        </div>
      </div>
    );
  }

  if (!file) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">File tidak ditemukan</h2>
          <Button onClick={() => router.push('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Beranda
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => router.push('/')}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kembali
              </Button>
              <div>
                <h1 className="font-semibold">{file.title}</h1>
                {file.description && (
                  <p className="text-sm text-muted-foreground">{file.description}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={exportAsPNG}
              >
                <Download className="w-4 h-4 mr-2" />
                PNG
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={exportAsSVG}
              >
                <Download className="w-4 h-4 mr-2" />
                SVG
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Editor */}
      <main className="flex-1 relative overflow-hidden">
        {excalidrawData && (
          <div className="w-full h-full">
            <ExcalidrawComponent
              ref={excalidrawRef}
              initialData={excalidrawData}
              onChange={(elements, state, files) => {
                // Gunakan debounced save untuk menghindari terlalu sering menyimpan
                debouncedSave(elements, state, files);
              }}
              onPointerUpdate={() => {}}
              onReady={(api) => {
                // Store API reference for export functions
                if (typeof window !== 'undefined') {
                  window.excalidrawAPI = api;
                }
              }}
              viewModeEnabled={false}
              zenModeEnabled={false}
              gridModeEnabled={false}
              theme="light"
            />
          </div>
        )}
      </main>
      
      {/* Auto-save indicator di background */}
      <div className="fixed bottom-4 right-4 z-50">
        {saving && (
          <div className="bg-background/90 backdrop-blur-sm border border-border rounded-lg px-3 py-2 shadow-lg flex items-center gap-2">
            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary"></div>
            <span className="text-sm text-foreground">Menyimpan...</span>
          </div>
        )}
        {lastSaved && !saving && (
          <div className="bg-background/90 backdrop-blur-sm border border-border rounded-lg px-3 py-2 shadow-lg flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-muted-foreground">Tersimpan {lastSaved.toLocaleTimeString('id-ID')}</span>
          </div>
        )}
      </div>
    </div>
  );
}