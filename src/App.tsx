/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen relative overflow-hidden font-sans flex flex-col items-center justify-center p-4 selection:bg-pink-500/30">
      {/* Background visualizer aesthetic */}
      <div className="absolute inset-0 retro-grid pointer-events-none" />

      {/* Branding and Game Info container */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 text-center pointer-events-none z-0 w-full px-4">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-5xl font-bold tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 to-cyan-600 neon-text-cyan uppercase"
        >
          Neon<span className="text-pink-500">Grid</span>
        </motion.h1>
      </div>

      {/* Main interactive area */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-2xl relative z-10 flex flex-col items-center justify-center pt-10 pb-20 md:pb-24"
      >
        <SnakeGame />
      </motion.div>

      {/* Floating Music Player Dock at the bottom */}
      <div className="absolute bottom-4 md:bottom-8 left-1/2 -translate-x-1/2 z-20 w-full max-w-sm md:max-w-md px-4">
        <MusicPlayer />
      </div>
    </div>
  );
}
