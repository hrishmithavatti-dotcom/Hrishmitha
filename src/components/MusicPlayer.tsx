import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, MusicIcon } from 'lucide-react';
import { motion } from 'motion/react';

// Using public domain / royalty free placeholder audio URLs for the dummy AI generation music
const TRACKS = [
  { id: 1, title: 'Cybernetic Serpent', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Neon Grid Protocol', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Byte Rider', src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  // Volume fixed at around 40% so it's pleasant background music
  const [volume] = useState(0.4); 

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Audio Playback event handlers syncing state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    // Once track ends naturally, we skip to next
    const handleEnded = () => nextTrack();
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    
    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.log('Playback blocked:', e));
    }
  };

  const nextTrack = () => {
    setCurrent((prev) => (prev + 1) % TRACKS.length);
  };

  const prevTrack = () => {
    setCurrent((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  // Autoplay handler when switching tracks IF it was already playing
  useEffect(() => {
    if (audioRef.current && isPlaying) {
      // Small timeout to ensure src has updated
      setTimeout(() => {
        audioRef.current?.play().catch(e => console.log('Autoplay skipped initially:', e));
      }, 50);
    }
  }, [current, isPlaying]);

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
      className="bg-black/80 backdrop-blur-xl border border-pink-500/30 rounded-2xl p-4 md:p-5 flex flex-row items-center justify-between shadow-[0_0_25px_theme('colors.pink.600/10')] w-full relative overflow-hidden"
    >
      {/* Subtle indicator bar for playback */}
      <div 
        className={`absolute top-0 left-0 h-1 bg-pink-500 transition-all duration-[400ms] ease-in-out ${isPlaying ? 'w-full shadow-[0_0_10px_theme("colors.pink.500")]' : 'w-0 opacity-50'}`} 
      />

      {/* Left side: Track info */}
      <div className="flex items-center gap-3 overflow-hidden mr-4">
        <div className={`p-2 rounded-lg bg-pink-900/40 text-pink-400 ${isPlaying ? 'animate-pulse' : ''} shrink-0`}>
          <MusicIcon size={24} />
        </div>
        <div className="flex flex-col truncate w-full pr-4">
          <span className="text-pink-400/80 text-[10px] font-mono tracking-[0.2em] uppercase mb-0.5">Live AI Radio</span>
          <span className="text-zinc-100 font-bold text-sm md:text-base truncate drop-shadow-md">
            {TRACKS[current].title}
          </span>
        </div>
      </div>

      {/* Right side: Controls */}
      <div className="flex items-center gap-2 md:gap-4 shrink-0">
        <button 
          onClick={prevTrack} 
          className="p-2 text-cyan-400 hover:text-cyan-200 transition-colors hidden sm:block"
        >
          <SkipBack size={20} />
        </button>
        
        <button 
          onClick={togglePlay} 
          className="p-3 bg-pink-600/20 text-pink-400 rounded-full hover:bg-pink-500 hover:text-white transition-all 
                     border border-pink-500/50 shadow-[0_0_15px_theme('colors.pink.500/30')]"
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
        </button>
        
        <button 
          onClick={nextTrack} 
          className="p-2 text-cyan-400 hover:text-cyan-200 transition-colors"
        >
          <SkipForward size={20} />
        </button>
      </div>

      <audio ref={audioRef} src={TRACKS[current].src} />
    </motion.div>
  );
}
