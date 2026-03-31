import React from 'react';
import { cn } from '@/src/lib/utils';

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
  color: string;
  icon: React.ReactNode;
}

export const VerticalSlider: React.FC<SliderProps> = ({ value, onChange, label, color, icon }) => {
  return (
    <div className="flex flex-col items-center gap-4 h-full">
      <div className="flex-1 relative w-12 bg-zinc-800 rounded-full overflow-hidden group">
        {/* Track */}
        <div 
          className="absolute bottom-0 w-full transition-all duration-150"
          style={{ height: `${value}%`, backgroundColor: color }}
        />
        {/* Input */}
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer appearance-none -rotate-180"
          style={{ writingMode: 'vertical-lr' }}
        />
      </div>
      <div className="flex flex-col items-center gap-1">
        <div className="p-2 rounded-lg bg-zinc-800 text-white">
          {icon}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
          {label}
        </span>
      </div>
    </div>
  );
};
