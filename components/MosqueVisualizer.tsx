
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MosqueVisualizerProps {
  progress: number;
}

const MosqueVisualizer: React.FC<MosqueVisualizerProps> = ({ progress }) => {
  const isActive = (threshold: number) => progress >= threshold;

  return (
    <div className="relative w-full h-full flex items-end justify-center overflow-hidden">
      <svg viewBox="0 0 400 240" className="w-full h-full max-w-[340px] drop-shadow-[0_15px_15px_rgba(0,0,0,0.2)]">
        <defs>
          <linearGradient id="domeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#fbbf24', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#d97706', stopOpacity: 1 }} />
          </linearGradient>
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#ffffff', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#f1f5f9', stopOpacity: 1 }} />
          </linearGradient>
        </defs>

        <AnimatePresence>
          {/* 1. Base / Platform (5%) */}
          {isActive(5) && (
            <motion.g initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}>
              <rect x="20" y="210" width="360" height="20" rx="4" fill="#94a3b8" />
              <rect x="40" y="205" width="320" height="10" rx="2" fill="#cbd5e1" />
            </motion.g>
          )}

          {/* 2. Main Building Body (20%) */}
          {isActive(20) && (
            <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ originY: '210px' }}>
              <rect x="100" y="110" width="200" height="100" fill="url(#bodyGrad)" stroke="#e2e8f0" strokeWidth="1" />
              {/* Decorative Windows */}
              <rect x="120" y="130" width="20" height="40" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
              <rect x="260" y="130" width="20" height="40" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
              <line x1="100" y1="110" x2="300" y2="110" stroke="#d1d5db" strokeWidth="4" />
            </motion.g>
          )}

          {/* 3. Entrance Portal (40%) */}
          {isActive(40) && (
            <motion.g initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <path d="M160,210 L160,150 Q200,120 240,150 L240,210 Z" fill="#334155" />
              <path d="M175,210 L175,170 Q200,150 225,170 L225,210 Z" fill="#1e293b" />
              {/* Gold Door Trim */}
              <path d="M160,210 L160,150 Q200,120 240,150 L240,210" fill="none" stroke="#fbbf24" strokeWidth="2" opacity="0.3" />
            </motion.g>
          )}

          {/* 4. Minarets - Left & Right (60%) */}
          {isActive(60) && (
            <motion.g>
              {/* Left Minaret */}
              <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ originY: '210px' }}>
                <rect x="70" y="40" width="20" height="170" fill="url(#bodyGrad)" stroke="#e2e8f0" />
                <rect x="65" y="60" width="30" height="10" rx="2" fill="#fbbf24" opacity="0.8" />
                <rect x="65" y="120" width="30" height="10" rx="2" fill="#fbbf24" opacity="0.8" />
                <path d="M60,40 L80,10 L100,40 Z" fill="#f59e0b" />
              </motion.g>
              
              {/* Right Minaret */}
              <motion.g initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ originY: '210px' }}>
                <rect x="310" y="40" width="20" height="170" fill="url(#bodyGrad)" stroke="#e2e8f0" />
                <rect x="305" y="60" width="30" height="10" rx="2" fill="#fbbf24" opacity="0.8" />
                <rect x="305" y="120" width="30" height="10" rx="2" fill="#fbbf24" opacity="0.8" />
                <path d="M300,40 L320,10 L340,40 Z" fill="#f59e0b" />
              </motion.g>
            </motion.g>
          )}

          {/* 5. Central Dome (85%) */}
          {isActive(85) && (
            <motion.g initial={{ scale: 0, originY: '110px' }} animate={{ scale: 1 }}>
              <path d="M100,110 Q200,-10 300,110 Z" fill="url(#domeGrad)" />
              {/* Dome Texture/Ribs */}
              <path d="M150,55 Q200,10 250,55" fill="none" stroke="white" strokeWidth="1" opacity="0.2" />
              <path d="M120,80 Q200,20 280,80" fill="none" stroke="white" strokeWidth="1" opacity="0.2" />
            </motion.g>
          )}

          {/* 6. Top Crescent (100%) */}
          {isActive(100) && (
            <motion.g initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <circle cx="200" cy="5" r="8" fill="#fbbf24" className="animate-pulse" />
              <circle cx="203" cy="2" r="7" fill="rgba(255,255,255,0.2)" />
              <path d="M196,5 Q200,12 204,5 Q200,8 196,5" fill="#ffffff" />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
      
      {/* Label */}
      <div className="absolute top-4 right-4">
         <div className="bg-black/20 backdrop-blur-md border border-white/20 px-4 py-1 rounded-full">
            <span className="text-[10px] font-black text-white tracking-widest uppercase">مستوى الإتقان: {Math.round(progress)}%</span>
         </div>
      </div>
    </div>
  );
};

export default MosqueVisualizer;
