import React from 'react';
import { VerticalSlider } from '@/src/components/ui/Slider';
import { Mic, Drum, Guitar, Music, Timer } from 'lucide-react';

interface MixerProps {
  volumes: {
    vocals: number;
    drums: number;
    bass: number;
    other: number;
    metronome: number;
  };
  onChange: (key: string, value: number) => void;
}

export const Mixer: React.FC<MixerProps> = ({ volumes, onChange }) => {
  return (
    <div className="flex justify-between items-center h-80 px-8 py-12 bg-zinc-900/30 rounded-3xl border border-zinc-800/50 backdrop-blur-xl">
      <VerticalSlider 
        label="Voz" 
        value={volumes.vocals * 100} 
        onChange={(v) => onChange('vocals', v / 100)} 
        color="#FF4B2B" 
        icon={<Mic size={20} />} 
      />
      <VerticalSlider 
        label="Bateria" 
        value={volumes.drums * 100} 
        onChange={(v) => onChange('drums', v / 100)} 
        color="#4facfe" 
        icon={<Drum size={20} />} 
      />
      <VerticalSlider 
        label="Baixo" 
        value={volumes.bass * 100} 
        onChange={(v) => onChange('bass', v / 100)} 
        color="#f093fb" 
        icon={<Guitar size={20} />} 
      />
      <VerticalSlider 
        label="Harmonia" 
        value={volumes.other * 100} 
        onChange={(v) => onChange('other', v / 100)} 
        color="#f6d365" 
        icon={<Music size={20} />} 
      />
      <VerticalSlider 
        label="Metrônomo" 
        value={volumes.metronome * 100} 
        onChange={(v) => onChange('metronome', v / 100)} 
        color="#00FFD1" 
        icon={<Timer size={20} />} 
      />
    </div>
  );
};
