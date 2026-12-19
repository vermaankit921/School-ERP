import { useRef, useEffect } from 'react';

const MagneticGrid = ({
  className = '',
  gridColor = 'rgba(255, 255, 255, 0.05)',
  dotColor = 'rgba(255, 255, 255, 0.25)',
  glowColor = 'rgba(129, 140, 248, 0.95)',
  cellSize = 25,
  magneticRadius = 170,
  magneticStrength = 22,
  dotSize = 1.2,        // normal dot radius
  maxDotGrowth = 3.5,   // extra radius near cursor
  stiffness = 0.09,     // higher = snappier
  damping = 0.78,       // lower = more bounce (0.7 - 0.9)
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const mouse = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');

    let dots = [];
    let width = 0;
    let height = 0;
    let rafId;

    const build = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const cols = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);
      for (let i = 0; i <= rows; i++) {
        for (let j = 0; j <= cols; j++) {
          dots.push({
            ox: j * cellSize,
            oy: i * cellSize,
            x: j * cellSize,
            y: i * cellSize,
            vx: 0,
            vy: 0,
            r: dotSize,
            vr: 0,
          });
        }
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      const { x: mx, y: my } = mouse.current;
      const active = mx > -1000;

      // Soft aurora glow following cursor
      if (active) {
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, magneticRadius * 1.6);
        g.addColorStop(0, glowColor);
        g.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      for (let k = 0; k < dots.length; k++) {
        const d = dots[k];
        const dx = mx - d.ox;
        const dy = my - d.oy;
        const dist = Math.hypot(dx, dy);

        let f = 0;
        let tx = d.ox;
        let ty = d.oy;
        if (dist < magneticRadius) {
          const t = 1 - dist / magneticRadius;
          f = t * t * (3 - 2 * t); // smoothstep
          if (dist > 0.001) {
            tx = d.ox + (dx / dist) * f * magneticStrength;
            ty = d.oy + (dy / dist) * f * magneticStrength;
          }
        }
        const tr = dotSize + f * maxDotGrowth;

        // Spring physics -> overshoot + bounce
        d.vx = (d.vx + (tx - d.x) * stiffness) * damping;
        d.vy = (d.vy + (ty - d.y) * stiffness) * damping;
        d.vr = (d.vr + (tr - d.r) * stiffness) * damping;
        d.x += d.vx;
        d.y += d.vy;
        d.r = Math.max(0.3, d.r + d.vr);

        // Base dot (always visible)
        ctx.globalAlpha = 1;
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();

        // Glow dot on top when near cursor
        if (f > 0.02) {
          ctx.globalAlpha = Math.min(1, f * 1.3);
          ctx.fillStyle = glowColor;
          if (f > 0.5) {
            ctx.shadowColor = glowColor;
            ctx.shadowBlur = d.r * 4;
          }
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(animate);
    };

    build();
    animate();

    const ro = new ResizeObserver(build);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [cellSize, dotColor, glowColor, magneticRadius, magneticStrength, dotSize, maxDotGrowth, stiffness, damping]);

  const handleMouseMove = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseLeave = () => {
    mouse.current = { x: -9999, y: -9999 };
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`absolute inset-0 overflow-hidden pointer-events-auto ${className}`}
    >
      {/* Static grid lines */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(${gridColor} 1px, transparent 1px),
            linear-gradient(90deg, ${gridColor} 1px, transparent 1px)
          `,
          backgroundSize: `${cellSize}px ${cellSize}px`,
        }}
      />
      {/* Dots canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
    </div>
  );
};

export default MagneticGrid;