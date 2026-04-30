/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer, PLAYLIST } from './components/MusicPlayer';
import { motion } from 'motion/react';

export default function App() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [progress, setProgress] = useState(0);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipTrack = (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      setCurrentTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
    } else {
      setCurrentTrackIndex((prev) => (prev - 1 + PLAYLIST.length) % PLAYLIST.length);
    }
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
    }
  }, [currentTrackIndex, volume, isPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-4 font-sans selection:bg-[#39ff14]/30 selection:text-white">
      <audio
        ref={audioRef}
        src={PLAYLIST[currentTrackIndex].url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => skipTrack('next')}
      />

      <div className="w-full max-w-[960px] aspect-[4/3] grid grid-cols-4 grid-rows-3 gap-4">
        
        {/* TOP LEFT: SCORE COUNTER */}
        <div className="bg-[#0f0f11] border-2 border-[#39ff14] rounded-2xl p-6 flex flex-col justify-center items-center shadow-[0_0_15px_rgba(57,255,20,0.2)]">
          <span className="text-[#39ff14] text-xs font-bold uppercase tracking-widest mb-1">Current Score</span>
          <span className="text-5xl font-mono font-black text-white">0842</span>
          <div className="mt-2 text-[10px] text-[#39ff14] opacity-70 italic font-mono uppercase tracking-tighter">Sync Stable </div>
        </div>

        {/* CENTER: SNAKE GAME WINDOW (2x2 Span) */}
        <div className="col-span-2 row-span-2 bg-[#000000] border-2 border-[#ff00ff] rounded-3xl relative overflow-hidden shadow-[0_0_25px_rgba(255,0,255,0.15)] flex items-center justify-center">
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
          <SnakeGame />
        </div>

        {/* TOP RIGHT: NOW PLAYING */}
        <div className="bg-[#0f0f11] border-2 border-[#00f3ff] rounded-2xl p-6 shadow-[0_0_15px_rgba(0,243,255,0.2)]">
          <MusicPlayer 
            mode="info"
            currentTrackIndex={currentTrackIndex}
            isPlaying={isPlaying}
            onPlayPause={togglePlay}
            onSkip={skipTrack}
            volume={volume}
            onVolumeChange={setVolume}
            progress={progress}
          />
        </div>

        {/* LEFT COLUMN: PLAYLIST (1x2 Span) */}
        <div className="row-span-2 bg-[#0f0f11] border-2 border-white/10 rounded-2xl p-5 flex flex-col gap-4">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] mb-2">Up Next</h4>
          {PLAYLIST.map((track, idx) => (
            <button
              key={track.id}
              onClick={() => { setCurrentTrackIndex(idx); setIsPlaying(true); }}
              className={`p-3 rounded-xl flex items-center gap-3 transition-all text-left ${
                idx === currentTrackIndex 
                  ? 'bg-white/5 border border-[#00f3ff]/30 shadow-[0_0_10px_rgba(0,243,255,0.1)]' 
                  : 'opacity-40 hover:opacity-100 hover:bg-white/5'
              }`}
            >
              <div className={`w-8 h-8 rounded-md flex items-center justify-center font-black text-xs italic ${
                idx === currentTrackIndex ? 'bg-[#00f3ff] text-black' : 'border border-white/20 text-white/50'
              }`}>
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div className="overflow-hidden">
                <div className="text-sm font-semibold truncate leading-tight">{track.title}</div>
                <div className="text-[10px] text-gray-500 font-mono">03:42</div>
              </div>
            </button>
          ))}
          <div className="mt-auto">
            <div className="h-[1px] bg-white/10 w-full mb-4"></div>
            <div className="flex justify-between text-[10px] text-gray-600 font-bold uppercase tracking-widest">
              <span>TOTAL DURATION</span>
              <span>10:55</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CONTROLS & MINI VISUALIZER (1x2 Span) */}
        <div className="row-span-2 bg-[#0f0f11] border-2 border-white/10 rounded-2xl p-6 shadow-inner">
          <MusicPlayer 
            mode="controls"
            currentTrackIndex={currentTrackIndex}
            isPlaying={isPlaying}
            onPlayPause={togglePlay}
            onSkip={skipTrack}
            volume={volume}
            onVolumeChange={setVolume}
            progress={progress}
          />
        </div>

        {/* BOTTOM CENTER: SYSTEM STATUS (2x1 Span) */}
        <div className="col-span-2 bg-[#0f0f11] border-2 border-white/5 rounded-2xl px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 bg-[#39ff14] rounded-full animate-pulse shadow-[0_0_5px_#39ff14]"></div>
            <div className="text-[10px] uppercase tracking-widest text-gray-400 font-mono">Neuro-Link Stable // Core_V4</div>
          </div>
          <div className="flex gap-8 text-[10px] uppercase tracking-widest text-gray-600 font-black font-mono">
            <span>BPM: 128</span>
            <span>FPS: 60.0</span>
            <span>LATENCY: 12ms</span>
          </div>
        </div>

      </div>
    </div>
  );
}
