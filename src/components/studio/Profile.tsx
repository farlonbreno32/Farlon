import React from 'react';
import { User as UserIcon, Settings, CreditCard, LogOut, ChevronRight, Zap } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { auth, db } from '@/src/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc } from 'firebase/firestore';
import { useDocumentData } from 'react-firebase-hooks/firestore';

export const Profile: React.FC = () => {
  const [user] = useAuthState(auth);
  const userRef = user ? doc(db, 'users', user.uid) : null;
  const [userData] = useDocumentData(userRef);

  const handleSignOut = () => {
    auth.signOut();
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-white p-6 flex flex-col gap-8">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-display font-bold tracking-tight">Perfil</h1>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Settings size={24} />
        </Button>
      </header>

      <div className="flex flex-col items-center gap-4 py-8">
        <div className="w-24 h-24 rounded-full bg-zinc-800 flex items-center justify-center border-2 border-[#00FFD1] shadow-[0_0_20px_rgba(0,255,209,0.2)] overflow-hidden">
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" />
          ) : (
            <UserIcon size={48} className="text-zinc-500" />
          )}
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold">{user?.displayName || 'Usuário'}</h2>
          <p className="text-zinc-500 text-sm">{user?.email}</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 p-6 rounded-3xl border border-zinc-700/50 flex flex-col gap-6">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Plano Atual</span>
            <h3 className="text-2xl font-display font-bold text-[#00FFD1]">
              {userData?.subscriptionStatus ? 'Pro' : 'Grátis'}
            </h3>
          </div>
          <div className="bg-[#00FFD1]/10 p-3 rounded-2xl">
            <Zap size={24} className="text-[#00FFD1]" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-sm">
            <span className="text-zinc-400">Exportações mensais</span>
            <span className="font-bold">
              {5 - (userData?.monthlyExportCounter || 0)} / 5 restantes
            </span>
          </div>
          <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#00FFD1] transition-all duration-500" 
              style={{ width: `${((5 - (userData?.monthlyExportCounter || 0)) / 5) * 100}%` }}
            />
          </div>
        </div>

        {!userData?.subscriptionStatus && (
          <Button className="w-full h-14 rounded-2xl text-lg shadow-[0_0_20px_rgba(0,255,209,0.2)]">
            Seja Pro - Downloads Ilimitados
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <button className="flex items-center justify-between p-5 bg-zinc-900/50 rounded-2xl border border-zinc-800 hover:bg-zinc-800 transition-colors">
          <div className="flex items-center gap-4">
            <CreditCard size={20} className="text-zinc-400" />
            <span className="font-bold">Assinatura</span>
          </div>
          <ChevronRight size={20} className="text-zinc-600" />
        </button>
        <button 
          onClick={handleSignOut}
          className="flex items-center justify-between p-5 bg-zinc-900/50 rounded-2xl border border-zinc-800 hover:bg-zinc-800 transition-colors"
        >
          <div className="flex items-center gap-4 text-red-400">
            <LogOut size={20} />
            <span className="font-bold">Sair da conta</span>
          </div>
        </button>
      </div>
    </div>
  );
};
