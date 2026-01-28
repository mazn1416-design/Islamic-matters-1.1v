
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  shape: 'circle' | 'square';
}

const COLORS = ['#10b981', '#fbbf24', '#059669', '#f59e0b', '#34d399', '#ffffff'];

const Confetti: React.FC = () => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const newParticles: Particle[] = Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -20,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 8 + 6,
      rotation: Math.random() * 360,
      shape: Math.random() > 0.5 ? 'circle' : 'square',
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ 
            top: '-10%', 
            left: `${p.x}%`, 
            rotate: 0,
            opacity: 1 
          }}
          animate={{ 
            top: '110%', 
            left: `${p.x + (Math.random() * 20 - 10)}%`,
            rotate: p.rotation + 720,
            opacity: 0
          }}
          transition={{ 
            duration: Math.random() * 2 + 3, 
            ease: "easeOut",
            delay: Math.random() * 0.5
          }}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
          }}
        />
      ))}
    </div>
  );
};

export default Confetti;
