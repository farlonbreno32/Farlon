import { useState, useEffect, useRef, useCallback } from 'react';

interface Stems {
  vocals?: string;
  drums?: string;
  bass?: string;
  other?: string;
}

export function useAudioEngine(stems: Stems | undefined, bpm: number = 120) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [metronomeEnabled, setMetronomeEnabled] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [fadeInDuration, setFadeInDuration] = useState(2);
  const [fadeOutDuration, setFadeOutDuration] = useState(2);
  const [volumes, setVolumes] = useState({
    vocals: 1,
    drums: 1,
    bass: 1,
    other: 1,
    metronome: 0
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const buffersRef = useRef<{ [key: string]: AudioBuffer }>({});
  const sourcesRef = useRef<{ [key: string]: AudioBufferSourceNode }>({});
  const gainNodesRef = useRef<{ [key: string]: GainNode }>({});
  const masterGainRef = useRef<GainNode | null>(null);
  const fadeTimeoutRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);
  const offsetRef = useRef<number>(0);
  const lastClickTimeRef = useRef<number>(0);

  const initAudio = useCallback(async () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      masterGainRef.current = audioCtxRef.current.createGain();
      masterGainRef.current.connect(audioCtxRef.current.destination);
    }
    return audioCtxRef.current;
  }, []);

  const playClick = useCallback((time: number) => {
    const ctx = audioCtxRef.current;
    if (!ctx || !masterGainRef.current) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(masterGainRef.current);
    gain.gain.value = volumes.metronome;
    osc.frequency.value = 1000; // Click frequency
    osc.start(time);
    osc.stop(time + 0.05); // Short click
  }, [volumes.metronome]);

  const loadStems = useCallback(async () => {
    if (!stems) return;
    try {
      setIsLoading(true);
      const ctx = await initAudio();
      
      const loadBuffer = async (url: string) => {
        // Use our proxy to avoid CORS issues
        const proxyUrl = `/api/proxy-audio?url=${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error(`Failed to load audio: ${response.statusText}`);
        const arrayBuffer = await response.arrayBuffer();
        return await ctx.decodeAudioData(arrayBuffer);
      };

      let maxDuration = 0;
      const promises = Object.entries(stems).map(async ([key, url]) => {
        if (url) {
          const buffer = await loadBuffer(url);
          buffersRef.current[key] = buffer;
          if (buffer.duration > maxDuration) maxDuration = buffer.duration;
        }
      });

      await Promise.all(promises);
      setDuration(maxDuration);
    } catch (error) {
      console.error('Failed to load stems:', error);
    } finally {
      setIsLoading(false);
    }
  }, [stems, initAudio]);

  useEffect(() => {
    loadStems();
  }, [loadStems]);

  const stopAll = useCallback(() => {
    if (fadeTimeoutRef.current) {
      clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = null;
    }
    Object.values(sourcesRef.current).forEach((source: AudioBufferSourceNode) => {
      try { source.stop(); } catch (e) {}
    });
    sourcesRef.current = {};
  }, []);

  const play = useCallback(async (startTime: number = offsetRef.current) => {
    const ctx = await initAudio();
    if (ctx.state === 'suspended') await ctx.resume();

    stopAll();
    
    const now = ctx.currentTime;
    startTimeRef.current = now;
    offsetRef.current = startTime;
    lastClickTimeRef.current = now;

    // Reset master gain for fade in
    if (masterGainRef.current) {
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setValueAtTime(0, now);
      masterGainRef.current.gain.linearRampToValueAtTime(1, now + fadeInDuration);
    }

    Object.entries(buffersRef.current).forEach(([key, buffer]) => {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      
      const gain = ctx.createGain();
      gain.gain.value = (volumes as any)[key] ?? 1;
      
      // Apply pitch shift (detune)
      // 100 cents = 1 semitone
      if (key !== 'drums') {
        source.detune.value = pitch * 100;
      }

      source.connect(gain);
      if (masterGainRef.current) {
        gain.connect(masterGainRef.current);
      } else {
        gain.connect(ctx.destination);
      }
      
      source.start(now, startTime);
      
      sourcesRef.current[key] = source;
      gainNodesRef.current[key] = gain;
    });

    setIsPlaying(true);
  }, [initAudio, stopAll, pitch, volumes, fadeInDuration]);

  const pause = useCallback(async () => {
    const ctx = audioCtxRef.current;
    if (!ctx || !masterGainRef.current) {
      stopAll();
      setIsPlaying(false);
      return;
    }

    const now = ctx.currentTime;
    masterGainRef.current.gain.cancelScheduledValues(now);
    masterGainRef.current.gain.linearRampToValueAtTime(0, now + fadeOutDuration);

    // Wait for fade out to complete before stopping
    fadeTimeoutRef.current = setTimeout(() => {
      if (audioCtxRef.current) {
        offsetRef.current += audioCtxRef.current.currentTime - startTimeRef.current;
      }
      stopAll();
      setIsPlaying(false);
      fadeTimeoutRef.current = null;
    }, fadeOutDuration * 1000);
  }, [stopAll, fadeOutDuration]);

  const seek = useCallback((time: number) => {
    offsetRef.current = time;
    if (isPlaying) {
      play(time);
    } else {
      setCurrentTime(time);
    }
  }, [isPlaying, play]);

  // Update pitch in real-time
  useEffect(() => {
    Object.entries(sourcesRef.current).forEach(([key, source]: [string, AudioBufferSourceNode]) => {
      if (key !== 'drums') {
        source.detune.setTargetAtTime(pitch * 100, audioCtxRef.current?.currentTime || 0, 0.1);
      }
    });
  }, [pitch]);

  // Update volumes in real-time
  useEffect(() => {
    Object.entries(gainNodesRef.current).forEach(([key, gain]: [string, GainNode]) => {
      gain.gain.setTargetAtTime((volumes as any)[key] ?? 1, audioCtxRef.current?.currentTime || 0, 0.1);
    });
  }, [volumes]);

  // Update current time and metronome
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        if (audioCtxRef.current) {
          const elapsed = audioCtxRef.current.currentTime - startTimeRef.current;
          const newTime = offsetRef.current + elapsed;
          
          // Metronome logic
          if (metronomeEnabled && bpm > 0) {
            const beatInterval = 60 / bpm;
            if (newTime - lastClickTimeRef.current >= beatInterval) {
              playClick(audioCtxRef.current.currentTime);
              lastClickTimeRef.current = newTime;
            }
          }

          if (newTime >= duration) {
            pause();
            setCurrentTime(0);
            offsetRef.current = 0;
          } else {
            setCurrentTime(newTime);
          }
        }
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration, pause, fadeOutDuration, metronomeEnabled, bpm, playClick]);

  return {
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
    seek,
    setIsPlaying
  };
}
