import React from 'react';

export const Logo: React.FC<{ size?: number }> = ({ size = 48 }) => {
  return (
    <div 
      className="relative flex items-center justify-center" 
      style={{ width: size, height: size }}
      id="play-studio-logo"
    >
      {/* Overlapping translucent layers */}
      <div 
        className="absolute w-full h-full bg-orange-500 opacity-40" 
        style={{ clipPath: 'polygon(20% 10%, 90% 50%, 20% 90%)', transform: 'translateX(-4px)' }}
      />
      <div 
        className="absolute w-full h-full bg-blue-500 opacity-40" 
        style={{ clipPath: 'polygon(20% 10%, 90% 50%, 20% 90%)', transform: 'translateY(-2px)' }}
      />
      <div 
        className="absolute w-full h-full bg-purple-500 opacity-40" 
        style={{ clipPath: 'polygon(20% 10%, 90% 50%, 20% 90%)', transform: 'translateX(2px)' }}
      />
      <div 
        className="absolute w-full h-full bg-yellow-500 opacity-40" 
        style={{ clipPath: 'polygon(20% 10%, 90% 50%, 20% 90%)', transform: 'translateY(2px)' }}
      />
      {/* Main Play Button */}
      <div 
        className="absolute w-full h-full bg-[#00FFD1]" 
        style={{ clipPath: 'polygon(25% 15%, 85% 50%, 25% 85%)' }}
      />
    </div>
  );
};
