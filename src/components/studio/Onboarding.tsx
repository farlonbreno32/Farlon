import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/src/components/ui/Button';
import { Mic, Music, Timer, Download, ArrowRight } from 'lucide-react';

const steps = [
  {
    title: "Separação de canais",
    description: "Isole voz, bateria, baixo e harmonia de qualquer música com precisão cirúrgica.",
    icon: <Mic size={48} className="text-[#FF4B2B]" />,
    color: "#FF4B2B"
  },
  {
    title: "Cifras em tempo real",
    description: "Visualize os acordes sincronizados com o áudio. Escolha entre Violão, Cavaco ou Teclado.",
    icon: <Music size={48} className="text-[#f6d365]" />,
    color: "#f6d365"
  },
  {
    title: "Metrônomo e Transposição",
    description: "Mude o tom da música sem alterar o tempo e use o metrônomo inteligente para praticar.",
    icon: <Timer size={48} className="text-[#00FFD1]" />,
    color: "#00FFD1"
  },
  {
    title: "Exportação Profissional",
    description: "Baixe áudios separados, cifras em PDF ou arquivos MIDI. 5 faixas grátis por mês!",
    icon: <Download size={48} className="text-[#4facfe]" />,
    color: "#4facfe"
  }
];

export const Onboarding: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const next = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0F0F0F] z-50 flex flex-col items-center justify-center p-6 text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="flex flex-col items-center text-center gap-8 max-w-sm"
        >
          <div 
            className="w-32 h-32 rounded-full flex items-center justify-center bg-zinc-900 border-2"
            style={{ borderColor: steps[currentStep].color }}
          >
            {steps[currentStep].icon}
          </div>
          <div className="flex flex-col gap-4">
            <h2 className="text-3xl font-display font-bold">{steps[currentStep].title}</h2>
            <p className="text-zinc-400 text-lg leading-relaxed">
              {steps[currentStep].description}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-16 flex flex-col items-center gap-8 w-full max-w-sm">
        <div className="flex gap-2">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === currentStep ? "w-8 bg-[#00FFD1]" : "w-2 bg-zinc-800"
              )}
            />
          ))}
        </div>
        <Button 
          onClick={next} 
          className="w-full h-14 text-lg gap-3 rounded-2xl"
        >
          {currentStep === steps.length - 1 ? "Começar Agora" : "Próximo"}
          <ArrowRight size={20} />
        </Button>
      </div>
    </div>
  );
};

import { cn } from '@/src/lib/utils';
