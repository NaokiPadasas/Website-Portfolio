import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ────────────── LetterGlitch ────────────── */
const LetterGlitch: React.FC = () => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const animationRef = React.useRef<number | null>(null);
  const letters = React.useRef<Array<{ char: string; color: string }>>([]);
  const grid = React.useRef({ columns: 0, rows: 0 });
  const context = React.useRef<CanvasRenderingContext2D | null>(null);
  const lastGlitchTime = React.useRef(Date.now());

  const chars = '.,:;-*#<>/\\|~^'.split('');
  const colors = ['#00c8ff', '#0099cc', '#005f7a', '#003d52', '#001a24'];
  const fontSize = 16;
  const charWidth = 10;
  const charHeight = 20;

  const getRandomChar = () => chars[Math.floor(Math.random() * chars.length)];
  const getRandomColor = () => colors[Math.floor(Math.random() * colors.length)];

  const initLetters = (columns: number, rows: number) => {
    grid.current = { columns, rows };
    letters.current = Array.from({ length: columns * rows }, () => ({
      char: getRandomChar(),
      color: getRandomColor(),
    }));
  };

  const drawLetters = () => {
    if (!context.current || !canvasRef.current) return;
    const ctx = context.current;
    const { width, height } = canvasRef.current.getBoundingClientRect();
    ctx.clearRect(0, 0, width, height);
    ctx.font = `${fontSize}px monospace`;
    ctx.textBaseline = 'top';
    letters.current.forEach((letter, index) => {
      const x = (index % grid.current.columns) * charWidth;
      const y = Math.floor(index / grid.current.columns) * charHeight;
      ctx.fillStyle = letter.color;
      ctx.fillText(letter.char, x, y);
    });
  };

  const updateLetters = () => {
    const count = Math.max(1, Math.floor(letters.current.length * 0.04));
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(Math.random() * letters.current.length);
      letters.current[idx].char = getRandomChar();
      letters.current[idx].color = getRandomColor();
    }
  };

  const animate = () => {
    const now = Date.now();
    if (now - lastGlitchTime.current >= 50) {
      updateLetters();
      drawLetters();
      lastGlitchTime.current = now;
    }
    animationRef.current = requestAnimationFrame(animate);
  };

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement!.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    if (context.current) context.current.setTransform(dpr, 0, 0, dpr, 0, 0);
    const columns = Math.ceil(rect.width / charWidth);
    const rows = Math.ceil(rect.height / charHeight);
    initLetters(columns, rows);
    drawLetters();
  };

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    context.current = canvas.getContext('2d');
    resizeCanvas();
    animate();
    const handleResize = () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      resizeCanvas();
      animate();
    };
    window.addEventListener('resize', handleResize);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
};

/* ────────────── CyberLoader ────────────── */
const CyberLoader: React.FC = () => (
  <div style={{ position: 'relative', width: 40, height: 40 }}>
    {[0, 90, 180, 270].map((deg, i) => (
      <motion.div
        key={i}
        style={{
          position: 'absolute',
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: '#00c8ff',
          top: '50%',
          left: '50%',
          marginTop: -5,
          marginLeft: -5,
          boxShadow: '0 0 8px #00c8ff',
        }}
        animate={{
          x: [0, Math.cos((deg * Math.PI) / 180) * 16, 0],
          y: [0, Math.sin((deg * Math.PI) / 180) * 16, 0],
          scale: [1, 0.5, 1],
          opacity: [1, 0.4, 1],
        }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
          delay: i * 0.2,
          ease: 'easeInOut',
        }}
      />
    ))}
  </div>
);

/* ────────────── AsciiProgressBar ────────────── */
const AsciiProgressBar: React.FC<{ progress: number }> = ({ progress }) => {
  const total = 20;
  const filled = Math.floor((progress / 100) * total);
  return (
    <div style={{ fontFamily: 'monospace', fontSize: 15, color: 'rgba(255,255,255,0.8)' }}>
      <span style={{ color: 'rgba(255,255,255,0.4)' }}>[</span>
      {Array.from({ length: total }, (_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0.3 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i < filled ? i * 0.03 : 0, duration: 0.2 }}
          style={{ color: i < filled ? '#00c8ff' : 'rgba(255,255,255,0.2)' }}
        >
          {i < filled ? '▓' : '░'}
        </motion.span>
      ))}
      <span style={{ color: 'rgba(255,255,255,0.4)' }}>]</span>
      <span style={{ color: 'rgba(255,255,255,0.5)', marginLeft: 8, fontSize: 13 }}>
        {Math.round(progress)}%
      </span>
    </div>
  );
};

