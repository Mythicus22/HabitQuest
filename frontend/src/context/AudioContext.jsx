import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

const AudioContext = createContext();

export const useAudio = () => useContext(AudioContext);

export const AudioProvider = ({ children }) => {
  const audioCtxRef = useRef(null);

  useEffect(() => {
    // Only create audio context on first user interaction to comply with browser policies
    const initAudio = () => {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
    };
    
    window.addEventListener('click', initAudio, { once: true });
    return () => window.removeEventListener('click', initAudio);
  }, []);

  const playTone = (freq, type, duration, vol = 0.1) => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(vol, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  };

  const playClick = () => playTone(800, 'square', 0.1, 0.05);
  const playHover = () => playTone(1200, 'sine', 0.05, 0.02);
  const playQuestComplete = () => {
    playTone(440, 'square', 0.1, 0.05);
    setTimeout(() => playTone(660, 'square', 0.2, 0.05), 100);
    setTimeout(() => playTone(880, 'square', 0.4, 0.05), 300);
  };
  const playError = () => {
    playTone(200, 'sawtooth', 0.2, 0.05);
    setTimeout(() => playTone(150, 'sawtooth', 0.3, 0.05), 150);
  };
  const playLoot = () => {
    playTone(1200, 'sine', 0.1, 0.05);
    setTimeout(() => playTone(1600, 'sine', 0.2, 0.05), 100);
  };
  const playDelete = () => {
    playTone(300, 'sawtooth', 0.1, 0.05);
    setTimeout(() => playTone(100, 'sawtooth', 0.2, 0.05), 100);
  };

  const [isMuted, setIsMuted] = useState(true);
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.15;
    }
  }, []);

  const toggleMute = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
      setIsMuted(!isMuted);
    }
  };

  return (
    <AudioContext.Provider value={{ playClick, playHover, playQuestComplete, playError, playLoot, playDelete, isMuted, toggleMute }}>
      <audio ref={audioRef} src="/theme.mp3" loop autoPlay={false} />
      {children}
    </AudioContext.Provider>
  );
};
