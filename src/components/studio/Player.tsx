import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, Download, Plus, Minus, Upload, Music, Loader2 } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { ChordViewer } from '@/src/components/studio/ChordViewer';
import { Mixer } from '@/src/components/studio/Mixer';
import { Logo } from '@/src/components/Logo';
import { auth, db } from '@/src/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc } from 'firebase/firestore';
import { useDocumentData } from 'react-firebase-hooks/firestore';
import { useAudioEngine } from '@/src/hooks/useAudioEngine';

const mockChords = [
  { time: 0, name: 'C' },
  { time: 2, name: 'G' },
  { time: 4, name: 'Am' },
  { time: 6, name: 'F' },
  { time: 8, name: 'C' },
  { time: 10, name: 'G' },
  { time: 12, name: 'Am' },
  { time: 14, name: 'F' },
];

interface PlayerProps {
  onUploadClick: () => void;
  songId: string | null;
}

export const Player: React.FC<PlayerProps> = ({ onUploadClick, songId }) => {
  const [user] = useAuthState(auth);
  const userRef = user ? doc(db, 'users', user.uid) : null;
  const [userData] = useDocumentData(userRef);

  const songRef = songId ? doc(db, 'songs', songId) : null;
  const [songData] = useDocumentData(songRef);

  const {
    isPlaying,
    isLoading,
    metronomeEnabled,
    setMetronomeEnabled,
    currentTime,
    duration,
    pitch,
    setPitch,
    fadeInDuration,
    setFadeInDuration,
    fadeOutDuration,
    setFadeOutDuration,
    volumes,
    setVolumes,
    play,
    pause,
    seek
  } = useAudioEngine(songData?.stems, songData?.bpm);

  const [instrument, setInstrument] = useState<'Violão' | 'Cavaco' | 'Teclado'>('Violão');

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white p-6 flex flex-col gap-8">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Logo size={40} />
          <h1 className="text-2xl font-display font-bold tracking-tight">Play Studio</h1>
        </div>
        <div className="flex items-center gap-4">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={onUploadClick}
            className="rounded-full gap-2"
          >
            <Upload size={16} />
            Nova Música
          </Button>
          <div className="bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800 flex items-center gap-3">
            <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Exportações</span>
            <span className="text-[#00FFD1] font-bold">
              {userData?.subscriptionStatus ? '∞' : `${5 - (userData?.monthlyExportCounter || 0)}/5`}
            </span>
          </div>
          {!userData?.subscriptionStatus && (
            <Button variant="primary" size="sm" className="rounded-full shadow-[0_0_15px_rgba(0,255,209,0.3)]">
              Seja Pro
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-8 max-w-5xl mx-auto w-full relative">
        {isLoading && (
          <div className="absolute inset-0 bg-[#0F0F0F]/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-4 rounded-3xl">
            <Loader2 size={48} className="text-[#00FFD1] animate-spin" />
            <p className="text-[#00FFD1] font-bold animate-pulse">Carregando faixas...</p>
          </div>
        )}
        {songData ? (
          <>
            <div className="flex flex-col gap-1">
              <h2 className="text-3xl font-display font-bold">{songData.title}</h2>
              <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">
                {songData.artist || 'Artista Desconhecido'} • {songData.key || 'Tom Desconhecido'} • {songData.bpm || '0'} BPM
              </p>
            </div>

            {/* Chord Section */}
            <section className="flex flex-col gap-4">
              <div className="flex justify-between items-center px-2">
                <div className="flex gap-2">
                  {['Violão', 'Cavaco', 'Teclado'].map((inst) => (
                    <button
                      key={inst}
                      onClick={() => setInstrument(inst as any)}
                      className={cn(
                        "px-4 py-1.5 rounded-full text-xs font-bold transition-all",
                        instrument === inst ? "bg-[#00FFD1] text-[#0F0F0F]" : "bg-zinc-900 text-zinc-500 hover:text-white"
                      )}
                    >
                      {inst}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-4 bg-zinc-900 px-4 py-1.5 rounded-full border border-zinc-800">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Metrônomo</span>
                    <button
                      onClick={() => setMetronomeEnabled(!metronomeEnabled)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold transition-all",
                        metronomeEnabled ? "bg-[#00FFD1] text-[#0F0F0F]" : "bg-zinc-800 text-zinc-500"
                      )}
                    >
                      {metronomeEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <div className="flex items-center gap-4 bg-zinc-900 px-4 py-1.5 rounded-full border border-zinc-800">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Fade In</span>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setFadeInDuration(Math.max(0, fadeInDuration - 0.5))} className="text-white hover:text-[#00FFD1]"><Minus size={14} /></button>
                      <span className="text-[#00FFD1] font-bold w-8 text-center text-xs">{fadeInDuration}s</span>
                      <button onClick={() => setFadeInDuration(fadeInDuration + 0.5)} className="text-white hover:text-[#00FFD1]"><Plus size={14} /></button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 bg-zinc-900 px-4 py-1.5 rounded-full border border-zinc-800">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Fade Out</span>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setFadeOutDuration(Math.max(0, fadeOutDuration - 0.5))} className="text-white hover:text-[#00FFD1]"><Minus size={14} /></button>
                      <span className="text-[#00FFD1] font-bold w-8 text-center text-xs">{fadeOutDuration}s</span>
                      <button onClick={() => setFadeOutDuration(fadeOutDuration + 0.5)} className="text-white hover:text-[#00FFD1]"><Plus size={14} /></button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 bg-zinc-900 px-4 py-1.5 rounded-full border border-zinc-800">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Tom</span>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setPitch(pitch - 1)} className="text-white hover:text-[#00FFD1]"><Minus size={16} /></button>
                      <span className="text-[#00FFD1] font-bold w-6 text-center">{pitch > 0 ? `+${pitch}` : pitch}</span>
                      <button onClick={() => setPitch(pitch + 1)} className="text-white hover:text-[#00FFD1]"><Plus size={16} /></button>
                    </div>
                  </div>
                </div>
              </div>
              <ChordViewer chords={songData.chords || mockChords} currentTime={currentTime} pitch={pitch} />
            </section>

            {/* Mixer Section */}
            <Mixer 
              volumes={volumes} 
              onChange={(key, val) => setVolumes(prev => ({ ...prev, [key]: val }))} 
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center">
            <div className="w-24 h-24 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-700 border-2 border-dashed border-zinc-800">
              <Music size={48} />
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-display font-bold">Nenhuma música selecionada</h2>
              <p className="text-zinc-500 max-w-xs mx-auto">
                Faça o upload de uma música para começar a separar os canais e ver as cifras.
              </p>
            </div>
            <Button onClick={onUploadClick} className="rounded-2xl h-14 px-8">
              Fazer Upload Agora
            </Button>
          </div>
        )}

        {/* Controls Section */}
        {songData && (
          <section className="flex flex-col gap-6 bg-zinc-900/50 p-8 rounded-3xl border border-zinc-800/50">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-xs font-bold text-zinc-500 uppercase tracking-wider">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              <div 
                className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden relative group cursor-pointer"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const pct = x / rect.width;
                  seek(pct * duration);
                }}
              >
                <div 
                  className="absolute h-full bg-[#00FFD1] transition-all duration-100" 
                  style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                />
                <div 
                  className="absolute h-4 w-4 bg-white rounded-full top-1/2 -translate-y-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ left: `${(currentTime / (duration || 1)) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex items-center gap-6 text-zinc-500">
                <button className="hover:text-white transition-colors"><Shuffle size={20} /></button>
                <button className="hover:text-white transition-colors" onClick={() => seek(0)}><SkipBack size={24} /></button>
              </div>

              <button 
                onClick={() => isPlaying ? pause() : play()}
                className="w-20 h-20 rounded-full bg-[#00FFD1] text-[#0F0F0F] flex items-center justify-center hover:scale-105 transition-transform active:scale-95 shadow-[0_0_30px_rgba(0,255,209,0.4)]"
              >
                {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
              </button>

              <div className="flex items-center gap-6 text-zinc-500">
                <button className="hover:text-white transition-colors"><SkipForward size={24} /></button>
                <button className="hover:text-white transition-colors"><Repeat size={20} /></button>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-zinc-800">
              <div className="flex items-center gap-3 text-zinc-500">
                <Volume2 size={20} />
                <div className="w-24 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="w-2/3 h-full bg-zinc-500" />
                </div>
              </div>
              <Button variant="outline" size="sm" className="gap-2 rounded-xl">
                <Download size={18} />
                Exportar
              </Button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

import { cn } from '@/src/lib/utils';