/* ────────────── LoadingScreen ────────────── */
const stages = [
  { key: 'boot',       label: 'Booting system...',         min: 0  },
  { key: 'init',       label: 'Initializing portfolio...',  min: 10 },
  { key: 'assets',     label: 'Loading assets...',          min: 25 },
  { key: 'components', label: 'Mounting components...',     min: 50 },
  { key: 'render',     label: 'Rendering interface...',     min: 75 },
  { key: 'finalize',   label: 'Almost ready...',            min: 92 },
];

const getStage = (p: number) => {
  for (let i = stages.length - 1; i >= 0; i--) {
    if (p >= stages[i].min) return stages[i];
  }
  return stages[0];
};

interface LoadingScreenProps {
  onComplete?: () => void;
  name?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onComplete,
  name = 'NaokiPadasas',
}) => {
  const [progress, setProgress] = React.useState(0);
  const [visible, setVisible] = React.useState(true);
  const stage = getStage(progress);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        const increment = Math.random() * 3 + 1;
        const next = Math.min(prev + increment, 100);
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setVisible(false);
            setTimeout(() => onComplete?.(), 600);
          }, 500);
        }
        return next;
      });
    }, 80);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Glitch background */}
          <div style={{ position: 'absolute', inset: 0, opacity: 0.15 }}>
            <LetterGlitch />
          </div>

          {/* Blue radial glow */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,200,255,0.08), transparent 70%)',
          }} />

          {/* Corner brackets */}
          {['tl','tr','bl','br'].map(pos => (
            <div key={pos} style={{
              position: 'absolute',
              width: 24, height: 24,
              top: pos.startsWith('t') ? 24 : 'auto',
              bottom: pos.startsWith('b') ? 24 : 'auto',
              left: pos.endsWith('l') ? 24 : 'auto',
              right: pos.endsWith('r') ? 24 : 'auto',
              borderTop: pos.startsWith('t') ? '1.5px solid rgba(0,200,255,0.5)' : 'none',
              borderBottom: pos.startsWith('b') ? '1.5px solid rgba(0,200,255,0.5)' : 'none',
              borderLeft: pos.endsWith('l') ? '1.5px solid rgba(0,200,255,0.5)' : 'none',
              borderRight: pos.endsWith('r') ? '1.5px solid rgba(0,200,255,0.5)' : 'none',
            }} />
          ))}

          {/* Card */}
          <div style={{
            position: 'relative', zIndex: 10,
            width: '90%', maxWidth: 420,
            background: 'rgba(0,10,20,0.85)',
            border: '1px solid rgba(0,200,255,0.2)',
            borderRadius: 16,
            overflow: 'hidden',
            backdropFilter: 'blur(8px)',
          }}>
            {/* Card header */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 20px',
              borderBottom: '1px solid rgba(0,200,255,0.15)',
            }}>
              <span style={{ fontFamily: 'monospace', fontSize: 13, color: 'rgba(255,255,255,0.9)' }}>
                {name}.tsx
              </span>
              <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'rgba(0,200,255,0.7)' }}>
                {Math.round(progress)}%
              </span>
            </div>

            {/* Card body */}
            <div style={{
              height: 320,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: 20, padding: '0 24px',
              position: 'relative',
            }}>
              {/* Scanline */}
              <motion.div
                style={{
                  position: 'absolute', left: 0, right: 0, height: 1,
                  background: 'linear-gradient(90deg, transparent, rgba(0,200,255,0.2), transparent)',
                  top: 0,
                }}
                animate={{ top: ['0%', '100%'] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              />

              <CyberLoader />

              <AnimatePresence mode="wait">
                <motion.p
                  key={stage.key}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  style={{
                    fontFamily: 'monospace', fontSize: 13,
                    color: 'rgba(255,255,255,0.85)',
                    textAlign: 'center', margin: 0,
                    letterSpacing: '0.05em',
                  }}
                >
                  {stage.label}
                </motion.p>
              </AnimatePresence>

              <AsciiProgressBar progress={progress} />

              {/* Stage dots */}
              <div style={{ display: 'flex', gap: 6 }}>
{             stages.map((s) => (
               <motion.div
                  key={s.key}
                    style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: progress >= s.min ? '#00c8ff' : 'rgba(255,255,255,0.15)',
                      boxShadow: progress >= s.min ? '0 0 6px #00c8ff' : 'none',
                    }}
                    animate={{ scale: progress >= s.min ? [1, 1.3, 1] : 1 }}
                    transition={{ duration: 0.3 }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom badge */}
          <div style={{
            position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
            fontFamily: 'monospace', fontSize: 11,
            color: 'rgba(0,200,255,0.3)', letterSpacing: '0.15em',
          }}>
            PORTFOLIO // NAOKI PADASAS
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;