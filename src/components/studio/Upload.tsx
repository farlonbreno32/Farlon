import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, Music, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { auth, db, storage } from '@/src/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { cn } from '@/src/lib/utils';

interface UploadProps {
  onComplete: (songId: string) => void;
}

export const Upload: React.FC<UploadProps> = ({ onComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      if (selectedFile.size > 20 * 1024 * 1024) {
        setMessage('O arquivo deve ter no máximo 20MB.');
        setStatus('error');
        return;
      }
      setFile(selectedFile);
      setStatus('idle');
      setMessage('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.flac']
    },
    multiple: false
  } as any);

  const startProcessing = async () => {
    if (!file || !auth.currentUser) return;

    try {
      setStatus('uploading');
      setMessage('Enviando arquivo para o Play Studio...');

      // 1. Upload to Firebase Storage
      const storageRef = ref(storage, `uploads/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(p);
        },
        (error) => {
          console.error('Upload error:', error);
          setStatus('error');
          setMessage('Erro ao enviar arquivo.');
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          // 2. Create song document in Firestore
          setStatus('processing');
          setMessage('O Play Studio está separando as faixas... Quase lá!');
          
          const songRef = await addDoc(collection(db, 'songs'), {
            ownerUid: auth.currentUser!.uid,
            title: file.name.split('.')[0],
            audioUrl: downloadURL,
            createdAt: serverTimestamp(),
            status: 'processing'
          });

          // 3. Call Moises.ai API via our server
          const response = await fetch('/api/process', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioUrl: downloadURL, title: file.name })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to start processing');
          }

          const { id: jobId } = await response.json();

          // 4. Poll for status
          const pollStatus = async () => {
            const statusRes = await fetch(`/api/status/${jobId}`);
            const jobData = await statusRes.json();

            if (jobData.status === 'completed') {
              // Update Firestore with stems and chords
              await updateDoc(songRef, {
                status: 'completed',
                stems: jobData.stems,
                chords: jobData.chords || [],
                bpm: jobData.bpm,
                key: jobData.key
              });

              // Increment user export counter
              const userRef = doc(db, 'users', auth.currentUser!.uid);
              await updateDoc(userRef, {
                monthlyExportCounter: increment(1)
              });

              setStatus('success');
              setMessage('Música processada com sucesso!');
              setTimeout(() => onComplete(songRef.id), 1500);
            } else if (jobData.status === 'failed') {
              setStatus('error');
              setMessage('O processamento falhou. Tente novamente.');
            } else {
              // Poll again in 5 seconds
              setTimeout(pollStatus, 5000);
            }
          };

          pollStatus();
        }
      );
    } catch (error) {
      console.error('Processing error:', error);
      setStatus('error');
      setMessage('Erro ao processar música.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white p-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-xl flex flex-col gap-8">
        <div className="text-center flex flex-col gap-2">
          <h1 className="text-4xl font-display font-bold">Nova Música</h1>
          <p className="text-zinc-400">Arraste seu arquivo MP3, WAV ou FLAC para começar.</p>
        </div>

        <div 
          {...getRootProps()} 
          className={cn(
            "h-80 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-4 transition-all cursor-pointer",
            isDragActive ? "border-[#00FFD1] bg-[#00FFD1]/5" : "border-zinc-800 bg-zinc-900/30 hover:border-zinc-700",
            status !== 'idle' && "pointer-events-none opacity-50"
          )}
        >
          <input {...getInputProps()} />
          {status === 'idle' && (
            <>
              <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                <UploadIcon size={32} />
              </div>
              <div className="text-center">
                <p className="font-bold text-lg">{file ? file.name : 'Selecione um arquivo'}</p>
                <p className="text-zinc-500 text-sm">Máximo 20MB</p>
              </div>
            </>
          )}

          {(status === 'uploading' || status === 'processing') && (
            <div className="flex flex-col items-center gap-6 w-full px-12">
              <div className="relative w-24 h-24">
                <Loader2 size={96} className="text-[#00FFD1] animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center font-bold text-[#00FFD1]">
                  {Math.round(progress)}%
                </div>
              </div>
              <div className="text-center flex flex-col gap-2">
                <p className="font-bold text-xl text-[#00FFD1]">{message}</p>
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#00FFD1] transition-all duration-300" 
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center gap-4">
              <CheckCircle2 size={64} className="text-[#00FFD1]" />
              <p className="font-bold text-xl text-[#00FFD1]">{message}</p>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-4">
              <AlertCircle size={64} className="text-red-500" />
              <p className="font-bold text-xl text-red-500">{message}</p>
              <Button variant="secondary" onClick={() => setStatus('idle')}>Tentar Novamente</Button>
            </div>
          )}
        </div>

        {file && status === 'idle' && (
          <Button 
            onClick={startProcessing}
            className="w-full h-14 text-lg gap-3 rounded-2xl shadow-[0_0_20px_rgba(0,255,209,0.2)]"
          >
            <Music size={20} />
            Processar Música
          </Button>
        )}
      </div>
    </div>
  );
};
