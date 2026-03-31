import React from 'react';
import { cn } from '@/src/lib/utils';
import { transposeChord } from '@/src/lib/musicUtils';

interface Chord {
  time: number;
  name: string;
}

interface ChordViewerProps {
  chords: Chord[];
  currentTime: number;
  pitch: number;
}

export const ChordViewer: React.FC<ChordViewerProps> = ({ chords, currentTime, pitch }) => {
  return (
    <div className="w-full h-24 bg-zinc-900/50 rounded-2xl overflow-hidden relative flex items-center px-8 border border-zinc-800">
      <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-[#00FFD1] z-10 shadow-[0_0_10px_#00FFD1]" />
      <div 
        className="flex gap-16 transition-transform duration-100 ease-linear"
        style={{ transform: `translateX(calc(50% - ${currentTime * 100}px))` }}
      >
        {chords.map((chord, i) => (
          <div 
            key={i} 
            className={cn(
              "text-4xl font-bold transition-all duration-200",
              Math.abs(currentTime - chord.time) < 0.1 ? "text-[#00FFD1] scale-125" : "text-zinc-600"
            )}
            style={{ minWidth: '80px', textAlign: 'center' }}
          >
            {transposeChord(chord.name, pitch)}
          </div>
        ))}
      </div>
    </div>
  );
};
