import { useEffect, useRef } from 'react';
import './ConstellationBg.css';

export default function ConstellationBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ACCENT: [number, number, number] = [0, 200, 255]; // #00c8ff
    const NUM     = 100;
    const CONNECT = 130;
    const DRAD    = 160;
    const DSTR    = 70;

    let W = 0, H = 0;
    let animId: number;
    let t = 0;
    const mouse = { x: -999, y: -999 };

    interface Star {
      ox: number; oy: number;
      x: number;  y: number;
      r: number;
      tw: number; tws: number;
      dr: number; da: number; ds: number;
    }

    let stars: Star[] = [];

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const ease = (x: number) => 1 - Math.pow(1 - x, 2);

    function resize() {
      W = canvas!.width  = window.innerWidth;
      H = canvas!.height = window.innerHeight;
    }

    function initStars() {
      stars = [];
      for (let i = 0; i < NUM; i++) {
        stars.push({
          ox: rnd(20, W - 20), oy: rnd(20, H - 20),
          x: 0, y: 0,
          r:   rnd(1.2, 2.8),
          tw:  rnd(0, Math.PI * 2),
          tws: rnd(0.015, 0.055),
          dr:  rnd(0, Math.PI * 2),
          da:  rnd(5, 20),
          ds:  rnd(0.0008, 0.0025),
        });
      }
    }

    function update() {
      t++;
      for (const s of stars) {
        s.tw += s.tws;
        let nx = s.ox + Math.sin(t * s.ds + s.dr) * s.da;
        let ny = s.oy + Math.cos(t * s.ds * 1.4 + s.dr) * s.da * 0.55;
        const dx = nx - mouse.x, dy = ny - mouse.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < DRAD && d > 1) {
          const f = ease(1 - d / DRAD) * DSTR;
          nx += (dx / d) * f;
          ny += (dy / d) * f;
        }
        s.x = nx; s.y = ny;
      }
    }

    function draw() {
    ctx!.clearRect(0, 0, W, H);  // ← mao ra ni ang angay, wala nay lain

      // Constellation lines
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const a = stars[i], b = stars[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < CONNECT) {
            const alpha = (1 - d / CONNECT) * 0.45;
            ctx!.strokeStyle = `rgba(${ACCENT},${alpha})`;
            ctx!.lineWidth = 0.7;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
          }
        }
      }

      // Stars
      for (const s of stars) {
        const glow  = 0.55 + 0.45 * Math.sin(s.tw);
        const ba    = 0.6  + 0.4  * glow;
        const dx    = s.x - mouse.x, dy = s.y - mouse.y;
        const d     = Math.sqrt(dx * dx + dy * dy);
        const bb    = d < DRAD ? ease(1 - d / DRAD) * 0.8 : 0;
        const alpha = Math.min(1, ba + bb);

        const g = ctx!.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4.5);
        g.addColorStop(0,    `rgba(${ACCENT},${alpha})`);
        g.addColorStop(0.35, `rgba(${ACCENT},${alpha * 0.4})`);
        g.addColorStop(1,    `rgba(0,150,200,0)`);
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r * 4.5, 0, Math.PI * 2);
        ctx!.fill();

        ctx!.fillStyle = `rgba(200,245,255,${Math.min(1, alpha + 0.05)})`;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r * glow, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Cursor ripple
      if (mouse.x > 0 && mouse.y > 0) {
        const rp = ctx!.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, DRAD);
        rp.addColorStop(0,   'rgba(0,200,255,0.07)');
        rp.addColorStop(0.6, 'rgba(0,180,230,0.03)');
        rp.addColorStop(1,   'rgba(0,150,200,0)');
        ctx!.fillStyle = rp;
        ctx!.beginPath();
        ctx!.arc(mouse.x, mouse.y, DRAD, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function loop() {
      update();
      draw();
      animId = requestAnimationFrame(loop);
    }

    const onMouseMove  = (e: MouseEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onMouseLeave = () => { mouse.x = -999; mouse.y = -999; };
    const onTouchMove  = (e: TouchEvent) => { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY; };
    const onTouchEnd   = () => { mouse.x = -999; mouse.y = -999; };
    const onResize     = () => { resize(); initStars(); };

    window.addEventListener('mousemove',  onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('touchmove',  onTouchMove, { passive: true });
    window.addEventListener('touchend',   onTouchEnd);
    window.addEventListener('resize',     onResize);

    resize();
    initStars();
    loop();

    // Cleanup on unmount
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove',  onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('touchmove',  onTouchMove);
      window.removeEventListener('touchend',   onTouchEnd);
      window.removeEventListener('resize',     onResize);
    };
  }, []);

  return <canvas ref={canvasRef} id="constellation-bg" />;
}