import React from 'react';
import { MusicPlayer } from './components/MusicPlayer';
import { SnakeGame } from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center p-4 relative overflow-hidden font-digital screen-tear">
      <div className="static-noise"></div>
      <div className="scanlines"></div>

      <div className="z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        <div className="lg:col-span-4 flex flex-col gap-8 order-2 lg:order-1">
          <div className="text-center lg:text-left border-l-4 border-cyan pl-4">
            <h1 className="text-6xl font-black tracking-tighter text-cyan glitch-text text-shadow-cyan" data-text="SYS.SNAKE_PROTOCOL">
              SYS.SNAKE_PROTOCOL
            </h1>
            <p className="text-magenta text-2xl mt-2 animate-pulse">
              &gt; AUDIO_STIMULUS_ACTIVE
            </p>
            <p className="text-cyan/50 text-lg mt-1">
              STATUS: ONLINE // AWAITING_INPUT
            </p>
          </div>
          
          <MusicPlayer />
        </div>

        <div className="lg:col-span-8 flex justify-center order-1 lg:order-2">
          <SnakeGame />
        </div>

      </div>
    </div>
  );
}
