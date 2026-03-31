import React, { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { auth, db } from '@/src/firebase';
import { Onboarding } from '@/src/components/studio/Onboarding';
import { Player } from '@/src/components/studio/Player';
import { Login } from '@/src/components/auth/Login';
import { Profile } from '@/src/components/studio/Profile';
import { Upload } from '@/src/components/studio/Upload';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [view, setView] = useState<'onboarding' | 'player' | 'profile' | 'upload'>('player');
  const [currentSongId, setCurrentSongId] = useState<string | null>(null);

  useEffect(() => {
    const checkProfile = async () => {
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            monthlyExportCounter: 0,
            subscriptionStatus: false,
            lastResetDate: serverTimestamp(),
            onboardingComplete: false
          });
          setView('onboarding');
        } else {
          const data = userSnap.data();
          if (!data.onboardingComplete) {
            setView('onboarding');
          } else {
            setView('player');
          }
        }
      }
    };
    
    if (user) {
      checkProfile();
    }
  }, [user]);

  useEffect(() => {
    const fetchLatestSong = async () => {
      if (user && !currentSongId) {
        const songsRef = collection(db, 'songs');
        const q = query(
          songsRef, 
          where('ownerUid', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(1)
        );
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setCurrentSongId(querySnapshot.docs[0].id);
        }
      }
    };

    if (user) {
      fetchLatestSong();
    }
  }, [user, currentSongId]);

  const handleOnboardingComplete = async () => {
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { onboardingComplete: true }, { merge: true });
      setView('player');
    }
  };

  const handleUploadComplete = (songId: string) => {
    setCurrentSongId(songId);
    setView('player');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#00FFD1] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (view === 'onboarding') {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (view === 'upload') {
    return <Upload onComplete={handleUploadComplete} />;
  }

  if (view === 'player') {
    return (
      <div onDoubleClick={() => setView('profile')}>
        <Player onUploadClick={() => setView('upload')} songId={currentSongId} />
      </div>
    );
  }

  if (view === 'profile') {
    return (
      <div onDoubleClick={() => setView('player')}>
        <Profile />
      </div>
    );
  }

  return null;
}
