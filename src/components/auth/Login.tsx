import React from 'react';
import { Logo } from '@/src/components/Logo';
import { Button } from '@/src/components/ui/Button';
import { Chrome as Google, Apple, Mail } from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/src/firebase';

export const Login: React.FC = () => {
  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex flex-col items-center justify-center p-6 text-white">
      <div className="flex flex-col items-center gap-4 mb-12">
        <Logo size={120} />
        <h1 className="text-5xl font-display font-bold tracking-tight">Play Studio</h1>
        <p className="text-zinc-400 text-center max-w-sm">
          Seu estúdio de música profissional com IA. Separe faixas, detecte acordes e exporte em alta fidelidade.
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-sm">
        <Button 
          onClick={handleGoogleLogin}
          variant="outline" 
          className="w-full h-14 text-lg gap-3 rounded-2xl border-zinc-700 text-white hover:bg-zinc-800"
        >
          <Google size={24} />
          Entrar com Google
        </Button>
        <Button variant="outline" className="w-full h-14 text-lg gap-3 rounded-2xl border-zinc-700 text-white hover:bg-zinc-800">
          <Apple size={24} />
          Entrar com Apple
        </Button>
        <div className="flex items-center gap-4 my-4">
          <div className="h-px flex-1 bg-zinc-800" />
          <span className="text-zinc-500 text-sm uppercase font-bold tracking-widest">ou</span>
          <div className="h-px flex-1 bg-zinc-800" />
        </div>
        <Button variant="secondary" className="w-full h-14 text-lg gap-3 rounded-2xl">
          <Mail size={24} />
          Criar conta com E-mail
        </Button>
      </div>

      <p className="mt-12 text-zinc-500 text-sm">
        Ao continuar, você concorda com nossos Termos de Uso.
      </p>
    </div>
  );
};
