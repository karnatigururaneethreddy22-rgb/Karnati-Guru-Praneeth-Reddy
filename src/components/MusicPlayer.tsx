import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Terminal } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "DATA_STREAM_01",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "cyan"
  },
  {
    id: 2,
    title: "CORRUPTED_SECTOR",
    artist: "SYS_ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "magenta"
  },
  {
    id: 3,
    title: "VOID_RESONANCE",
    artist: "NULL_POINTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "cyan"
  }
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("ERR_PLAYBACK:", e));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipBack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const toggleMute = () => setIsMuted(!isMuted);

  return (
    <div className="bg-dark-surface border-2 border-magenta p-6 w-full max-w-md mx-auto relative overflow-hidden box-shadow-magenta">
      <div className="absolute top-0 left-0 w-full h-1 bg-cyan animate-pulse"></div>
      
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={skipForward}
      />

      <div className="flex items-center justify-between mb-8 relative z-10">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 border-2 border-${currentTrack.color} flex items-center justify-center box-shadow-${currentTrack.color}`}>
            <Terminal className={`text-${currentTrack.color} w-6 h-6`} />
          </div>
          <div>
            <h3 className={`text-2xl font-bold text-${currentTrack.color} text-shadow-${currentTrack.color} glitch-text truncate max-w-[200px]`} data-text={currentTrack.title}>
              {currentTrack.title}
            </h3>
            <p className="text-magenta text-lg">[{currentTrack.artist}]</p>
          </div>
        </div>
        
        <div className="flex items-end gap-1 h-8">
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={`w-2 bg-${currentTrack.color} transition-all duration-75`}
              style={{ 
                height: isPlaying ? `${Math.random() * 100}%` : '20%',
              }}
            ></div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 relative z-10">
        <button onClick={skipBack} className="p-2 border border-cyan text-cyan hover:bg-cyan hover:text-black transition-colors">
          <SkipBack className="w-6 h-6" />
        </button>
        
        <button onClick={togglePlay} className={`p-3 border-2 border-${currentTrack.color} text-${currentTrack.color} box-shadow-${currentTrack.color} hover:bg-${currentTrack.color} hover:text-black transition-all`}>
          {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
        </button>
        
        <button onClick={skipForward} className="p-2 border border-cyan text-cyan hover:bg-cyan hover:text-black transition-colors">
          <SkipForward className="w-6 h-6" />
        </button>
      </div>

      <div className="mt-6 flex items-center gap-3 relative z-10 border-t border-magenta/30 pt-4">
        <button onClick={toggleMute} className="text-cyan hover:text-magenta">
          {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={isMuted ? 0 : volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-full h-2 bg-dark-bg border border-cyan appearance-none cursor-pointer"
        />
      </div>
    </div>
  );
}
