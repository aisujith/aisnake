import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';

export const PLAYLIST: Track[] = [
  {
    id: '1',
    title: 'Synthetic Soul',
    artist: 'AI Gen: Echo-7',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=400&h=400&auto=format&fit=crop',
  },
  {
    id: '2',
    title: 'Cyberpunk Drift',
    artist: 'Neon Rider',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=400&h=400&auto=format&fit=crop',
  },
  {
    id: '3',
    title: 'Neural Beats',
    artist: 'Synth Master',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?q=80&w=400&h=400&auto=format&fit=crop',
  },
];

interface MusicPlayerProps {
  mode: 'info' | 'controls';
  currentTrackIndex: number;
  isPlaying: boolean;
  onPlayPause: () => void;
  onSkip: (dir: 'next' | 'prev') => void;
  volume: number;
  onVolumeChange: (val: number) => void;
  progress: number;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ 
  mode, 
  currentTrackIndex, 
  isPlaying, 
  onPlayPause, 
  onSkip, 
  volume, 
  onVolumeChange,
  progress 
}) => {
  const currentTrack = PLAYLIST[currentTrackIndex];

  if (mode === 'info') {
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="w-10 h-10 bg-[#00f3ff] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,243,255,0.4)]">
            <div className={`w-6 h-6 border-2 border-black rounded-full flex items-center justify-center ${isPlaying ? 'animate-spin' : ''}`}>
              <div className="w-1 h-1 bg-black rounded-full" />
            </div>
          </div>
          <div className={`text-[#00f3ff] ${isPlaying ? 'animate-pulse' : ''}`}>
            <Music2 size={24} />
          </div>
        </div>
        <div>
          <h3 className="text-white font-bold text-xl leading-tight truncate">{currentTrack.title}</h3>
          <p className="text-[#00f3ff] text-xs uppercase tracking-widest opacity-80">{currentTrack.artist}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col justify-between">
      {/* Mini Visualizer */}
      <div className="h-24 flex items-end justify-between gap-1">
        {[20, 45, 75, 100, 65, 40, 15].map((h, i) => (
          <motion.div
            key={i}
            animate={isPlaying ? { height: [`${h * 0.5}%`, `${h}%`, `${h * 0.7}%`] } : { height: `${h * 0.2}%` }}
            transition={{ repeat: Infinity, duration: 0.5 + i * 0.1, ease: 'easeInOut' }}
            className="w-full bg-[#00f3ff] shadow-[0_0_8px_#00f3ff]"
            style={{ opacity: 0.1 + (i * 0.15) }}
          />
        ))}
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex justify-center items-center gap-6">
          <button onClick={() => onSkip('prev')} className="text-white/40 hover:text-[#00f3ff] transition-colors">
            <SkipBack size={24} fill="currentColor" />
          </button>
          <button 
            onClick={onPlayPause}
            className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 transition-transform"
          >
            {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
          </button>
          <button onClick={() => onSkip('next')} className="text-white/40 hover:text-[#00f3ff] transition-colors">
            <SkipForward size={24} fill="currentColor" />
          </button>
        </div>
        
        <div className="relative">
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-[#00f3ff] shadow-[0_0_8px_#00f3ff]" style={{ width: `${progress}%` }} />
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-[#00f3ff] rounded-full shadow-lg" style={{ left: `${progress}%` }} />
        </div>
        
        <div className="flex justify-between text-[10px] font-mono text-gray-500 uppercase tracking-widest">
           <span>02:24</span>
           <span>04:15</span>
        </div>
      </div>
    </div>
  );
};
