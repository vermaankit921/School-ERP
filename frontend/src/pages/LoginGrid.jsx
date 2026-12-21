import { useEffect, useRef } from 'react';

export default function LoginGrid({ light }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const scene = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let w, h, points, frame, previous = 0;
    let x = -500, y = -500;
    function draw(time) {
      frame = 0;
      const dt = Math.min(1.5, (time - previous) / 16.67);
      previous = time;
      ctx.clearRect(0, 0, w, h);
      let moving = false;
      if (!reduced.matches && x >= 0) {
        const aura = ctx.createRadialGradient(x,y,0,x,y,190);
        aura.addColorStop(0, light ? '#ff925826' : '#ff885c38');
        aura.addColorStop(1, '#ff885c00');
        ctx.globalAlpha = 1;
        ctx.fillStyle = aura;
        ctx.fillRect(x-190,y-190,380,380);
      }
      const stars = [];
      for (const point of points) {
        const dx = x - point.x, dy = y - point.y;
        const distance = Math.hypot(dx, dy);
        const pull = reduced.matches ? 0 : Math.max(0, 1 - distance / 205) ** 2;
        for (const axis of ['X','Y']) {
          const delta = axis === 'X' ? dx : dy;
          const velocity = 'v' + axis;
          point[velocity] = (point[velocity] + (delta * pull * .82 - point[axis]) * .115 * dt) * .78 ** dt;
          point[axis] += point[velocity] * dt;
          if (Math.abs(point[velocity]) > .012) moving = true;
        }
        point.glow += (pull - point.glow) * .16 * dt;
        if (Math.abs(point.glow - pull) > .008) moving = true;
        const g = point.glow;
        ctx.fillStyle = light ? '#a63b51' : g > .25 ? '#ffe1a0' : '#ffad91';
        ctx.globalAlpha = Math.min(1, (light ? .24 : .35) + g * 1.8);
        const px = point.x + point.X, py = point.y + point.Y;
        if (g > .17) stars.push({px,py,g});
        ctx.beginPath();
        ctx.arc(px, py, 1.05 + g * 3.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = light ? '#b64149' : '#ffcf91';
      ctx.lineWidth = .8;
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        for (let j = i+1; j < stars.length; j++) {
          const b = stars[j];
          const length = Math.hypot(a.px-b.px,a.py-b.py);
          if (length > 37) continue;
          ctx.globalAlpha = Math.min(a.g,b.g) * (1 - length/37);
          ctx.beginPath();
          ctx.moveTo(a.px,a.py);
          ctx.lineTo(b.px,b.py);
          ctx.stroke();
        }
      }
      if (moving) schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const ratio = Math.min(devicePixelRatio, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.scale(ratio, ratio);
      points = [];
      for (let i = 0; i <= w; i += 32)
        for (let j = 0; j <= h; j += 32)
          points.push({x:i,y:j,X:0,Y:0,vX:0,vY:0,glow:0});
      schedule();
    }
    function move(e) {
      if (reduced.matches) return;
      x = e.clientX;
      y = e.clientY;
      scene.style.setProperty('--mx', (x / w - .5) * 18 + 'px');
      scene.style.setProperty('--my', (y / h - .5) * 12 + 'px');
      schedule();
    }
    function clear() {
      x = y = -500;
      scene.style.removeProperty('--mx');
      scene.style.removeProperty('--my');
      schedule();
    }
    function up(e) { if (e.pointerType !== 'mouse') clear(); }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const events = {pointermove:move,pointerdown:move,pointerup:up,pointercancel:clear,pointerleave:clear};
    for (const [event, fn] of Object.entries(events)) document.documentElement.addEventListener(event, fn);
    window.addEventListener('blur', clear);
    reduced.addEventListener('change', resize);
    return () => {
      observer.disconnect();
      clear();
      cancelAnimationFrame(frame);
      for (const [event, fn] of Object.entries(events)) document.documentElement.removeEventListener(event, fn);
      window.removeEventListener('blur', clear);
      reduced.removeEventListener('change', resize);
    };
  }, [light]);
  return <canvas aria-hidden="true" ref={ref} />;
}
